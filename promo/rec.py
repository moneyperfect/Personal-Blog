"""CDP screencast recorder: captures real browser frames with timestamps."""
import base64, os, json, time, threading


class Recorder:
    def __init__(self, page, outdir, quality=95):
        self.page = page
        self.outdir = outdir
        os.makedirs(outdir, exist_ok=True)
        self.cdp = page.context.new_cdp_session(page)
        self.frames = []
        self.quality = quality
        self.on = False
        self.cdp.on("Page.screencastFrame", self._frame)

    def _frame(self, ev):
        if self.on:
            idx = len(self.frames)
            path = os.path.join(self.outdir, f"f{idx:05d}.jpg")
            with open(path, "wb") as fh:
                fh.write(base64.b64decode(ev["data"]))
            self.frames.append((ev["metadata"]["timestamp"], path))
        try:
            self.cdp.send("Page.screencastFrameAck", {"sessionId": ev["sessionId"]})
        except Exception:
            pass

    def start(self, w, h):
        self.on = True
        self.cdp.send("Page.startScreencast", {"format": "jpeg", "quality": self.quality,
                                               "maxWidth": w, "maxHeight": h, "everyNthFrame": 1})

    def mark(self):
        return time.time()

    def stop(self):
        self.on = False
        self.cdp.send("Page.stopScreencast")
        with open(os.path.join(self.outdir, "index.json"), "w") as fh:
            json.dump(self.frames, fh)
        return self.frames


def pump(page, seconds):
    """Keep the event loop processing CDP events while waiting."""
    end = time.time() + seconds
    while time.time() < end:
        page.wait_for_timeout(16)
