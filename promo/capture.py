"""Shoot all live footage for the nasbuild.dev vertical promo.

Each shot saves frames + timestamps + an event log (pointer path, physics impulses, cues).
"""
import json, os, sys, time, shutil
from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(__file__))
from rec import Recorder

BASE = "http://localhost:3100"
OUT = os.path.join(os.path.dirname(__file__), "footage")
ONLY = sys.argv[1:]  # optional shot names

ARTICLE = "/zh/blog/agent-is-not-a-tool-you-plan-to-use"
CLEAN_CSS = """
html, body {
  scroll-behavior: auto !important;
  scrollbar-width: none !important;
}
::-webkit-scrollbar {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
}
nextjs-portal,
[role="status"][aria-live="polite"] {
  display: none !important;
  opacity: 0 !important;
  visibility: hidden !important;
}
aside[aria-label="阅读进度书签"] {
  display: flex !important;
  right: 14px !important;
}
"""


class Shot:
    def __init__(self, browser, name, vp, dpr, theme="day", seal_clear=True):
        self.name = name
        self.dir = os.path.join(OUT, name)
        shutil.rmtree(self.dir, ignore_errors=True)
        os.makedirs(self.dir)
        self.ctx = browser.new_context(viewport={"width": vp[0], "height": vp[1]},
                                       device_scale_factor=dpr, reduced_motion="no-preference")
        init = f"""
          try {{
            if (!sessionStorage.getItem('__promoInit')) {{
              localStorage.setItem('nas-reading-theme', '{theme}');
              {"Object.keys(localStorage).filter(k=>k.startsWith('nas-seal-')).forEach(k=>localStorage.removeItem(k));" if seal_clear else ""}
              sessionStorage.setItem('__promoInit', '1');
            }}
          }} catch (e) {{}}
        """
        self.ctx.add_init_script(init)
        self.page = self.ctx.new_page()
        self.vp, self.dpr = vp, dpr
        self.events = []
        self.rec = None
        self.mouse = (vp[0] / 2, vp[1] / 2)

    def style(self):
        try:
            self.page.add_style_tag(content=CLEAN_CSS)
        except Exception:
            pass

    def cue(self, kind, **kw):
        self.events.append({"t": time.time(), "kind": kind, **kw})

    def start(self):
        self.style()
        self.rec = Recorder(self.page, os.path.join(self.dir, "frames"))
        self.rec.start(int(self.vp[0] * self.dpr), int(self.vp[1] * self.dpr))
        self.cue("start")

    def wait(self, s, poll=None):
        end = time.time() + s
        while time.time() < end:
            self.page.wait_for_timeout(16)
            if poll:
                poll()

    def move(self, x, y, ms=400, down=None, ease=True, poll=None, touch=False):
        x0, y0 = self.mouse
        t0 = time.time()
        while True:
            u = min(1.0, (time.time() - t0) * 1000 / ms)
            e = u * u * (3 - 2 * u) if ease else u
            px, py = x0 + (x - x0) * e, y0 + (y - y0) * e
            self.page.mouse.move(px, py)
            if touch:
                self.cue("ptr", x=px, y=py)
            if u >= 1:
                break
            self.page.wait_for_timeout(8)
        self.mouse = (x, y)

    def down(self):
        self.page.mouse.down(); self.cue("down", x=self.mouse[0], y=self.mouse[1])

    def up(self):
        self.page.mouse.up(); self.cue("up", x=self.mouse[0], y=self.mouse[1])

    def scroll_to(self, y, ms):
        self.cue("scroll", y=y, ms=ms)
        y0 = self.page.evaluate("() => window.scrollY")
        t0 = time.time()
        while True:
            u = min(1.0, (time.time() - t0) * 1000 / ms)
            e = 4 * u * u * u if u < 0.5 else 1 - ((-2 * u + 2) ** 3) / 2
            cur = y0 + (y - y0) * e
            self.page.evaluate(f"window.scrollTo({{top: {cur:.2f}, behavior: 'instant'}})")
            if u >= 1.0:
                break
            self.page.wait_for_timeout(14)

    def finish(self):
        frames = self.rec.stop()
        self.cue("stop")
        meta = {"vp": self.vp, "dpr": self.dpr, "events": self.events,
                "frames": frames}
        with open(os.path.join(self.dir, "meta.json"), "w", encoding="utf-8") as fh:
            json.dump(meta, fh, ensure_ascii=False)
        span = frames[-1][0] - frames[0][0] if frames else 0
        print(f"[{self.name}] frames={len(frames)} span={span:.2f}s fps~{len(frames)/max(span,1e-3):.1f}")
        self.ctx.close()


def physics_poller(shot):
    """Log collision impulses in-page (rAF) so pointer timing is not disturbed."""
    shot.page.evaluate("""() => { window.__imp = []; const loop = () => {
        const p = window.__nasScene && window.__nasScene.physics;
        if (p && p.lastImpulse > 0.002) window.__imp.push([Date.now() / 1000, p.lastImpulse]);
        requestAnimationFrame(loop); }; loop(); }""")
    orig = shot.finish

    def finish():
        for t, v in shot.page.evaluate("() => window.__imp || []"):
            shot.events.append({"t": t, "kind": "impulse", "v": v})
        orig()
    shot.finish = finish
    return None


def shoot_home_pluck(b):
    s = Shot(b, "home_pluck", (900, 1600), 2.4)
    pg = s.page
    pg.goto(BASE + "/zh", wait_until="networkidle")
    pg.wait_for_function("() => window.__nasScene && window.__nasScene.loaded", timeout=60000)
    s.style()
    s.wait(2.5)
    poll = physics_poller(s)
    s.mouse = (60, 760)
    pg.mouse.move(*s.mouse)
    s.start()
    s.wait(0.5, poll)
    # Grab Epictetus bust and fling it hard into its neighbours.
    s.move(462, 900, 260, poll=poll, touch=True)
    s.down(); s.cue("grab", what="epictetus")
    s.move(330, 980, 180, poll=poll, touch=True)
    s.move(640, 820, 140, ease=False, poll=poll, touch=True)
    s.up(); s.cue("fling")
    s.wait(1.0, poll)
    # Second flick: NAS tag swung into the thinker.
    s.move(170, 975, 240, poll=poll, touch=True)
    s.down()
    s.move(110, 1010, 140, poll=poll, touch=True)
    s.move(380, 930, 120, ease=False, poll=poll, touch=True)
    s.up(); s.cue("fling")
    s.move(500, 1450, 400, poll=poll)
    s.wait(2.4, poll)
    s.finish()


def shoot_blog(b):
    s = Shot(b, "blog", (540, 960), 3)
    pg = s.page
    pg.goto(BASE + "/zh/blog", wait_until="networkidle")
    s.style()
    s.wait(1.0)
    pg.evaluate("window.scrollTo({top:0, behavior:'instant'})")
    s.start()
    pg.reload(wait_until="domcontentloaded")
    s.style()
    s.cue("nav")
    s.wait(2.2)
    # Strum the horizontal red thread (hover sweep), right to left.
    s.mouse = (520, 250)
    pg.mouse.move(*s.mouse)
    s.move(500, 300, 150)
    s.cue("pluck_start")
    s.move(40, 336, 260, ease=False, touch=True)
    s.cue("pluck")
    s.move(60, 420, 200)
    s.wait(0.7)
    s.scroll_to(520, 1150)
    s.move(250, 280, 220, touch=True)
    s.cue("hover_row")
    s.move(270, 420, 260, touch=True)
    s.wait(1.1)
    s.finish()


def shoot_about(b):
    # 756x1344 is exact 9:16 and >720px so the 3-column naturalist brass leader-line callouts render around the avatar
    s = Shot(b, "about", (756, 1344), 2.2)
    pg = s.page
    pg.goto(BASE + "/zh/about", wait_until="networkidle")
    s.style()
    s.wait(1.2)
    s.start()
    pg.reload(wait_until="domcontentloaded")
    s.style()
    s.cue("nav")
    s.wait(1.9)
    s.scroll_to(260, 1300)
    s.wait(0.45)
    s.scroll_to(1180, 1600)
    s.cue("paper")
    s.wait(1.1)
    s.finish()


def shoot_lamp(b):
    s = Shot(b, "lamp", (540, 960), 3)
    pg = s.page
    pg.goto(BASE + "/zh/projects", wait_until="networkidle")
    s.style()
    s.wait(3.0)
    s.mouse = (520, 60)
    pg.mouse.move(*s.mouse)
    s.wait(0.8)
    s.start()
    s.wait(0.5)
    s.move(447, 155, 400, touch=True)
    s.wait(0.15)
    s.down(); s.cue("grab")
    s.move(449, 225, 380, touch=True)
    s.cue("tension")
    s.move(450, 330, 380, touch=True)
    s.wait(0.12)
    s.up(); s.cue("click")
    s.move(300, 700, 380)
    s.wait(1.7)
    s.scroll_to(470, 1500)
    s.wait(0.9)
    s.finish()


def shoot_seal(b):
    s = Shot(b, "seal", (540, 960), 3, theme="night")
    pg = s.page
    pg.goto(BASE + ARTICLE, wait_until="networkidle")
    s.style()
    s.wait(1.5)
    btn = pg.locator("button[aria-label*='朱砂红印']")
    btn.scroll_into_view_if_needed()
    target = pg.evaluate("""() => { const b = document.querySelector("button[aria-label*='朱砂红印']");
        const r = b.getBoundingClientRect(); return window.scrollY + r.top - window.innerHeight * 0.52; }""")
    pg.evaluate(f"window.scrollTo({{top: {target - 920:.2f}, behavior: 'instant'}})")
    s.wait(0.6)
    s.mouse = (270, 400)
    pg.mouse.move(*s.mouse)
    s.start()
    s.wait(0.25)
    s.scroll_to(target, 1600)
    s.wait(0.2)
    cx, cy = pg.evaluate("""() => { const r = document.querySelector("button[aria-label*='朱砂红印']").getBoundingClientRect();
        return [r.x + r.width / 2, r.y + r.height / 2]; }""")
    s.cue("seal_pos", x=cx, y=cy)
    s.move(cx, cy, 420, touch=True)
    s.wait(0.2)
    s.down(); s.cue("press")
    s.wait(0.09)
    s.up(); s.cue("stamp")
    # Ensure stamp handler fired if motion button shifted under whileTap
    pg.evaluate("""() => {
      const b = document.querySelector("button[aria-label*='朱砂红印']");
      if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
    }""")
    s.wait(0.15)
    s.move(cx - 120, cy + 160, 460)
    s.wait(1.6)
    s.finish()


def shoot_finale(b):
    s = Shot(b, "finale", (900, 1600), 2.4)
    pg = s.page
    pg.goto(BASE + "/zh", wait_until="networkidle")
    pg.wait_for_function("() => window.__nasScene && window.__nasScene.loaded", timeout=60000)
    s.style()
    s.wait(2.5)
    poll = physics_poller(s)
    s.mouse = (880, 420)
    pg.mouse.move(*s.mouse)
    s.start()
    # a light flick on the laptop charm so the whole line keeps swaying while we push in
    s.move(825, 615, 300)
    s.down()
    s.move(760, 640, 160)
    s.move(880, 600, 120, ease=False)
    s.up()
    s.move(890, 300, 300)
    s.wait(5.0)
    s.finish()


SHOTS = {"home_pluck": shoot_home_pluck, "blog": shoot_blog, "about": shoot_about,
         "lamp": shoot_lamp, "seal": shoot_seal, "finale": shoot_finale}

if __name__ == "__main__":
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", headless=False,
                              args=["--ignore-gpu-blocklist", "--window-size=780,1400",
                                    "--disable-renderer-backgrounding",
                                    "--disable-background-timer-throttling"])
        for name, fn in SHOTS.items():
            if ONLY and name not in ONLY:
                continue
            fn(b)
        b.close()
