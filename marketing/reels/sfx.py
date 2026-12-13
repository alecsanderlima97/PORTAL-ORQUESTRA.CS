"""Efeitos sonoros gerados por código (sem banco de sons, sem licença de terceiros).

Uso: python3 sfx.py <pasta>   -> grava <pasta>/sfx/<nome>.wav (44,1 kHz, mono)
Sons: whoosh (passagem rápida), impacto (pancada grave), pop (ícone surgindo),
carimbo (batida seca), scratch (disco arranhado, virada), glitch (falha digital),
badum (ba-dum-tss da piada), ding (acerto), tique (relógio), rangido (metal rangendo),
clanc (mecanismo travando).
"""
import sys, wave
from pathlib import Path
import numpy as np

SR = 44100
rng = np.random.default_rng(3)


def t(d):
    return np.arange(int(SR * d)) / SR


def env(x, a, r):
    n = len(x); e = np.ones(n)
    na = max(1, int(SR * a)); e[:na] = np.linspace(0, 1, na)
    e[na:] = np.exp(-np.arange(n - na) / (SR * r))
    return x * e


def passa_banda(x, f0, f1, q=6):
    """Filtro de ressonância com frequência variando de f0 a f1 (varredura)."""
    f = np.linspace(f0, f1, len(x)); y = np.zeros_like(x); b = y1 = y2 = 0.0
    for i in range(len(x)):
        w = 2 * np.pi * f[i] / SR; r = 1 - w / q
        b = x[i] + 2 * r * np.cos(w) * y1 - r * r * y2
        y2, y1 = y1, b; y[i] = b
    return y / (np.abs(y).max() + 1e-9)


def ruido(d):
    return rng.standard_normal(int(SR * d))


def whoosh():
    d = 0.55; x = passa_banda(ruido(d), 300, 2600, 9)
    y = x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2
    return y / np.abs(y).max() * 0.8


def impacto():
    tt = t(0.9); f = 38 + 70 * np.exp(-tt * 18)
    corpo = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return env(corpo, 0.002, 0.22) * 0.95 + env(ruido(0.9), 0.001, 0.02) * 0.35


def pop():
    tt = t(0.18); f = 300 + 900 * np.exp(-tt * 40)
    return env(np.sin(2 * np.pi * np.cumsum(f) / SR), 0.001, 0.05) * 0.7


def carimbo():
    return env(ruido(0.35), 0.001, 0.025) * 0.7 + impacto()[: int(SR * 0.35)] * 0.6


def scratch():
    tt = t(0.7); vel = np.sin(2 * np.pi * 3.2 * tt) * 0.8 + 0.2
    pos = np.cumsum(vel) / SR
    x = passa_banda(ruido(0.7), 600, 1500, 5) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 120 * pos)))
    return env(x, 0.01, 0.4) * 0.8


def glitch():
    d = 0.45; x = np.zeros(int(SR * d)); p = 0
    while p < len(x):
        n = int(SR * rng.uniform(0.01, 0.05)); f = rng.choice([180, 440, 880, 1760, 3000])
        seg = np.sign(np.sin(2 * np.pi * f * t(n / SR))) * rng.uniform(0.2, 0.6)
        x[p:p + n] = seg[: len(x) - p]; p += n + int(SR * rng.uniform(0, 0.02))
    return x / np.abs(x).max() * 0.6


def badum():
    def tambor(f, d=0.25):
        tt = t(d); return env(np.sin(2 * np.pi * np.cumsum(f * (1 + np.exp(-tt * 30))) / SR), 0.001, 0.08)
    prato = env(passa_banda(ruido(1.2), 6000, 7000, 3), 0.001, 0.35) * 0.5
    out = np.zeros(int(SR * 1.8))
    for ini, s in [(0.0, tambor(160)), (0.22, tambor(110)), (0.46, prato)]:
        i = int(SR * ini); out[i:i + len(s)] += s
    return out * 0.8


def ding():
    tt = t(1.0)
    return env(np.sin(2 * np.pi * 1320 * tt) + 0.4 * np.sin(2 * np.pi * 2640 * tt), 0.002, 0.3) * 0.45


def tique():
    tt = t(0.12)
    return env(passa_banda(ruido(0.12), 3800, 3200, 4), 0.0005, 0.012) * 0.5 + env(np.sin(2 * np.pi * 2100 * tt), 0.0005, 0.01) * 0.25


def rangido():
    tt = t(0.9); f = 520 + 160 * np.sin(2 * np.pi * 2.3 * tt) + 60 * np.sin(2 * np.pi * 7 * tt)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 9 * tt)))
    x = passa_banda(x + ruido(0.9) * 0.2, 900, 1400, 6)
    return env(x, 0.05, 0.5) * 0.55


def clanc():
    tt = t(1.2)
    metal = sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(310, 1), (743, .6), (1190, .4), (1873, .25)])
    return env(metal, 0.001, 0.25) * 0.35 + impacto()[: len(tt)] * 0.7 if len(impacto()) >= len(tt) else env(metal, 0.001, 0.25) * 0.35


def gravar(p, nome, x):
    x = np.clip(x, -1, 1)
    with wave.open(str(p / f"{nome}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32000).astype(np.int16).tobytes())


if __name__ == "__main__":
    p = Path(sys.argv[1]) / "sfx"; p.mkdir(parents=True, exist_ok=True)
    for f in [whoosh, impacto, pop, carimbo, scratch, glitch, badum, ding, tique, rangido, clanc]:
        gravar(p, f.__name__, f())
    print(p)
