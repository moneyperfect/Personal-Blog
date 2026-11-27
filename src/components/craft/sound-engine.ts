'use client';

export type TactileSoundKind =
    | 'bell'
    | 'thread'
    | 'brass'
    | 'lamp'
    | 'stamp'
    | 'paper'
    | 'coin'
    | 'drawer'
    | 'needle';

export type VinylRecordId = 'rain' | 'hearth' | 'lofi';

let sharedAudioCtx: AudioContext | null = null;
let noiseBufferCache: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!sharedAudioCtx) {
        const Ctx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return null;
        sharedAudioCtx = new Ctx();
    }
    if (sharedAudioCtx.state === 'suspended') {
        void sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (noiseBufferCache && noiseBufferCache.sampleRate === ctx.sampleRate) {
        return noiseBufferCache;
    }
    const durationSec = 2.4;
    const length = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Pink-ish noise via Paul Kellet filter for warm organic paper/rain/vinyl texture
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.1848) * 0.11));
    }
    noiseBufferCache = buffer;
    return buffer;
}

/**
 * Pure Web Audio API tactile micro-sound synthesizer.
 * Zero network asset fetches; restrained warm acoustics tuned to cotton paper & brass.
 */
export function playTactileSound(kind: TactileSoundKind, intensity = 1) {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const gainScale = Math.max(0.25, Math.min(1.3, intensity));

    if (kind === 'bell') {
        // Tiny antique brass bell confirmation chime
        [1318.5, 2637, 3951].forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            const peak = (0.055 / (idx + 1)) * gainScale;
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(peak, now + 0.008);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55 / (idx * 0.6 + 1));
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.6);
        });
        return;
    }

    if (kind === 'thread') {
        // Low muted silk string pluck
        const osc = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        sub.type = 'sine';
        const baseFreq = 165 + Math.min(55, intensity * 28);
        osc.frequency.setValueAtTime(baseFreq * 1.04, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.08);
        sub.frequency.setValueAtTime(baseFreq * 0.5, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(860, now);
        filter.frequency.exponentialRampToValueAtTime(220, now + 0.32);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.08 * gainScale, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

        osc.connect(filter);
        sub.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        sub.start(now);
        osc.stop(now + 0.38);
        sub.stop(now + 0.38);
        return;
    }

    if (kind === 'brass') {
        // Crisp antique brass charm clink
        [1920, 3140].forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime((idx === 0 ? 0.042 : 0.022) * gainScale, now + 0.004);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.3);
        });
        return;
    }

    if (kind === 'lamp') {
        // Mechanical bedside pull-chain click (two rapid micro-transients)
        [0, 0.036].forEach((offset, i) => {
            const src = ctx.createBufferSource();
            src.buffer = getNoiseBuffer(ctx);
            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(i === 0 ? 2200 : 1480, now + offset);
            filter.Q.setValueAtTime(2.6, now + offset);
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.0001, now + offset);
            gain.gain.exponentialRampToValueAtTime((i === 0 ? 0.14 : 0.19) * gainScale, now + offset + 0.003);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.028);
            src.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            src.start(now + offset);
            src.stop(now + offset + 0.035);
        });
        return;
    }

    if (kind === 'stamp') {
        // Heavy vermilion seal / wax stamp pressed into thick cotton paper
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(128, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.11);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.22 * gainScale, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.18);

        const src = ctx.createBufferSource();
        src.buffer = getNoiseBuffer(ctx);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(520, now);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.0001, now);
        nGain.gain.exponentialRampToValueAtTime(0.09 * gainScale, now + 0.006);
        nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
        src.connect(lp);
        lp.connect(nGain);
        nGain.connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.1);
        return;
    }

    if (kind === 'paper') {
        // Warm cotton paper leaf rustle
        const src = ctx.createBufferSource();
        src.buffer = getNoiseBuffer(ctx);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1600, now);
        bp.frequency.exponentialRampToValueAtTime(2600, now + 0.09);
        bp.Q.setValueAtTime(1.2, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.09 * gainScale, now + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);

        src.connect(bp);
        bp.connect(gain);
        gain.connect(ctx.destination);
        src.start(now, Math.random() * 1.2);
        src.stop(now + 0.19);
        return;
    }

    if (kind === 'coin') {
        // Stoic brass coin toss ring
        [2480, 3720, 5180].forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.008, now + 0.4);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime((0.055 / (idx + 1)) * gainScale, now + 0.003);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65 / (idx * 0.4 + 1));
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.7);
        });
        return;
    }

    if (kind === 'drawer') {
        // Walnut desk drawer smooth slide
        const src = ctx.createBufferSource();
        src.buffer = getNoiseBuffer(ctx);
        const lp = ctx.createBiquadFilter();
        lp.type = 'bandpass';
        lp.frequency.setValueAtTime(280, now);
        lp.frequency.linearRampToValueAtTime(420, now + 0.24);
        lp.Q.setValueAtTime(1.4, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.11 * gainScale, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
        src.connect(lp);
        lp.connect(gain);
        gain.connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.3);
        return;
    }

    if (kind === 'needle') {
        // Vinyl needle drop micro-thump & surface crackle
        const osc = ctx.createOscillator();
        const oGain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(95, now);
        osc.frequency.exponentialRampToValueAtTime(44, now + 0.07);
        oGain.gain.setValueAtTime(0.0001, now);
        oGain.gain.exponentialRampToValueAtTime(0.14 * gainScale, now + 0.005);
        oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
        osc.connect(oGain);
        oGain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.09);

        [0.015, 0.06, 0.12].forEach((offset) => {
            const src = ctx.createBufferSource();
            src.buffer = getNoiseBuffer(ctx);
            const hp = ctx.createBiquadFilter();
            hp.type = 'highpass';
            hp.frequency.setValueAtTime(3400, now + offset);
            const nGain = ctx.createGain();
            nGain.gain.setValueAtTime(0.0001, now + offset);
            nGain.gain.exponentialRampToValueAtTime(0.055 * gainScale, now + offset + 0.002);
            nGain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.018);
            src.connect(hp);
            hp.connect(nGain);
            nGain.connect(ctx.destination);
            src.start(now + offset, Math.random());
            src.stop(now + offset + 0.024);
        });
    }
}

/**
 * Procedural Web Audio turntable soundscape engine (Rain / Hearth / Warm Lo-Fi Vinyl).
 * Supports real-time platter braking (filter damping + pitch dip) when the user touches the record.
 */
export class StudyTurntableEngine {
    private masterGain: GainNode | null = null;
    private toneFilter: BiquadFilterNode | null = null;
    private noiseNode: AudioBufferSourceNode | null = null;
    private oscillators: OscillatorNode[] = [];
    private crackleTimer = 0;
    private currentRecord: VinylRecordId = 'rain';
    private playing = false;
    private baseFilterFreq = 1100;

    start(record: VinylRecordId) {
        this.stop();
        const ctx = getAudioContext();
        if (!ctx) return;

        this.currentRecord = record;
        this.playing = true;

        const now = ctx.currentTime;
        const master = ctx.createGain();
        master.gain.setValueAtTime(0.0001, now);
        master.gain.exponentialRampToValueAtTime(0.18, now + 0.45);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        this.baseFilterFreq = record === 'rain' ? 1450 : record === 'hearth' ? 540 : 980;
        filter.frequency.setValueAtTime(this.baseFilterFreq, now);
        filter.Q.setValueAtTime(record === 'hearth' ? 0.9 : 0.7, now);

        filter.connect(master);
        master.connect(ctx.destination);

        const noise = ctx.createBufferSource();
        noise.buffer = getNoiseBuffer(ctx);
        noise.loop = true;

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(record === 'lofi' ? 0.22 : record === 'hearth' ? 0.55 : 0.46, now);
        noise.connect(noiseGain);
        noiseGain.connect(filter);
        noise.start(now);

        this.masterGain = master;
        this.toneFilter = filter;
        this.noiseNode = noise;
        this.oscillators = [];

        if (record === 'lofi') {
            // Warm Rhodes-like major 7th study pad (Fmaj7: F3, A3, C4, E4)
            [174.61, 220.0, 261.63, 329.63].forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
                osc.frequency.setValueAtTime(freq, now);
                const g = ctx.createGain();
                g.gain.setValueAtTime(0.042 / (idx * 0.25 + 1), now);
                osc.connect(g);
                g.connect(filter);
                osc.start(now);
                this.oscillators.push(osc);
            });
        } else if (record === 'hearth') {
            // Deep low ember hum
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(62, now);
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.14, now);
            osc.connect(g);
            g.connect(filter);
            osc.start(now);
            this.oscillators.push(osc);
        }

        // Periodic subtle vinyl crackles / raindrops / hearth pops
        const scheduleMicroEvent = () => {
            if (!this.playing || !this.toneFilter) return;
            const c = getAudioContext();
            if (c) {
                const t = c.currentTime;
                const src = c.createBufferSource();
                src.buffer = getNoiseBuffer(c);
                const bp = c.createBiquadFilter();
                bp.type = 'bandpass';
                bp.frequency.setValueAtTime(
                    record === 'rain'
                        ? 1800 + Math.random() * 1600
                        : record === 'hearth'
                          ? 900 + Math.random() * 1400
                          : 3000 + Math.random() * 1800,
                    t,
                );
                bp.Q.setValueAtTime(3.2, t);
                const g = c.createGain();
                g.gain.setValueAtTime(0.0001, t);
                g.gain.exponentialRampToValueAtTime(
                    record === 'hearth' ? 0.14 : 0.06,
                    t + 0.003,
                );
                g.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
                src.connect(bp);
                bp.connect(g);
                g.connect(this.toneFilter);
                src.start(t, Math.random());
                src.stop(t + 0.032);
            }
            const nextDelay =
                record === 'hearth'
                    ? 240 + Math.random() * 900
                    : record === 'rain'
                      ? 180 + Math.random() * 520
                      : 550 + Math.random() * 1500;
            this.crackleTimer = window.setTimeout(scheduleMicroEvent, nextDelay);
        };
        this.crackleTimer = window.setTimeout(scheduleMicroEvent, 400);
    }

    setBrakeAmount(amount: number) {
        const ctx = getAudioContext();
        if (!ctx || !this.playing) return;
        const clamped = Math.max(0, Math.min(1, amount));
        const now = ctx.currentTime;

        if (this.toneFilter) {
            const targetFreq = this.baseFilterFreq * (1 - clamped * 0.72);
            this.toneFilter.frequency.setTargetAtTime(Math.max(180, targetFreq), now, 0.05);
        }
        if (this.noiseNode) {
            this.noiseNode.playbackRate.setTargetAtTime(1 - clamped * 0.52, now, 0.05);
        }
        this.oscillators.forEach((osc) => {
            osc.detune.setTargetAtTime(-clamped * 320, now, 0.05);
        });
    }

    stop() {
        this.playing = false;
        window.clearTimeout(this.crackleTimer);
        const ctx = getAudioContext();
        const master = this.masterGain;
        const noise = this.noiseNode;
        const oscs = this.oscillators;
        this.masterGain = null;
        this.toneFilter = null;
        this.noiseNode = null;
        this.oscillators = [];

        if (ctx && master) {
            const now = ctx.currentTime;
            master.gain.cancelScheduledValues(now);
            master.gain.setTargetAtTime(0.0001, now, 0.06);
            window.setTimeout(() => {
                try {
                    noise?.stop();
                } catch {
                    // ignore already stopped
                }
                oscs.forEach((o) => {
                    try {
                        o.stop();
                    } catch {
                        // ignore
                    }
                });
                master.disconnect();
            }, 220);
        } else {
            try {
                noise?.stop();
            } catch {
                // ignore
            }
            oscs.forEach((o) => {
                try {
                    o.stop();
                } catch {
                    // ignore
                }
            });
        }
    }

    getRecord(): VinylRecordId {
        return this.currentRecord;
    }
}
