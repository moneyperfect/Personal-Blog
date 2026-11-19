"""Edit decision list + render. Usage: python compose.py [preview]  (preview = half-res fast check frames)."""
import os, sys, json, subprocess, math
import numpy as np
import cv2
from comp_lib import *
from comp_lib import _xx, _yy, _grain

PREVIEW = "preview" in sys.argv
STILLS = [a for a in sys.argv[1:] if a.replace(".", "").isdigit()]

A = Footage("home_pluck")
B = Footage("blog")
C = Footage("about")
D = Footage("lamp")
E = Footage("seal")
F = Footage("finale")


def tmap(knots):
    ko = np.array([k[0] for k in knots]); ks = np.array([k[1] for k in knots])
    # monotone cubic (PCHIP-like via scipy) for smooth speed ramps
    from scipy.interpolate import PchipInterpolator
    f = PchipInterpolator(ko, ks, extrapolate=True)
    inv = PchipInterpolator(ks, ko, extrapolate=True)
    return (lambda t: float(f(t))), (lambda s: float(inv(s)))


def keyframes(keys):
    """keys: list of (t, cx, cy, zoom); eased interpolation between consecutive keys."""
    def cam(t):
        if t <= keys[0][0]:
            return keys[0][1:]
        for (t0, *a), (t1, *b) in zip(keys, keys[1:]):
            if t <= t1:
                u = ease_io((t - t0) / (t1 - t0))
                return tuple(lerp(x, y, u) for x, y in zip(a, b))
        return keys[-1][1:]
    return cam


def clamp_cam(fx, cx, cy, zoom):
    vw, vh = fx.vp[0] / zoom, fx.vp[0] / zoom * H / W
    cx = min(max(cx, vw / 2), fx.vp[0] - vw / 2) if vw <= fx.vp[0] else fx.vp[0] / 2
    cy = min(max(cy, vh / 2), fx.vp[1] - vh / 2) if vh <= fx.vp[1] else fx.vp[1] / 2
    return cx, cy


def shake(t, hits, amp=6.0, decay=0.18):
    dx = dy = 0.0
    for th, a in hits:
        if 0 <= t - th < 0.6:
            k = math.exp(-(t - th) / decay) * a * amp
            dx += k * math.sin(91 * (t - th) + th)
            dy += k * math.cos(77 * (t - th) + 2 * th)
    return dx, dy


# ------------------------------------------------------------------ segment definitions
segs = []

# A · home: fling → brass collisions; macro → reveal
a_down, a_up, a_down2, a_up2 = A.cue("down"), A.cue("up"), A.cue("down", 1), A.cue("up", 1)
A_IN, A_OUT = 0.0, 4.7
a_map, a_inv = tmap([(A_IN, a_down - 0.55), (A_OUT, a_down - 0.55 + 4.7)])
a_imp = [(a_inv(e["t"]), min(1.0, e["v"] / 3)) for e in A.events if e["kind"] == "impulse" and e["v"] > 0.8]
a_cam = keyframes([(0.0, 540, 905, 2.15), (1.05, 560, 895, 2.05), (3.6, 470, 830, 1.0), (4.7, 470, 840, 0.97)])
segs.append(dict(fx=A, t0=A_IN, t1=A_OUT, map=a_map, inv=a_inv, cam=a_cam, night=False, hits=a_imp,
                 touch=[(a_down - 0.12, a_up + 0.05), (a_down2 - 0.12, a_up2 + 0.05)]))

# B · blog: pendant drops in, red thread plucked, contents list
b_pl = B.cue("pluck")
B_IN, B_OUT = 4.7, 9.35
b_map, b_inv = tmap([(B_IN, 0.78), (B_OUT, 5.9)])
b_cam = keyframes([(B_IN, 270, 235, 1.12), (b_inv(2.4), 270, 255, 1.10), (b_inv(b_pl) - 0.05, 270, 330, 1.06),
                   (b_inv(b_pl) + 0.6, 270, 370, 1.03), (B_OUT, 270, 470, 1.0)])
segs.append(dict(fx=B, t0=B_IN, t1=B_OUT, map=b_map, inv=b_inv, cam=b_cam, night=False, hits=[(b_inv(b_pl), 0.35)],
                 touch=[(B.cue("pluck_start") - 0.02, b_pl + 0.03)]))

# C · about: NAS plate drops, naturalist brass leader-line callouts around avatar, then page glides
C_IN, C_OUT = 9.35, 13.35
c_map, c_inv = tmap([(C_IN, 0.45), (10.85, 1.95), (C_OUT, 5.85)])
c_cam = keyframes([(C_IN, 378, 420, 1.08), (10.75, 378, 530, 1.02), (11.8, 378, 672, 1.0), (C_OUT, 378, 672, 1.0)])
segs.append(dict(fx=C, t0=C_IN, t1=C_OUT, map=c_map, inv=c_inv, cam=c_cam, night=False, hits=[], touch=[]))

# D · lamp pull: slow tension, click, night
d_grab, d_click = D.cue("grab"), D.cue("click")
D_IN, D_OUT = 13.35, 19.4
CLICK_T = 15.75
d_map, d_inv = tmap([(D_IN, d_grab - 0.75), (14.1, d_grab - 0.05), (CLICK_T, d_click), (18.0, d_click + 2.3),
                     (D_OUT, D.cue("scroll") + 1.55)])
d_cam = keyframes([(D_IN, 360, 260, 1.42), (14.1, 425, 210, 1.72), (CLICK_T - 0.05, 440, 290, 2.02),
                   (CLICK_T + 0.75, 270, 420, 1.04), (17.6, 270, 470, 1.0), (D_OUT, 270, 480, 1.0)])
segs.append(dict(fx=D, t0=D_IN, t1=D_OUT, map=d_map, inv=d_inv, cam=d_cam, night_from=CLICK_T,
                 hits=[(CLICK_T, 0.9)], touch=[(d_grab - 0.1, d_click + 0.04)]))

# E · seal: scroll with right-hand crimson bookmark ribbon + brass fob, push in to colophon, stamp
e_press, e_stamp = E.cue("press"), E.cue("stamp")
sx, sy = E.cue_xy = next((ev["x"], ev["y"]) for ev in E.events if ev["kind"] == "down")
E_IN, E_OUT = 19.4, 24.25
STAMP_T = 22.45
e_map, e_inv = tmap([(E_IN, max(0.05, e_stamp - 2.85)), (STAMP_T, e_stamp), (E_OUT, min(E.ts[-1], e_stamp + 1.25))])
e_cam = keyframes([(E_IN, 270, 480, 1.0), (STAMP_T - 1.15, 270, 480, 1.0), (STAMP_T - 0.12, sx, sy - 25, 1.52),
                   (STAMP_T + 1.1, sx, sy - 20, 1.45), (E_OUT, sx, sy - 20, 1.48)])
segs.append(dict(fx=E, t0=E_IN, t1=E_OUT, map=e_map, inv=e_inv, cam=e_cam, night=True,
                 hits=[(STAMP_T, 1.0)], punch=STAMP_T, touch=[(e_press - 0.35, e_stamp + 0.05)]))

# F · finale: home again, push into the clipped note
F_IN, F_OUT = 24.25, 30.0
f_map, f_inv = tmap([(F_IN, 0.85), (F_OUT, min(F.ts[-1], 0.85 + 5.2))])
f_cam = keyframes([(F_IN, 450, 780, 1.0), (25.2, 450, 800, 1.0), (27.9, 690, 1360, 1.85), (F_OUT, 690, 1370, 1.88)])
segs.append(dict(fx=F, t0=F_IN, t1=F_OUT, map=f_map, inv=f_inv, cam=f_cam, night=False, hits=[], touch=[]))

TOTAL = F_OUT
NOTE_TEXT_T = 27.7


def seg_at(t):
    return [s for s in segs if s["t0"] - 0.4 <= t < s["t1"] + 0.4]


def render_seg(s, t, extra_dy=0.0, blur=None, fi=0):
    fx = s["fx"]
    tt = min(max(t, s["t0"] - 0.4), s["t1"] + 0.4)
    src_t = s["map"](tt)
    cx, cy, z = s["cam"](tt)
    if "punch" in s:
        dtp = tt - s["punch"]
        if 0 <= dtp < 0.5:
            z *= 1 + 0.07 * math.exp(-dtp / 0.08) * math.cos(dtp * 30)
    cx, cy = clamp_cam(fx, cx, cy, z)
    dx, dy = shake(tt, s.get("hits", []))
    frame = fx.frame(src_t)
    ccx, ccy = cx * fx.dpr - dx / (z * W / fx.sw), cy * fx.dpr - dy / (z * W / fx.sw) + extra_dy
    img = render_view(frame, ccx, ccy, z, blur_dir=blur)
    night = s.get("night", False) or ("night_from" in s and tt >= s["night_from"])
    # touch indicator
    for (wa, wb) in s.get("touch", []):
        p = fx.pointer(src_t, (wa, wb))
        if p:
            ox, oy = to_out(fx, ccx, ccy, z, *p)
            downs = [e["t"] for e in fx.events if e["kind"] == "down" and e["t"] <= src_t]
            age = (src_t - downs[-1]) if downs and src_t - downs[-1] < 0.5 else None
            pressed = any(e["kind"] == "down" and wa <= e["t"] <= src_t for e in fx.events) and not any(
                e["kind"] == "up" and wa <= e["t"] <= src_t for e in fx.events)
            touch_dot(img, ox, oy, pressed, age, night)
    # lamp glow after the click
    if "night_from" in s and tt >= s["night_from"]:
        u = smooth((tt - s["night_from"]) / 0.9)
        glow = np.exp(-(((_xx - W * 0.82) / 700) ** 2 + ((_yy - H * 0.12) / 900) ** 2))[..., None]
        f = img.astype(np.float32)
        f += glow * np.array([40, 85, 150], np.float32) * 0.28 * u
        img = np.clip(f, 0, 255).astype(np.uint8)
    return img, night, (ccx, ccy, z)


def whip(t, s_from, s_to, tc, dur=0.3, direction=1):
    """Vertical whip-pan between two segments centred at tc."""
    u = (t - (tc - dur / 2)) / dur
    u = min(1, max(0, u))
    off = direction * H * 0.9
    if u < 0.5:
        k = smooth(u * 2) ** 2
        img, n, _ = render_seg(s_from, t, extra_dy=k * off, blur=(0, 120 * math.sin(math.pi * u)))
    else:
        k = 1 - smooth((u - 0.5) * 2)
        k = k ** 2
        img, n, _ = render_seg(s_to, t, extra_dy=-k * off, blur=(0, 120 * math.sin(math.pi * u)))
    return img, n


def page_turn(t, s_from, s_to, tc, dur=0.42):
    u = smooth((t - (tc - dur / 2)) / dur)
    a, _, _ = render_seg(s_from, t)
    b, n, _ = render_seg(s_to, t)
    x = int(W * (1 - u))
    out = a.copy()
    # incoming page slides from right, outgoing darkens slightly
    out = (out.astype(np.float32) * (1 - 0.25 * u)).astype(np.uint8)
    if x < W:
        out[:, x:] = b[:, :W - x]
        # soft shadow along the page edge
        sw = 60
        x0 = max(0, x - sw)
        if x > 0:
            ramp = np.linspace(0, 0.35, x - x0, dtype=np.float32)[None, :, None]
            out[:, x0:x] = (out[:, x0:x].astype(np.float32) * (1 - ramp)).astype(np.uint8)
    return out, n


def ink_reveal(t, s_from, s_to, tc, center, dur=0.7):
    u = (t - tc) / dur
    a, _, _ = render_seg(s_from, t)
    if u <= 0:
        return a, True
    b, n, _ = render_seg(s_to, t)
    r = smooth(u) * 2300
    dist = np.sqrt((_xx - center[0]) ** 2 + (_yy - center[1]) ** 2)
    noise = cv2.resize(_grain[3], (W, H)) * 18
    m = np.clip((r - dist + noise) / 40, 0, 1)[..., None]
    rim = np.clip(1 - np.abs(r - dist + noise - 20) / 34, 0, 1)[..., None] * (1 - smooth(u))
    out = a.astype(np.float32) * (1 - m) + b.astype(np.float32) * m
    out = out * (1 - rim * 0.85) + np.array(CRIMSON, np.float32) * rim * 0.85
    return np.clip(out, 0, 255).astype(np.uint8), u < 0.5


url_layer = None


def final_overlay(img, t, cam):
    global url_layer
    if t < NOTE_TEXT_T:
        return
    if url_layer is None:
        url_layer = draw_text_layer("nasbuild.dev", 92, (32, 23, 15), tracking=2)
    u = smooth((t - NOTE_TEXT_T) / 0.9)
    ccx, ccy, z = cam
    # anchor: just above the clipped note (note top-left ~ css (508,1358))
    _, ny = to_out(F, ccx, ccy, z, 690, 1350)
    lw = url_layer.shape[1]
    y = ny - 330
    blend_rgba(img, url_layer, (W - lw) / 2, y, alpha=u, dy=(1 - u) * 26)
    # crimson thread drawn beneath it
    v = smooth((t - NOTE_TEXT_T - 0.35) / 0.8)
    if v > 0:
        x0 = W / 2 - 150
        x1 = x0 + 300 * v
        yy = int(y + url_layer.shape[0] + 26)
        cv2.line(img, (int(x0), yy), (int(x1), yy), CRIMSON, 3, cv2.LINE_AA)
        cv2.circle(img, (int(x1), yy), 4, CRIMSON, -1, cv2.LINE_AA)


def frame_at(t, fi):
    sA, sB, sC, sD, sE, sF = segs
    night = False
    cam = None
    if t < sA["t1"] - 0.15:
        img, night, cam = render_seg(sA, t)
    elif t < sA["t1"] + 0.15:
        img, night = whip(t, sA, sB, sA["t1"], direction=-1)
    elif t < sB["t1"] - 0.21:
        img, night, cam = render_seg(sB, t)
    elif t < sB["t1"] + 0.21:
        img, night = page_turn(t, sB, sC, sB["t1"])
    elif t < sC["t1"]:
        img, night, cam = render_seg(sC, t)
    elif t < sD["t1"] - 0.15:
        img, night, cam = render_seg(sD, t)
    elif t < sD["t1"] + 0.15:
        img, night = whip(t, sD, sE, sD["t1"], direction=-1)
    elif t < sE["t1"]:
        img, night, cam = render_seg(sE, t)
    elif t < sE["t1"] + 0.7:
        # ink bloom out of the seal into the day finale
        _, _, ecam = render_seg(sE, t)
        cx_o, cy_o = to_out(E, ecam[0], ecam[1], ecam[2], *E.cue_xy)
        img, night = ink_reveal(t, sE, sF, sE["t1"], (cx_o, cy_o))
    else:
        img, night, cam = render_seg(sF, t)
    if t >= sF["t0"] and cam is not None:
        final_overlay(img, t, cam)
    elif t >= sF["t0"]:
        _, _, cam2 = render_seg(sF, t)
        final_overlay(img, t, cam2)
    img = grade(img, fi, night)
    # opening: rise from paper over first 6 frames
    if t < 0.2:
        k = smooth(t / 0.2)
        img = (img.astype(np.float32) * k + np.array(PAPER, np.float32) * (1 - k)).astype(np.uint8)
    return img


if __name__ == "__main__":
    json.dump({"A": [(a_inv(e["t"]), e["v"]) for e in A.events if e["kind"] == "impulse"],
               "A_down": [a_inv(A.cue("down")), a_inv(A.cue("down", 1))],
               "A_up": [a_inv(A.cue("up")), a_inv(A.cue("up", 1))],
               "B_nav": b_inv(max(B.cue("nav"), 0.8)), "B_pluck": b_inv(b_pl),
               "B_hover": b_inv(B.cue("hover_row")), "B_scroll": b_inv(B.cue("scroll")),
               "C_scroll2": c_inv(C.cue("scroll", 1)), "D_grab": d_inv(d_grab), "D_tension": d_inv(D.cue("tension")),
               "D_click": CLICK_T, "D_scroll": d_inv(D.cue("scroll")), "E_scroll": e_inv(E.cue("scroll")) if e_inv(E.cue("scroll")) > E_IN else E_IN,
               "E_press": e_inv(e_press), "E_stamp": STAMP_T,
               "F_imp": [(f_inv(e["t"]), e["v"]) for e in F.events if e["kind"] == "impulse"],
               "cuts": [A_OUT, B_OUT, C_OUT, D_OUT, E_OUT], "note_text": NOTE_TEXT_T, "total": TOTAL},
              open(os.path.join(OUTDIR, "cues.json"), "w"), indent=1)
    if STILLS:
        for st in STILLS:
            t = float(st)
            im = frame_at(t, int(t * FPS))
            cv2.imencode(".jpg", im)[1].tofile(os.path.join(OUTDIR, f"still_{t:05.2f}.jpg"))
        sys.exit(0)
    n = int(round(TOTAL * FPS))
    out = os.path.join(OUTDIR, "video_only.mp4")
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS),
           "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-pix_fmt", "yuv420p",
           "-x264-params", "aq-mode=3", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for fi in range(n):
        p.stdin.write(frame_at(fi / FPS, fi).tobytes())
        if fi % 60 == 0:
            print(f"frame {fi}/{n}", flush=True)
    p.stdin.close(); p.wait()
    print("done", out)
