"""Trilha do Maestro gerada por código: cacofonia -> silêncio -> acorde limpo e orquestra no compasso."""
import numpy as np, wave
SR = 44100
DUR = 59.5
L = np.zeros(int(DUR * SR)); Rr = np.zeros(int(DUR * SR))
rng = np.random.default_rng(3)

def put(sig, t, vol=1.0, pan=0.0):
    i = int(t * SR); n = min(len(sig), len(L) - i)
    if n <= 0: return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i:i + n] += sig[:n] * vol * l * 1.41; Rr[i:i + n] += sig[:n] * vol * r * 1.41

def env(n, a=.01, r=.1):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e

def tt(d): return np.arange(int(d * SR)) / SR

def nota(n):  # nome midi -> Hz
    return 440 * 2 ** ((n - 69) / 12)

def corda(f, d, brilho=10, vib=5.0, a=.25, r=.4):
    t = tt(d); ph = 2 * np.pi * f * t + 0.004 * f / vib * np.sin(2 * np.pi * vib * t) * 2
    s = sum(np.sin(k * ph + k) / k ** 1.15 for k in range(1, brilho))
    s2 = sum(np.sin(k * ph * 1.003) / k ** 1.15 for k in range(1, brilho))
    return (s + s2) * .25 * env(len(t), a, r)

def metal(f, d):
    t = tt(d); e = env(len(t), .05, .3)
    s = sum(np.sin(2 * np.pi * f * k * t) * (1 / k) * (1 - np.exp(-t * (6 + k))) for k in range(1, 12))
    return s * .3 * e

def pluck(f, d, dec=.996):
    n = int(d * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = dec * .5 * (buf[i % p] + buf[(i + 1) % p])
    return out * .5

def ruido(d, lo=None, hi=None):
    x = rng.standard_normal(int(d * SR))
    if lo or hi:
        X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
        m = np.ones_like(fr)
        if lo: m *= fr > lo
        if hi: m *= fr < hi
        x = np.fft.irfft(X * m, len(x))
    return x / (np.abs(x).max() + 1e-9)

def bumbo(d=.35):
    t = tt(d); f = 50 + 110 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)

def caixa(d=.2):
    t = tt(d); return (ruido(d, 800, 9000) * .8 + np.sin(2 * np.pi * 190 * t) * .4) * np.exp(-t * 22)

def tique(d=.03):
    t = tt(d); return ruido(d, 2500, 12000) * np.exp(-t * 300)

# ---------- ambiente da sala ----------
put(ruido(DUR, 80, 900) * .02, 0)
# foco acendendo
put(np.sin(2 * np.pi * 70 * tt(.4)) * np.exp(-tt(.4) * 12) * .8 + ruido(.4, 200, 3000) * np.exp(-tt(.4) * 30) * .4, 0.05, .7)
# afinação da orquestra (lá 440) crescendo
for k, (n, p) in enumerate([(69, -.4), (69, .3), (57, 0), (76, .5), (64, -.6)]):
    put(corda(nota(n) * (1 + .002 * k), 2.4, a=1.0, r=.6), 2.9 + k * .15, .05, p)

# ---------- cacofonia por setor ----------
FIM1 = 14.2
def pagode(t0, t1, vol):
    b = 60 / 100 / 4
    for i in range(int((t1 - t0) / b)):
        t = t0 + i * b
        put(ruido(.06, 3000, 12000) * np.exp(-tt(.06) * 60) * (.7 if i % 2 else .4), t, vol * .5, -.5)  # pandeiro
        if i % 8 == 4: put(np.sin(2 * np.pi * 70 * tt(.4)) * np.exp(-tt(.4) * 7), t, vol * .9, -.3)  # surdo
        if i % 4 in (0, 3):  # cavaquinho em dó
            for n in (60, 64, 67, 72): put(pluck(nota(n + 12), .25, .993), t + (n - 60) * .002, vol * .22, -.6)

def rock(t0, t1, vol):
    b = 60 / 140 / 2
    for i in range(int((t1 - t0) / b)):
        t = t0 + i * b
        if i % 4 == 0: put(bumbo(), t, vol)
        if i % 4 == 2: put(caixa(), t, vol * .8, .2)
        put(ruido(.03, 6000, 14000) * np.exp(-tt(.03) * 120), t, vol * .25, .4)
        if i % 2 == 0:
            s = np.tanh(sum(np.sign(np.sin(2 * np.pi * nota(n) * tt(b))) for n in (40, 47, 52)) * 2) * env(int(b * SR), .005, .03)
            put(s, t, vol * .12, .5)

def celular(ts, vol):
    for t in ts:
        for k, n in enumerate((84, 88)):
            put(np.sin(2 * np.pi * nota(n) * tt(.12)) * np.exp(-tt(.12) * 18), t + k * .09, vol, .3)

def digitar(t0, t1, vol):
    t = t0
    while t < t1:
        put(tique(.02), t, vol, .3); t += rng.uniform(.07, .16)

def calculadora(ts, vol):
    for t in ts:
        put(np.sign(np.sin(2 * np.pi * 2200 * tt(.06))) * env(int(.06 * SR), .002, .01) * .4, t, vol, .5)

pagode(5.07, FIM1, .5); rock(7.17, FIM1, .45)
celular([9.55, 10.1, 10.5, 12.2, 13.1], .35); digitar(9.4, FIM1, .25)
calculadora(np.arange(11.6, FIM1, .21) + rng.uniform(0, .05, len(np.arange(11.6, FIM1, .21))), .12)
# plateia: relógios fora de compasso
for k, per in enumerate([1.0, .93, 1.07, .5]):
    for t in np.arange(14.5 + k * .13, 19.1, per): put(tique(.035), t, .35 if k < 3 else .18, [-.6, .6, 0, .2][k])
# o dono tenta tocar por todos: tudo junto e mais alto
pagode(19.2, 23.35, .65); rock(19.2, 23.35, .6); digitar(19.2, 23.35, .3)
celular(np.arange(19.4, 23.3, .45), .35); calculadora(np.arange(19.3, 23.3, .17), .13)
put(corda(nota(57), 4.2, a=2.5, r=.05) * np.linspace(.2, 1, int(4.2 * SR)), 19.2, .25, 0)

# ---------- quarta parede: silêncio com suspense ----------
put(corda(nota(45), 9.0, brilho=6, vib=4, a=1.2, r=1.0), 24.6, .10, 0)
put(corda(nota(52), 9.0, brilho=6, vib=4.3, a=1.8, r=1.0), 25.4, .06, .3)
# subida até a batuta
t = tt(1.1); f = 200 * 2 ** (t / 1.1 * 3)
put((np.sin(2 * np.pi * np.cumsum(f) / SR) * .3 + ruido(1.1, 1500, 9000) * .3) * (t / 1.1) ** 2, 33.76, .35)

# ---------- acorde limpo + orquestra no compasso (96 bpm) ----------
S0 = 34.85; B = 60 / 96
ACORDES = [(57, [57, 61, 64, 69, 73]), (52, [56, 59, 64, 68, 71]), (54, [54, 57, 61, 66, 69]), (50, [54, 57, 62, 66, 69])]
for n in ACORDES[0][1]: put(metal(nota(n), 2.6), S0, .14, (n - 64) / 20)
for n in ACORDES[0][1]: put(corda(nota(n), 2.6, a=.04, r=1.2), S0, .09, (n - 64) / 15)
put(bumbo(.8), S0, .9)
t = S0 + 4 * B; bar = 0
while t < 50.4:
    raiz, notas = ACORDES[bar % 4]
    for n in notas[:4]: put(corda(nota(n), 4 * B + .3, brilho=8, a=.3, r=.5), t, .07, (n - 62) / 18)
    put(corda(nota(raiz - 12), 4 * B + .3, brilho=6, a=.1, r=.4), t, .13, 0)
    for k in range(8):
        if t + k * B / 2 < 50.4:
            put(pluck(nota(notas[[0, 2, 1, 3, 4, 2, 1, 3][k]] + 12), .5, .992), t + k * B / 2, .3, (k % 2) * .6 - .3)
    put(bumbo(.5) * .7, t, .7)
    t += 4 * B; bar += 1
# corte seco para a charge
# ---------- charge: zumbido de notebook e lâmpada ----------
put(ruido(5.0, 100, 600) * .25 * env(int(5 * SR), .3, .2) + np.sin(2 * np.pi * 120 * tt(5.0)) * .05, 51.0, .5)
# TV desligando
t = tt(.6); f = 9000 * np.exp(-t * 6) + 200
put(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) * .3 + ruido(.6, 100, 3000) * np.exp(-t * 18) * .4, 56.0, .6)

# reverb simples
ir = rng.standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / SR * 3.2); ir /= np.abs(ir).sum() ** .5 * 6
def rev(x):
    n = len(x) + len(ir); F = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[:len(x)]
L2 = L + rev(L) * .5; R2 = Rr + rev(Rr) * .5
m = max(np.abs(L2).max(), np.abs(R2).max()); L2 /= m / .89; R2 /= m / .89
st = (np.stack([L2, R2], 1) * 32767).astype(np.int16)
with wave.open('trilha.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
print('trilha.wav', DUR)
