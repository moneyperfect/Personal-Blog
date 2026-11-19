"""Procedural foley + minimal score. Everything is synthesised (no samples)."""
import numpy as np
from scipy import signal

SR = 48000
rng = np.random.default_rng(7)


def env_exp(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))


def lowpass(x, fc, order=2):
    b, a = signal.butter(order, fc / (SR / 2), "low")
    return signal.lfilter(b, a, x)


def highpass(x, fc, order=2):
    b, a = signal.butter(order, fc / (SR / 2), "high")
    return signal.lfilter(b, a, x)


def bandpass(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), hi / (SR / 2)], "band")
    return signal.lfilter(b, a, x)


# ---------------------------------------------------------------- foley
def brass_clink(strength=1.0, base=None):
    """Small brass/enamel charm hitting another: inharmonic bell partials."""
    base = base or rng.uniform(1900, 3300)
    n = int(SR * 0.9)
    t = np.arange(n) / SR
    out = np.zeros(n)
    ratios = [1.0, 2.32, 4.25, 6.63, 9.38]
    for i, r in enumerate(ratios):
        f = base * r * rng.uniform(0.995, 1.005)
        if f > 19000:
            continue
        amp = 1.0 / (1 + i * 0.9)
        tau = 0.32 / (1 + i * 1.4)
        out += amp * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * env_exp(n, tau)
    click = highpass(rng.standard_normal(n), 3000) * env_exp(n, 0.0015)
    out = out * 0.5 + click * 0.35
    return out * strength


def chain_rattle(dur=0.35, density=40, strength=0.4):
    n = int(SR * dur)
    out = np.zeros(n + SR)
    count = int(density * dur)
    for _ in range(count):
        s = int(rng.uniform(0, n))
        c = brass_clink(rng.uniform(0.1, 0.35), base=rng.uniform(4200, 7000))[: SR // 4]
        out[s:s + len(c)] += c
    return out * strength


def swish(dur=0.5, lo=300, hi=2500, strength=0.4):
    n = int(SR * dur)
    x = rng.standard_normal(n)
    x = bandpass(x, lo, hi)
    w = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    return x * w * strength


def string_pluck(freq=98.0, dur=2.6, strength=0.8, bright=0.6):
    """Karplus-Strong red thread: low, woody, slightly buzzy."""
    n = int(SR * dur)
    p = int(SR / freq)
    buf = rng.uniform(-1, 1, p)
    buf = lowpass(buf, 2000 + bright * 6000)
    out = np.zeros(n)
    idx = 0
    decay = 0.9965
    for i in range(n):
        v = buf[idx]
        nxt = buf[(idx + 1) % p]
        buf[idx] = decay * 0.5 * (v + nxt)
        out[i] = v
        idx = (idx + 1) % p
    # second slightly detuned string for chorus
    out += 0.4 * np.interp(np.arange(n) * 1.004, np.arange(n), out, right=0)
    out = highpass(out, 50)
    att = np.minimum(1, np.arange(n) / (0.002 * SR))
    return out * att * strength / (np.max(np.abs(out)) + 1e-9)


def paper_rustle(dur=0.6, strength=0.35):
    n = int(SR * dur)
    x = rng.standard_normal(n)
    crackle = (rng.random(n) < 0.004) * rng.standard_normal(n) * 6
    x = bandpass(x + crackle, 900, 7000)
    shape = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5
    shape *= 0.6 + 0.4 * np.abs(lowpass(rng.standard_normal(n), 18)) * 6
    return x * shape * strength


def page_flip(strength=0.5):
    a = paper_rustle(0.28, strength)
    snap = bandpass(rng.standard_normal(int(SR * 0.08)), 1500, 6000) * env_exp(int(SR * 0.08), 0.012)
    out = np.zeros(len(a) + len(snap))
    out[: len(a)] += a
    out[int(len(a) * 0.82): int(len(a) * 0.82) + len(snap)] += snap * strength * 1.4
    return out


def lamp_click(strength=1.0):
    """Pull-chain switch: two-stage metallic click + small body resonance."""
    n = int(SR * 0.6)
    out = np.zeros(n)
    for off, amp in ((0, 1.0), (int(0.018 * SR), 0.55)):
        burst = rng.standard_normal(int(0.004 * SR))
        burst = highpass(burst, 1800)
        seg = np.zeros(n - off)
        seg[: len(burst)] = burst
        res = np.zeros(n - off)
        for f, tau in ((1250, 0.03), (3150, 0.015), (5400, 0.008)):
            b, a = signal.iirpeak(f / (SR / 2), 18)
            res += signal.lfilter(b, a, seg) * 3
        out[off:] += amp * (seg * 0.6 + res)
    thump = np.sin(2 * np.pi * 85 * np.arange(n) / SR) * env_exp(n, 0.05) * 0.35
    return (out + thump) * strength


def stamp_thud(strength=1.0):
    n = int(SR * 0.9)
    t = np.arange(n) / SR
    f = 55 + 70 * np.exp(-t / 0.03)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(n, 0.11)
    slap = bandpass(rng.standard_normal(n), 400, 4500) * env_exp(n, 0.018) * 0.7
    squish = bandpass(rng.standard_normal(n), 200, 1200) * env_exp(n, 0.07) * 0.18
    pre = np.zeros(n)
    return (body * 0.9 + slap + squish) * strength


def touch_tick(strength=0.25):
    n = int(SR * 0.05)
    return highpass(rng.standard_normal(n), 2500) * env_exp(n, 0.004) * strength


def whoosh(dur=0.45, strength=0.3, up=True):
    n = int(SR * dur)
    x = rng.standard_normal(n)
    # sweeping bandpass via short blocks
    out = np.zeros(n)
    blocks = 24
    for i in range(blocks):
        a, b_ = i * n // blocks, (i + 1) * n // blocks
        u = i / (blocks - 1)
        fc = 400 + (2600 if up else -2600) * (u if up else (u - 1))
        fc = max(250, fc)
        out[a:b_] = bandpass(x[a:b_ + 0], fc * 0.6, min(fc * 1.7, 20000))
    w = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    return lowpass(out, 6000) * w * strength


# ---------------------------------------------------------------- score
def felt_piano(freq, dur=3.0, vel=0.5):
    n = int(SR * dur)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k, amp in enumerate([1.0, 0.42, 0.2, 0.09, 0.05, 0.025], start=1):
        f = freq * k * (1 + 0.0004 * k * k)
        if f > 16000:
            break
        out += amp * np.sin(2 * np.pi * f * t) * env_exp(n, 1.6 / (1 + 0.6 * (k - 1)))
    hammer = lowpass(rng.standard_normal(n), 1800) * env_exp(n, 0.006) * 0.15
    att = np.minimum(1, t / 0.006)
    out = lowpass((out + hammer) * att, 2600 + vel * 1500)
    rel = np.ones(n)
    rl = int(0.3 * SR)
    rel[-rl:] = np.linspace(1, 0, rl)
    return out * rel * vel


def pad(freqs, dur, vel=0.12, bright=900):
    n = int(SR * dur)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for f in freqs:
        for det in (-0.12, 0.0, 0.11):
            ff = f * (2 ** (det / 12))
            # soft saw-ish via few harmonics
            for k in range(1, 6):
                out += (1 / k) * np.sin(2 * np.pi * ff * k * t + rng.uniform(0, 6.28))
    out = lowpass(out, bright, order=2)
    a = int(min(1.5, dur / 3) * SR)
    e = np.ones(n)
    e[:a] = np.linspace(0, 1, a) ** 2
    e[-a:] = np.linspace(1, 0, a) ** 2
    return out * e * vel / (len(freqs) * 3)


def sub_boom(freq=49.0, dur=2.5, vel=0.5):
    n = int(SR * dur)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * freq * t) * env_exp(n, 0.7) * np.minimum(1, t / 0.01) * vel


def reverb(x, seconds=2.4, wet=0.25, damp=5000):
    n = int(SR * seconds)
    ir = rng.standard_normal(n) * env_exp(n, seconds / 6.5)
    ir = lowpass(ir, damp)
    ir[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))
    ir /= np.sqrt(np.sum(ir ** 2))
    y = signal.fftconvolve(x, ir)[: len(x)]
    return x * (1 - wet) + y * wet


def note(name):
    names = {"C": -9, "C#": -8, "D": -7, "D#": -6, "E": -5, "F": -4, "F#": -3, "G": -2, "G#": -1, "A": 0, "A#": 1, "B": 2}
    pitch, octv = name[:-1], int(name[-1])
    return 440.0 * 2 ** ((names[pitch] + (octv - 4) * 12) / 12)


class Track:
    def __init__(self, seconds):
        self.buf = np.zeros(int(SR * (seconds + 4)))

    def add(self, t, x, gain=1.0, pan=0.0):
        s = int(t * SR)
        if s < 0:
            x = x[-s:]; s = 0
        e = min(len(self.buf), s + len(x))
        self.buf[s:e] += x[: e - s] * gain
