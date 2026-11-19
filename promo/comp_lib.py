"""Compositor: real browser footage -> 1080x1920 cinematic edit (video only, piped to ffmpeg)."""
import json, os, subprocess, sys, math
from functools import lru_cache
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.abspath(__file__))
FOOT = os.path.join(ROOT, "footage")
OUTDIR = os.path.join(ROOT, "out")
os.makedirs(OUTDIR, exist_ok=True)
W, H, FPS = 1080, 1920, 30
PUBLIC = os.path.join(os.path.dirname(ROOT), "public")

PAPER = (232, 242, 247)  # BGR of #f7f2e8
INK = (15, 23, 32)
CRIMSON = (34, 46, 161)


def imread(p):
    return cv2.imdecode(np.fromfile(p, np.uint8), cv2.IMREAD_COLOR)


def smooth(u):
    u = min(1.0, max(0.0, u))
    return u * u * u * (u * (u * 6 - 15) + 10)


def ease_io(u):
    u = min(1.0, max(0.0, u))
    return 4 * u ** 3 if u < .5 else 1 - (-2 * u + 2) ** 3 / 2


def lerp(a, b, u):
    return a + (b - a) * u


class Footage:
    def __init__(self, name):
        d = os.path.join(FOOT, name)
        m = json.load(open(os.path.join(d, "meta.json"), encoding="utf-8"))
        self.name = name
        self.vp, self.dpr = m["vp"], m["dpr"]
        self.t0 = next(e["t"] for e in m["events"] if e["kind"] == "start")
        self.ts = np.array([f[0] - self.t0 for f in m["frames"]])
        self.paths = [f[1] if os.path.isabs(f[1]) else os.path.join(d, f[1]) for f in m["frames"]]
        # frames were saved with relative dir from capture run; normalise
        self.paths = [os.path.join(d, "frames", os.path.basename(p)) for p in self.paths]
        self.events = [dict(e, t=e["t"] - self.t0) for e in m["events"]]
        self.sw = int(round(self.vp[0] * self.dpr))
        self.sh = int(round(self.vp[1] * self.dpr))
        self._cache = {}

    def cue(self, kind, nth=0):
        c = [e for e in self.events if e["kind"] == kind]
        return c[nth]["t"]

    def frame(self, t):
        i = int(np.searchsorted(self.ts, t, side="right") - 1)
        i = max(0, min(len(self.ts) - 1, i))
        if i not in self._cache:
            if len(self._cache) > 6:
                self._cache.pop(next(iter(self._cache)))
            im = imread(self.paths[i])
            if im.shape[1] != self.sw or im.shape[0] != self.sh:
                im = cv2.resize(im, (self.sw, self.sh), interpolation=cv2.INTER_LANCZOS4)
            self._cache[i] = im
        return self._cache[i]

    def pointer(self, t, window):
        """Return (x,y,pressed) in CSS px if a touch is visible at t."""
        a, b = window
        if not (a <= t <= b):
            return None
        pts = [e for e in self.events if e["kind"] in ("ptr", "down", "up") and a - 0.05 <= e["t"] <= b + 0.05]
        if not pts:
            return None
        ts = np.array([p["t"] for p in pts])
        i = int(np.searchsorted(ts, t, side="right") - 1)
        i = max(0, i)
        return pts[i]["x"], pts[i]["y"]


def render_view(src, cx, cy, zoom, rot=0.0, blur_dir=None):
    """Crop source around (cx,cy) [source px] with zoom (1 = full width) into W x H."""
    sh, sw = src.shape[:2]
    s = zoom * W / sw  # source px -> output px
    M = cv2.getRotationMatrix2D((cx, cy), rot, s)
    M[0, 2] += W / 2 - cx
    M[1, 2] += H / 2 - cy
    if s < 0.95:
        k = max(1, int(round(0.6 / s)))
        src = cv2.GaussianBlur(src, (0, 0), sigmaX=0.45 / s)
    out = cv2.warpAffine(src, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    if blur_dir is not None:
        dx, dy = blur_dir
        n = int(max(abs(dx), abs(dy)))
        if n > 2:
            k = np.zeros((2 * n + 1, 2 * n + 1), np.float32)
            cv2.line(k, (n - int(dx / 2), n - int(dy / 2)), (n + int(dx / 2), n + int(dy / 2)), 1, 1)
            k /= k.sum()
            out = cv2.filter2D(out, -1, k)
    return out


def to_out(fx, cx, cy, zoom, x_css, y_css):
    s = zoom * W / fx.sw
    return (x_css * fx.dpr - cx) * s + W / 2, (y_css * fx.dpr - cy) * s + H / 2


# ------------------------------------------------------------------ overlays
_grain = [np.random.default_rng(i).normal(0, 1, (H // 2, W // 2)).astype(np.float32) for i in range(8)]
_yy, _xx = np.mgrid[0:H, 0:W].astype(np.float32)
_vig = 1 - 0.16 * (((_xx - W / 2) / (W * 0.62)) ** 2 + ((_yy - H / 2) / (H * 0.62)) ** 2)
_vig = np.clip(_vig, 0.78, 1)[..., None]


def grade(img, fi, night=False, amount=1.0):
    f = img.astype(np.float32)
    f *= _vig if not night else (_vig * 0.94 + 0.06)
    g = cv2.resize(_grain[fi % 8], (W, H), interpolation=cv2.INTER_LINEAR)[..., None]
    f += g * (2.6 if not night else 3.4) * amount
    # gentle warm toe in shadows
    return np.clip(f, 0, 255).astype(np.uint8)


def touch_dot(img, x, y, pressed, age, night=False):
    ov = img.copy()
    col = (245, 250, 252) if night else (40, 48, 60)
    r = int(30 + (6 if pressed else 0))
    cv2.circle(ov, (int(x), int(y)), r, col, -1, cv2.LINE_AA)
    a = 0.20 if pressed else 0.12
    img[:] = cv2.addWeighted(ov, a, img, 1 - a, 0)
    cv2.circle(img, (int(x), int(y)), r, col, 2, cv2.LINE_AA)
    if age is not None and age < 0.45:
        u = age / 0.45
        ov2 = img.copy()
        cv2.circle(ov2, (int(x), int(y)), int(r + 70 * smooth(u)), col, 3, cv2.LINE_AA)
        img[:] = cv2.addWeighted(ov2, 0.5 * (1 - u), img, 1 - 0.5 * (1 - u), 0)


def font(size, path=None):
    candidates = [path] if path else []
    candidates += [r"C:\Windows\Fonts\georgiab.ttf", r"C:\Windows\Fonts\georgia.ttf",
                   os.path.join(PUBLIC, "assets", "fonts", "heading.woff2")]
    for p in candidates:
        if p and os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


def draw_text_layer(text, size, color_rgb, tracking=0, fnt=None):
    fnt = fnt or font(size)
    widths = [fnt.getbbox(ch)[2] - fnt.getbbox(ch)[0] for ch in text]
    asc, desc = fnt.getmetrics()
    tw = int(sum(fnt.getlength(ch) for ch in text) + tracking * (len(text) - 1)) + 8
    th = asc + desc + 8
    im = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    x = 4
    for ch in text:
        d.text((x, 4), ch, font=fnt, fill=color_rgb + (255,))
        x += fnt.getlength(ch) + tracking
    return np.array(im)


def blend_rgba(img, layer, x, y, alpha=1.0, dy=0):
    h, w = layer.shape[:2]
    x, y = int(x), int(y + dy)
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(W, x + w), min(H, y + h)
    if x1 <= x0 or y1 <= y0:
        return
    l = layer[y0 - y:y1 - y, x0 - x:x1 - x].astype(np.float32)
    a = l[..., 3:4] / 255.0 * alpha
    rgb = l[..., :3][..., ::-1]
    roi = img[y0:y1, x0:x1].astype(np.float32)
    img[y0:y1, x0:x1] = (roi * (1 - a) + rgb * a).astype(np.uint8)
