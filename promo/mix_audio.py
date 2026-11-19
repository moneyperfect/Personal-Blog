"""Generate stereo 48kHz soundtrack (foley + minimal felt-piano score) from cues.json and mux with video_only.mp4."""
import json, os, subprocess, wave
import numpy as np
from sound import (
    SR, rng, bandpass, brass_clink, chain_rattle, swish, string_pluck,
    paper_rustle, page_flip, lamp_click, stamp_thud, touch_tick,
    whoosh, felt_piano, pad, sub_boom, reverb, note
)

ROOT = os.path.dirname(os.path.abspath(__file__))
OUTDIR = os.path.join(ROOT, "out")


class StereoTrack:
    def __init__(self, seconds):
        self.n = int(SR * (seconds + 3.0))
        self.L = np.zeros(self.n, dtype=np.float64)
        self.R = np.zeros(self.n, dtype=np.float64)

    def add(self, t, x, gain=1.0, pan=0.0):
        s = int(round(t * SR))
        if s < 0:
            x = x[-s:]
            s = 0
        e = min(self.n, s + len(x))
        if e <= s:
            return
        seg = x[: e - s] * gain
        # equal-power pan (-1 left .. +1 right)
        angle = (pan + 1.0) * 0.25 * np.pi
        gL, gR = np.cos(angle), np.sin(angle)
        self.L[s:e] += seg * gL
        self.R[s:e] += seg * gR


def build_audio():
    cues = json.load(open(os.path.join(OUTDIR, "cues.json"), encoding="utf-8"))
    total = float(cues["total"])
    foley = StereoTrack(total)
    music = StereoTrack(total)

    # ── 1. Minimal Editorial Score (Felt Piano + Warm Study Pad) ──
    # Daytime (0.0 -> 15.55s): restrained D Dorian / D minor9 felt piano
    day_pad = pad([note("D3"), note("A3"), note("C4"), note("E4")], dur=15.4, vel=0.085, bright=750)
    music.add(0.15, day_pad, gain=0.85, pan=0.0)

    day_notes = [
        (0.25, "D3", 3.4, 0.34, -0.15),
        (0.28, "A3", 3.2, 0.28, 0.12),
        (1.32, "F4", 2.8, 0.32, 0.18),
        (3.10, "E4", 2.6, 0.30, -0.10),
        (4.75, "G3", 3.2, 0.30, -0.18),
        (4.78, "D4", 3.0, 0.28, 0.15),
        (7.05, "A4", 2.8, 0.32, 0.08),
        (9.38, "F3", 3.2, 0.30, -0.14),
        (9.42, "C4", 3.0, 0.28, 0.14),
        (10.85, "E4", 2.6, 0.28, 0.20),
        (12.20, "D4", 2.4, 0.25, -0.12),
        (13.50, "A3", 1.9, 0.24, 0.0),
    ]
    for t, nn, dur, vel, pan in day_notes:
        music.add(t, felt_piano(note(nn), dur=dur, vel=vel), gain=0.95, pan=pan)

    # Pre-click hush around 15.45..15.75s so the lamp click cuts through silence
    click_t = float(cues["D_click"])
    hush_s = int((click_t - 0.32) * SR)
    hush_e = int(click_t * SR)
    if 0 < hush_s < hush_e < music.n:
        fade = np.linspace(1.0, 0.08, hush_e - hush_s)
        music.L[hush_s:hush_e] *= fade
        music.R[hush_s:hush_e] *= fade
        music.L[hush_e:hush_e + int(0.08 * SR)] *= 0.08
        music.R[hush_e:hush_e + int(0.08 * SR)] *= 0.08

    # Night-lamp study mode (15.75s -> 30.0s): warm glowing D Major9 / Asus4 resonance
    night_pad = pad([note("D2"), note("A2"), note("D3"), note("F#3"), note("A3"), note("E4")],
                    dur=total - click_t - 0.3, vel=0.125, bright=1150)
    music.add(click_t + 0.03, night_pad, gain=0.95, pan=0.0)
    music.add(click_t + 0.01, sub_boom(note("D1") * 2, dur=2.6, vel=0.42), gain=0.9, pan=0.0)

    stamp_t = float(cues["E_stamp"])
    night_notes = [
        (click_t + 0.04, "D3", 3.6, 0.38, -0.16),
        (click_t + 0.07, "A3", 3.5, 0.34, 0.12),
        (click_t + 0.11, "F#4", 3.4, 0.36, 0.22),
        (click_t + 1.85, "E4", 2.8, 0.30, -0.14),
        (19.42, "G3", 3.0, 0.32, -0.18),
        (19.46, "D4", 2.9, 0.30, 0.14),
        (20.90, "A4", 2.4, 0.28, 0.18),
        (stamp_t + 0.02, "G2", 3.4, 0.40, -0.10),
        (stamp_t + 0.04, "D3", 3.2, 0.36, 0.10),
        (stamp_t + 0.07, "B3", 3.0, 0.32, 0.18),
        (24.30, "A2", 3.5, 0.34, -0.15),
        (24.34, "E4", 3.2, 0.34, 0.16),
        (26.10, "F#4", 2.8, 0.30, -0.12),
        (27.70, "D3", 3.0, 0.36, -0.14),
        (27.74, "A3", 2.9, 0.34, 0.08),
        (27.78, "E4", 2.8, 0.32, -0.08),
        (27.83, "F#4", 2.8, 0.35, 0.16),
    ]
    for t, nn, dur, vel, pan in night_notes:
        music.add(t, felt_piano(note(nn), dur=dur, vel=vel), gain=0.95, pan=pan)

    # ── 2. Tactile Physical Foley ──
    # A · Home pluck & 3D brass charm collisions (0.0 -> 4.7s)
    for idx, td in enumerate(cues["A_down"]):
        foley.add(td, touch_tick(0.32), pan=-0.15 + 0.3 * idx)
        foley.add(td + 0.04, swish(0.38, lo=400, hi=2800, strength=0.28), pan=0.1)
    for idx, tu in enumerate(cues["A_up"]):
        foley.add(tu - 0.04, string_pluck(freq=110.0 + idx * 18.0, dur=1.9, strength=0.46, bright=0.55), pan=0.05)
        foley.add(tu, chain_rattle(dur=0.45, density=42, strength=0.42), pan=0.15 - 0.25 * idx)

    # Map real cannon-es collision impulses to brass clinks (deduplicated to >= 55ms spacing)
    last_imp_t = -1.0
    pitches = [2150, 2480, 2790, 3120, 2320, 2950, 2610, 3340]
    p_idx = 0
    for t_imp, val in sorted(cues["A"], key=lambda x: x[0]):
        if not (0.2 <= t_imp <= 4.65):
            continue
        if t_imp - last_imp_t < 0.062:
            continue
        strength = min(0.95, 0.22 + 0.24 * np.log1p(val))
        pan = float(np.clip(np.sin(p_idx * 1.7) * 0.55, -0.6, 0.6))
        foley.add(t_imp, brass_clink(strength=strength, base=pitches[p_idx % len(pitches)]), gain=0.85, pan=pan)
        last_imp_t = t_imp
        p_idx += 1

    # Cut A -> B (4.70s): whip pan + Strategy 3D brass book pendant dropping on crimson ribbon
    c_ab = float(cues["cuts"][0])
    foley.add(c_ab - 0.16, whoosh(0.34, strength=0.34, up=True), pan=0.0)
    foley.add(c_ab + 0.18, chain_rattle(dur=0.38, density=36, strength=0.36), pan=0.35)
    foley.add(c_ab + 0.34, brass_clink(strength=0.55, base=2420), pan=0.38)

    # B · Horizontal red thread plucked like a string + contents scroll
    b_pl = float(cues["B_pluck"])
    foley.add(b_pl - 0.12, swish(0.24, lo=600, hi=3600, strength=0.22), pan=0.2)
    foley.add(b_pl, string_pluck(freq=note("D3"), dur=2.5, strength=0.82, bright=0.75), pan=0.0)
    foley.add(b_pl + 0.015, string_pluck(freq=note("A3"), dur=2.1, strength=0.44, bright=0.85), pan=-0.12)
    foley.add(b_pl + 0.06, brass_clink(strength=0.32, base=2860), pan=0.35)
    foley.add(float(cues["B_scroll"]), paper_rustle(0.65, strength=0.30), pan=-0.08)
    foley.add(float(cues["B_hover"]), touch_tick(0.24), pan=-0.15)

    # Cut B -> C (9.35s): cotton paper page-turn into About + NAS 3D brass plate drop
    c_bc = float(cues["cuts"][1])
    foley.add(c_bc - 0.18, page_flip(strength=0.72), pan=0.15)
    foley.add(c_bc + 0.22, chain_rattle(dur=0.30, density=32, strength=0.32), pan=0.32)
    foley.add(c_bc + 0.35, brass_clink(strength=0.48, base=2280), pan=0.34)
    foley.add(10.85, paper_rustle(0.75, strength=0.34), pan=-0.10)
    foley.add(12.05, page_flip(strength=0.46), pan=0.12)

    # Cut C -> D (13.35s): enter Projects & pull the 3D brass laptop pendant to light the night study
    c_cd = float(cues["cuts"][2])
    foley.add(c_cd - 0.12, paper_rustle(0.38, strength=0.28), pan=0.0)
    d_grab = float(cues["D_grab"])
    foley.add(d_grab, touch_tick(0.35), pan=0.32)
    foley.add(d_grab + 0.05, brass_clink(strength=0.38, base=3100), pan=0.32)
    # Taut pull-cord chain tension building up to click_t
    pull_dur = max(0.3, click_t - d_grab - 0.08)
    foley.add(d_grab + 0.08, chain_rattle(dur=pull_dur, density=22, strength=0.28), pan=0.32)
    foley.add(d_grab + 0.15, swish(dur=pull_dur, lo=250, hi=1400, strength=0.24), pan=0.28)
    # THE CLIMAX CLICK ("咔哒")
    foley.add(click_t - 0.005, lamp_click(strength=1.35), pan=0.22)
    foley.add(click_t + 0.06, brass_clink(strength=0.58, base=2720), pan=0.30)
    foley.add(click_t + 0.14, chain_rattle(dur=0.34, density=34, strength=0.34), pan=0.28)
    foley.add(float(cues["D_scroll"]), paper_rustle(0.70, strength=0.28), pan=-0.1)

    # Cut D -> E (19.40s): whip into Article colophon with hanging crimson bookmark ribbon & brass fob
    c_de = float(cues["cuts"][3])
    foley.add(c_de - 0.15, whoosh(0.32, strength=0.32, up=False), pan=0.0)
    foley.add(c_de + 0.15, paper_rustle(0.85, strength=0.32), pan=-0.05)
    foley.add(c_de + 0.45, brass_clink(strength=0.30, base=3450), pan=0.45)  # brass bookmark fob swaying on right margin
    foley.add(c_de + 1.05, brass_clink(strength=0.24, base=3620), pan=0.45)

    # E_stamp (22.45s): square vermilion seal stamp ("阅") pressed into cotton paper
    e_press = float(cues["E_press"])
    foley.add(e_press, touch_tick(0.30), pan=0.0)
    foley.add(stamp_t - 0.01, stamp_thud(strength=1.30), pan=0.0)
    foley.add(stamp_t + 0.02, sub_boom(freq=52.0, dur=1.4, vel=0.38), pan=0.0)
    foley.add(stamp_t + 0.08, paper_rustle(0.35, strength=0.26), pan=0.0)

    # Cut E -> F (24.25s): crimson ink-bloom reveal back to daylight cotton paper + swaying charms
    c_ef = float(cues["cuts"][4])
    foley.add(c_ef, whoosh(0.55, strength=0.28, up=True), pan=0.0)
    foley.add(c_ef + 0.08, string_pluck(freq=note("A2"), dur=2.6, strength=0.52, bright=0.5), pan=-0.1)
    foley.add(c_ef + 0.25, chain_rattle(dur=0.55, density=30, strength=0.32), pan=0.15)
    last_f = -1.0
    for idx, (tf, vf) in enumerate(sorted(cues["F_imp"], key=lambda x: x[0])):
        if not (c_ef + 0.1 <= tf <= total - 0.5):
            continue
        if tf - last_f < 0.18:
            continue
        foley.add(tf, brass_clink(strength=min(0.45, 0.15 + 0.15 * np.log1p(vf)),
                                  base=2400 + (idx % 5) * 210), gain=0.65, pan=0.2 * np.sin(idx))
        last_f = tf

    # Finale note & signature reveal (27.70s): "我是 Nas，认识一下。 / nasbuild.dev"
    nt = float(cues["note_text"])
    foley.add(nt - 0.05, paper_rustle(0.50, strength=0.26), pan=0.05)
    foley.add(nt + 0.35, string_pluck(freq=note("D4"), dur=2.2, strength=0.42, bright=0.65), pan=0.0)

    # ── 3. Mix, Reverb, Room Tone & Master Limiter ──
    n_tot = int(round(total * SR))
    # Subtle warm room air
    airL = bandpass(rng.standard_normal(n_tot), 120, 2200) * 0.0035
    airR = bandpass(rng.standard_normal(n_tot), 120, 2200) * 0.0035

    mL = reverb(music.L[:n_tot], seconds=2.6, wet=0.34, damp=4200)
    mR = reverb(music.R[:n_tot], seconds=2.6, wet=0.34, damp=4200)
    fL = reverb(foley.L[:n_tot], seconds=1.1, wet=0.16, damp=6500)
    fR = reverb(foley.R[:n_tot], seconds=1.1, wet=0.16, damp=6500)

    L = mL * 0.72 + fL * 0.95 + airL
    R = mR * 0.72 + fR * 0.95 + airR

    # Fade in (60ms) and smooth tail fade out (last 1.1s)
    fi = int(0.06 * SR)
    fo = int(1.15 * SR)
    L[:fi] *= np.linspace(0, 1, fi)
    R[:fi] *= np.linspace(0, 1, fi)
    L[-fo:] *= np.linspace(1, 0, fo) ** 1.6
    R[-fo:] *= np.linspace(1, 0, fo) ** 1.6

    # Soft tanh saturation + normalize to -1.2 dBFS peak
    L = np.tanh(L * 1.15)
    R = np.tanh(R * 1.15)
    peak = max(np.max(np.abs(L)), np.max(np.abs(R)), 1e-6)
    scale = (10 ** (-1.2 / 20.0)) / peak
    stereo = np.stack([L * scale, R * scale], axis=1)
    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)

    wav_path = os.path.join(OUTDIR, "audio.wav")
    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"Wrote {wav_path} ({total:.2f}s, peak={peak:.3f})")
    return wav_path


def mux():
    wav_path = os.path.join(OUTDIR, "audio.wav")
    vid_path = os.path.join(OUTDIR, "video_only.mp4")
    final_path = os.path.join(OUTDIR, "nasbuild-promo-9x16.mp4")
    root_copy = os.path.join(os.path.dirname(ROOT), "nasbuild-promo-9x16.mp4")
    cmd = [
        "ffmpeg", "-y", "-loglevel", "error",
        "-i", vid_path, "-i", wav_path,
        "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", str(SR),
        "-movflags", "+faststart", "-shortest", final_path
    ]
    subprocess.run(cmd, check=True)
    import shutil
    shutil.copy2(final_path, root_copy)
    print("Muxed final video:", final_path, "and", root_copy)


if __name__ == "__main__":
    build_audio()
    if os.path.exists(os.path.join(OUTDIR, "video_only.mp4")):
        mux()
