"""Sons do reel da porta gerados por código: passo, boing, baque, piu-piu e trilha cômica."""
import json, wave, numpy as np
SR = 44100
T = json.load(open("R/tempos.json"))
rng = np.random.default_rng(4)
def tt(d): return np.arange(int(d * SR)) / SR
def save(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    with wave.open(f"R/sfx/{name}.wav", "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
def lp(x, fc):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); F *= 1 / (1 + (f / fc) ** 4); return np.fft.irfft(F, len(x))
d = tt(0.12); save("passo", lp(rng.standard_normal(len(d)), 260) * np.exp(-d * 45))
d = tt(0.9); f = 120 + 260 * np.exp(-d * 4); ph = np.cumsum(2 * np.pi * f * (1 + 0.25 * np.sin(2 * np.pi * 14 * d)) / SR)
save("boing", np.sin(ph) * np.exp(-d * 3.5))
d = tt(0.5); save("baque", (lp(rng.standard_normal(len(d)), 140) + 0.6 * np.sin(2 * np.pi * 55 * d)) * np.exp(-d * 9))
x = np.zeros(int(1.6 * SR))
for i, t0 in enumerate([0, 0.22, 0.55, 0.75, 1.1]):
    d = tt(0.12); f = 2600 + 900 * np.sin(np.pi * d / 0.12) + 300 * (i % 2)
    s = np.sin(np.cumsum(2 * np.pi * f / SR)) * np.sin(np.pi * d / 0.12)
    a = int(t0 * SR); x[a:a + len(s)] += s
save("piu", x)
# trilha: baixo andando + pizzicato, pausa no impacto e no "Puxou"
END = T["END"] + 2.6; N = int(END * SR); m = np.zeros(N)
bpm = 112; b = 60 / bpm
notas_b = [48, 52, 55, 57, 53, 57, 60, 57, 50, 53, 57, 59, 55, 59, 62, 59]
mel = [72, None, 76, 74, 72, None, 69, None, 71, None, 74, 72, 71, None, 67, None]
mid = lambda n: 440 * 2 ** ((n - 69) / 12)
def pluck(fr, dur, v):
    d = tt(dur); return v * (np.sin(2 * np.pi * fr * d) + 0.3 * np.sin(4 * np.pi * fr * d)) * np.exp(-d * 7)
mute = [(T["T_IMP"] - 0.05, T["T_LAND"] + 1.0), (T["T_EST2"] - 0.1, T["T_EST2"] + 1.4), (T["T_BAM"] - 0.2, END)]
k = 0; t0 = 0.0
while t0 < END:
    if not any(a <= t0 < c for a, c in mute):
        s = pluck(mid(notas_b[k % 16] - 12), b * 0.9, 0.7); i = int(t0 * SR); n = min(len(s), N - i); m[i:i + n] += s[:n]
        if mel[k % 16] and t0 > T["T_BG"]:
            s = pluck(mid(mel[k % 16]), b * 0.6, 0.35); m[i:i + n] += s[:min(len(s), n)] if len(s) >= n else np.pad(s, (0, n - len(s)))
    t0 += b / 2 if False else b; k += 1
fade = np.ones(N); fade[-int(1.2 * SR):] = np.linspace(1, 0, int(1.2 * SR)); m *= fade
with wave.open("R/trilha.wav", "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m / np.abs(m).max() * 0.8 * 32767).astype(np.int16).tobytes())
print("ok")
