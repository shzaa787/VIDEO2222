#!/usr/bin/env python3
"""Recreate the film's synthesized sound design as a WAV file.

Faithfully mirrors src/film/audio.ts (which plays these cues with the
WebAudio API in the browser): a short sine "tick", a band-passed noise
"trace", a low sine-sweep "impact", and a soft two-note "tone", all
through the same envelopes and a 0.55 master gain. Standard library only.

Usage: python3 scripts/make-audio.py [output.wav]
"""
import math
import random
import struct
import sys
import wave

SR = 44100
DURATION = 18.65  # must match DURATION in src/film/anim.ts
MASTER = 0.55

# Copied from CUES in src/film/audio.ts
CUES = [
    (0.05, "tick"), (0.3, "trace"), (1.15, "trace"), (1.35, "tick"),
    (2.6, "tick"), (2.9, "trace"), (3.65, "tick"), (5.2, "trace"),
    (5.85, "trace"), (6.5, "tick"), (8.4, "tick"), (9.3, "tick"),
    (10.4, "trace"), (12.4, "tick"), (13.1, "trace"), (13.85, "impact"),
    (16.25, "tick"), (16.95, "trace"), (17.55, "tone"),
]

LOG_FLOOR = math.log(0.0001)


def envelope(dt, peak, attack, decay):
    """WebAudio-style envelope: exponential up to peak, exponential down."""
    if dt < 0 or dt > attack + decay:
        return 0.0
    lp = math.log(peak)
    if dt < attack:
        return math.exp(LOG_FLOOR + (lp - LOG_FLOOR) * (dt / attack))
    return math.exp(lp + (LOG_FLOOR - lp) * ((dt - attack) / decay))


def sweep_freq(dt, f0, f1, ramp_time, f_end):
    """Exponential frequency ramp from f0 to f1 over ramp_time, then hold."""
    if dt < ramp_time:
        return math.exp(math.log(f0) + (math.log(f1) - math.log(f0)) * (dt / ramp_time))
    return f_end


def main():
    out_path = sys.argv[1] if len(sys.argv) > 1 else "audio.wav"
    rng = random.Random(1234)
    n = int(round(SR * DURATION))
    mix = [0.0] * n

    def add_tone_sweep(start, freq_fn, length, peak, attack, decay):
        phase = 0.0
        i0 = int(round(start * SR))
        for i in range(int(length * SR)):
            idx = i0 + i
            if idx >= n:
                break
            dt = i / SR
            phase += 2.0 * math.pi * freq_fn(dt) / SR
            mix[idx] += math.sin(phase) * envelope(dt, peak, attack, decay)

    def play_tick(t0):
        add_tone_sweep(
            t0,
            lambda dt: sweep_freq(dt, 1500.0, 900.0, 0.05, 900.0),
            0.12, 0.05, 0.003, 0.07,
        )

    def play_impact(t0):
        add_tone_sweep(
            t0,
            lambda dt: sweep_freq(dt, 90.0, 42.0, 0.5, 42.0),
            0.9, 0.28, 0.01, 0.7,
        )

    def play_tone(t0):
        add_tone_sweep(t0, lambda dt: 220.0, 1.8, 0.05, 0.25, 1.4)
        add_tone_sweep(t0, lambda dt: 659.25 / 2, 1.8, 0.025, 0.25, 1.4)

    def play_trace(t0):
        # White noise through a time-varying RBJ band-pass filter (Q = 6),
        # frequency swept exponentially 1800 -> 4200 Hz over 0.5 s.
        q = 6.0
        length = 0.5
        i0 = int(round(t0 * SR))
        x1 = x2 = y1 = y2 = 0.0
        for i in range(int(length * SR)):
            idx = i0 + i
            if idx >= n:
                break
            dt = i / SR
            f = sweep_freq(dt, 1800.0, 4200.0, length, 4200.0)
            w = 2.0 * math.pi * f / SR
            alpha = math.sin(w) / (2.0 * q)
            cos_w = math.cos(w)
            a0 = 1.0 + alpha
            b0 = alpha / a0
            b2 = -alpha / a0
            a1 = (-2.0 * cos_w) / a0
            a2 = (1.0 - alpha) / a0
            x = rng.uniform(-1.0, 1.0)
            y = b0 * x + b2 * x2 - a1 * y1 - a2 * y2
            x2, x1 = x1, x
            y2, y1 = y1, y
            mix[idx] += y * envelope(dt, 0.035, 0.12, 0.35)

    players = {"tick": play_tick, "trace": play_trace,
               "impact": play_impact, "tone": play_tone}
    for t0, kind in CUES:
        players[kind](t0)

    peak = 0.0
    frames = bytearray()
    for s in mix:
        v = max(-1.0, min(1.0, s * MASTER))
        peak = max(peak, abs(v))
        q = int(round(v * 32767))
        frames += struct.pack("<hh", q, q)  # dual-mono

    with wave.open(out_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(bytes(frames))
    print(f"Wrote {out_path}: {DURATION:.2f}s, peak {peak:.3f}")


if __name__ == "__main__":
    main()
