#!/usr/bin/env python3
"""Generate clean procedural BGM + synchronized SFX stems for Maple Street animation."""
import argparse, math, struct, wave
from pathlib import Path

SR = 44100

def write_wav(path, samples):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), 'wb') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        clamped = [max(-0.95, min(0.95, s)) for s in samples]
        data = struct.pack('<' + 'h' * len(clamped), *(int(s * 32767) for s in clamped))
        wf.writeframes(data)

def add_tone(buf, start_s, dur_s, freq, amp=0.1, decay=6.0, harmonics=True):
    i0 = int(start_s * SR)
    n = int(dur_s * SR)
    for k in range(n):
        idx = i0 + k
        if 0 <= idx < len(buf):
            t = k / SR
            env = math.exp(-decay * t) * min(1.0, t / 0.008)
            val = math.sin(2 * math.pi * freq * t)
            if harmonics:
                val += 0.35 * math.sin(2 * math.pi * freq * 2 * t) * math.exp(-decay * 1.4 * t)
            buf[idx] += amp * env * val

def add_noise_burst(buf, start_s, dur_s, amp=0.06, center_band=False):
    i0 = int(start_s * SR)
    n = int(dur_s * SR)
    seed = (i0 + 1337) & 0xffffffff
    prev = 0.0
    for k in range(n):
        idx = i0 + k
        if 0 <= idx < len(buf):
            seed = (seed * 1664525 + 1013904223) & 0xffffffff
            white = ((seed / 4294967296.0) * 2.0 - 1.0)
            if center_band:
                prev = prev * 0.72 + white * 0.28
                sample = prev
            else:
                sample = white
            t = k / SR
            env = math.sin(math.pi * (k / max(1, n - 1)))
            buf[idx] += amp * env * sample

def build_audio_bed(duration_s):
    total = int(math.ceil(duration_s * SR))
    buf = [0.0] * total

    # Light upbeat pizzicato-marimba problem-solving groove (C - G - Am - F @ 112 BPM)
    chords = [
        [261.63, 329.63, 392.00], # C
        [196.00, 293.66, 392.00], # G
        [220.00, 261.63, 329.63], # Am
        [174.61, 261.63, 349.23]  # F
    ]
    step = 60.0 / 112.0 / 2.0 # eighth-note (~0.2678s)
    t = 0.0
    step_idx = 0
    while t < duration_s - 0.1:
        chord = chords[(step_idx // 8) % len(chords)]
        pattern = [0, 1, 2, 1, 0, 2, 1, 2]
        note = chord[pattern[step_idx % 8]]
        # Subtle volume boost after 44s payoff
        amp = 0.036 if t < 44.0 else 0.046
        add_tone(buf, t, 0.28, note, amp=amp, decay=8.5, harmonics=True)
        if step_idx % 4 == 0:
            add_tone(buf, t, 0.35, chord[0] * 0.5, amp=amp * 0.9, decay=6.5, harmonics=False)
        t += step
        step_idx += 1

    # Synchronized Story SFX
    # Car horn pops in hook (1.2s, 3.6s)
    for ht in [1.2, 3.6]:
        add_tone(buf, ht, 0.16, 440.0, amp=0.055, decay=4.0, harmonics=True)
        add_tone(buf, ht, 0.16, 554.37, amp=0.045, decay=4.0, harmonics=True)
    # Coffee cup clink & "Aha!" chime (15.65s)
    add_tone(buf, 13.8, 0.12, 1568.0, amp=0.04, decay=18.0, harmonics=False)
    add_tone(buf, 15.75, 0.45, 783.99, amp=0.075, decay=5.5, harmonics=True)
    add_tone(buf, 15.88, 0.55, 1046.5, amp=0.08, decay=5.0, harmonics=True)
    # Brake squeak (26.2s)
    add_tone(buf, 26.2, 0.35, 1180.0, amp=0.035, decay=6.0, harmonics=False)
    # Footsteps & cone set (30.0 - 32.5)
    for ft in [30.1, 30.6, 31.1, 31.6, 32.1]:
        add_noise_burst(buf, ft, 0.06, amp=0.035, center_band=True)
    # Bush rustle & rope cinch (34.8 - 36.1)
    add_noise_burst(buf, 34.85, 0.75, amp=0.055, center_band=True)
    add_tone(buf, 35.85, 0.22, 329.63, amp=0.05, decay=10.0, harmonics=False)
    # Chalk scratch (36.6 - 38.4)
    add_noise_burst(buf, 36.65, 1.45, amp=0.032, center_band=False)
    # Cone shifts thud (39.3, 40.0)
    add_tone(buf, 39.45, 0.12, 130.0, amp=0.07, decay=14.0, harmonics=False)
    add_tone(buf, 40.15, 0.12, 145.0, amp=0.07, decay=14.0, harmonics=False)
    # Green light click (41.75) & smooth payoff chime (49.2, 53.6)
    add_tone(buf, 41.75, 0.18, 987.77, amp=0.06, decay=12.0, harmonics=False)
    add_tone(buf, 49.4, 0.6, 523.25, amp=0.065, decay=4.5, harmonics=True)
    add_tone(buf, 49.55, 0.7, 659.25, amp=0.065, decay=4.5, harmonics=True)
    add_tone(buf, 53.5, 0.8, 783.99, amp=0.075, decay=4.0, harmonics=True)

    return buf

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--duration', type=float, default=60.0294)
    ap.add_argument('--out', required=True)
    args = ap.parse_args()
    samples = build_audio_bed(args.duration)
    write_wav(args.out, samples)
    print(f'Wrote {args.out} ({len(samples)/SR:.2f}s)')
