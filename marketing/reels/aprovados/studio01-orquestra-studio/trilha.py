"""STUDIO-01: trilha eletrônica leve (gerada por código): baixo, arpejo e batida suave, 112 bpm."""
import json, wave, numpy as np
C = json.load(open("cues.json")); SR = 44100; DUR = C["END"] + 2.8
n = int(DUR * SR); y = np.zeros(n); t = np.arange(n) / SR
bpm = 112; b = 60 / bpm
def nota(f, a, d, amp, tipo="sq"):
    i0 = int(a * SR); m = int(d * SR); i1 = min(n, i0 + m); tt = np.arange(i1 - i0) / SR
    if tipo == "sq": w = np.sign(np.sin(2 * np.pi * f * tt)) * .5 + np.sin(2 * np.pi * f * tt) * .5
    else: w = np.sin(2 * np.pi * f * tt)
    env = np.minimum(1, tt / .005) * np.exp(-tt / (d * .5))
    y[i0:i1] += w * env * amp
prog = [[110, 220, 261.6, 329.6], [87.3, 174.6, 220, 261.6], [130.8, 261.6, 329.6, 392], [98, 196, 246.9, 293.7]]
k = 0; s = 0.0; ini = 1.3
while s < DUR:
    bar = int(s / (4 * b)) % 4; ch = prog[bar]
    if s >= ini:
        beat = int(round(s / b * 4)) % 16
        if beat % 4 == 0: nota(ch[0] / 2, s, b * .9, .22, "sin")  # baixo
        nota(ch[1 + (beat % 3)] * 2, s, b * .22, .045)           # arpejo
        if beat % 4 == 0:  # batida suave
            i0 = int(s * SR); m = int(.18 * SR); tt = np.arange(min(m, n - i0)) / SR
            y[i0:i0 + len(tt)] += np.sin(2 * np.pi * (55 + 90 * np.exp(-tt * 40)) * tt) * np.exp(-tt * 18) * .35
        if beat % 8 == 4:
            i0 = int(s * SR); m = int(.12 * SR); tt = np.arange(min(m, n - i0)) / SR
            y[i0:i0 + len(tt)] += np.random.default_rng(k).normal(0, 1, len(tt)) * np.exp(-tt * 35) * .06
    k += 1; s += b / 4
# abaixa no final (tela final)
fade = np.clip((C["END"] + 2.6 - t) / 1.5, 0, 1); y *= fade
y = np.convolve(y, np.ones(3) / 3, "same"); y /= max(1e-9, np.abs(y).max()); y *= .8
with wave.open("R/trilha.wav", "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
print("ok", DUR)
