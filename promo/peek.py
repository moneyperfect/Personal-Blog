import json, sys, os
import cv2, numpy as np
d = sys.argv[1]
cols = int(sys.argv[2]) if len(sys.argv) > 2 else 6
m = json.load(open(os.path.join(d, "meta.json"), encoding="utf-8"))
fr = m["frames"]; t0 = next(e["t"] for e in m["events"] if e["kind"] == "start")
print("frames", len(fr), "first", round(fr[0][0] - t0, 3), "last", round(fr[-1][0] - t0, 3))
for e in m["events"]:
    if e["kind"] not in ("ptr", "impulse"):
        print(round(e["t"] - t0, 3), e["kind"], {k: (round(v, 3) if isinstance(v, float) else v) for k, v in e.items() if k not in ("t", "kind")})
span = fr[-1][0] - fr[0][0]
n = cols * 3
tiles = []
for i in range(n):
    tt = fr[0][0] + span * i / (n - 1)
    j = min(range(len(fr)), key=lambda k: abs(fr[k][0] - tt))
    im = cv2.imdecode(np.fromfile(fr[j][1], np.uint8), 1); im = cv2.resize(im, (270, 480))
    cv2.putText(im, f"{tt - t0:.2f}", (8, 24), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)
    tiles.append(im)
rows = [np.hstack(tiles[r * cols:(r + 1) * cols]) for r in range(3)]
cv2.imencode(".jpg", np.vstack(rows))[1].tofile(os.path.join(d, "sheet.jpg"))

