"""Reel A porta que abria para dentro: monta voz, legenda e o fundo animado (personagens recortados)."""
import json, math, subprocess, difflib, re, unicodedata
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 30
R = "R"
SEQ = [("n1", 0.45), ("n2", 0.55), ("n3", 0.75), ("d1", 1.75), ("n4", 0.6), ("n5", 0.45), ("n6", 0.45),
       ("n7", 0.55), ("n8", 1.25), ("n9", 0.6), ("c1", 0.8)]
TXT = {k: open(f"voz/{k}.txt").read().strip() for k, _ in SEQ}
TXT["d1"] = "Essa porta tá cada dia mais pesada!"


def dur(k):
    return json.load(open(f"voz/w_{k}.json"))["duration"]


off = {}; t = 0
for k, g in SEQ:
    t += g; off[k] = round(t, 3); t += dur(k)
END = round(t + 1.6, 2)

# palavras: texto do roteiro com tempos do whisper (alinhado por difflib)
norm = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
pal = []; WT = {}
for k, o in off.items():
    ws = json.load(open(f"voz/w_{k}.json"))["words"]
    txt = TXT[k].replace("Orquestra ponto cs", "Orquestra.cs").split()
    a = [norm(x) for x in txt]; b = [norm(w["word"]) for w in ws]
    if k == "n9":
        b = [norm(w["word"]) for w in ws]
    res = [None] * len(txt)
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag in ("equal", "replace") and j2 > j1:
            t0, t1 = ws[j1]["start"], ws[j2 - 1]["end"]; n = i2 - i1
            for q in range(n):
                res[i1 + q] = [txt[i1 + q], t0 + (t1 - t0) * q / n, t0 + (t1 - t0) * (q + 1) / n]
    for i in range(len(res)):  # buracos: interpola
        if res[i] is None:
            p = res[i - 1][2] if i else 0
            nx = next((r[1] for r in res[i + 1:] if r), dur(k))
            res[i] = [txt[i], p, max(p + 0.05, (p + nx) / 2)]
    for w, s, e in res:
        pal.append([w, round(s + o, 3), round(e + o, 3)])
    WT[k] = [(w, s + o) for w, s, e in res]
for i in range(len(pal) - 1):  # palavra não passa da seguinte
    pal[i][2] = min(pal[i][2], pal[i + 1][1])
json.dump(pal, open(f"{R}/palavras.json", "w"), ensure_ascii=False)


def wt(k, word):
    for w, s in WT[k]:
        if norm(word) in norm(w):
            return s
    raise KeyError((k, word))


# voz
ins, fl = [], []
for i, (k, o) in enumerate(off.items()):
    ins += ["-i", f"voz/t_{k}.wav"]; fl.append(f"[{i}:a]aresample=44100,adelay={int(o * 1000)}:all=1[a{i}]")
fl.append("".join(f"[a{i}]" for i in range(len(off))) + f"amix=inputs={len(off)}:normalize=0,loudnorm=I=-15:TP=-1.5[a]")
subprocess.run(["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", ";".join(fl), "-map", "[a]", "-ar", "44100", "-b:a", "192k", f"{R}/voz.mp3"], check=True, stdin=subprocess.DEVNULL)

# ---------- tempos da ação ----------
T_BG = wt("n1", "ele") - 0.1                 # corta da isca para a calçada
T_HOP0 = off["n2"]; T_HOP1 = T_HOP0 + 1.05    # pulinhos para trás
T_PREP = T_HOP1                               # pose de largada
T_RUN = off["n3"] + 0.25; T_IMP = T_RUN + 0.85
T_PEEL = T_IMP + 0.75; T_LAND = T_PEEL + 0.42
T_FILA = off["n4"] - 0.25
T_REU = off["n5"] - 0.2
T_EST1 = off["n6"] - 0.2
T_EST2 = off["n7"] - 0.08
T_PERC = off["n8"] - 0.35
T_CTA = off["n9"] - 0.25
T_FILA2 = wt("n9", "Comenta") - 0.15
T_CH = off["c1"] - 0.3
T_BAM = off["c1"] + dur("c1") + 0.25

# ---------- recursos ----------
def load(p):
    return Image.open(p).convert("RGBA")

BG2 = load("img/bg2.png").resize((W, int(1920 * W / 1088)), Image.LANCZOS)
SC = {k: load(f"img/{k}.png") for k in ["hook", "fila", "reuniao", "estag1", "estag2", "percebe", "charge"]}
SPS = 0.6
SP = {}
for k in ["s_prep", "s_run1", "s_run2", "s_imp", "s_zonzo", "dono"]:
    im = load(f"img/{k}_cut.png")
    SP[k] = im.resize((int(im.width * SPS), int(im.height * SPS)), Image.LANCZOS)
FONT = "/usr/share/fonts/opentype/inter/"
fbig = ImageFont.truetype(FONT + "InterDisplay-Black.otf", 150)
fsm = ImageFont.truetype(FONT + "InterDisplay-Bold.otf", 46)

FEET = 1500            # linha do chão na calçada
DOOR_X = 912           # onde o rosto encosta no vidro


def ease(x):
    x = min(1, max(0, x)); return x * x * (3 - 2 * x)


def ease_in(x):
    x = min(1, max(0, x)); return x * x


def kb(img, t, t0, t1, z0, z1, p0, p1):
    """Ken Burns suave (subpixel) numa imagem 9:16."""
    u = ease((t - t0) / max(1e-6, t1 - t0))
    z = z0 + (z1 - z0) * u
    cx = p0[0] + (p1[0] - p0[0]) * u; cy = p0[1] + (p1[1] - p0[1]) * u
    iw, ih = img.size; s = max(W / iw, H / ih) * z
    vw, vh = W / s, H / s
    x0 = min(max(cx * iw - vw / 2, 0), iw - vw); y0 = min(max(cy * ih - vh / 2, 0), ih - vh)
    return img.transform((W, H), Image.AFFINE, (1 / s, 0, x0, 0, 1 / s, y0), Image.BICUBIC).convert("RGB")


def sombra(fr, cx, y, w, a=110):
    lay = Image.new("L", (int(w * 1.6), 90), 0)
    ImageDraw.Draw(lay).ellipse((int(w * 0.3), 25, int(w * 1.3), 65), fill=a)
    lay = lay.filter(ImageFilter.GaussianBlur(14))
    sh = Image.new("RGBA", lay.size, (40, 25, 15, 0)); sh.putalpha(lay)
    fr.alpha_composite(sh, (int(cx - lay.width / 2), int(y - 45)))


def sprite(fr, im, x, y, sx=1.0, sy=1.0, rot=0.0, alpha=1.0, anchor="bottom", flip=False):
    """Cola o sprite com escala/rotação; (x, y) = ponto de apoio (base central, ou borda direita na base)."""
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    w, h = max(1, int(im.width * sx)), max(1, int(im.height * sy))
    s = im.resize((w, h), Image.BICUBIC)
    if rot:
        # gira em torno do pé (base central)
        pad = Image.new("RGBA", (w * 2 + 40, h * 2 + 40), (0, 0, 0, 0)); pad.alpha_composite(s, (pad.width // 2 - w // 2, pad.height // 2 - h))
        s = pad.rotate(rot, Image.BICUBIC, center=(pad.width / 2, pad.height / 2)); px, py = pad.width / 2, pad.height / 2
    else:
        px, py = (w if anchor == "right" else w / 2), h
    if alpha < 1:
        a = s.getchannel("A").point(lambda v: int(v * alpha)); s.putalpha(a)
    fr.alpha_composite(s, (int(round(x - px)), int(round(y - py))))


def poeira(fr, x, y, age, seed):
    if age < 0 or age > 0.6: return
    rng = np.random.default_rng(seed); lay = Image.new("RGBA", fr.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for _ in range(6):
        dx, dy, r = rng.uniform(-60, 20), rng.uniform(-30, 0), rng.uniform(14, 30)
        k = age / 0.6; rr = r * (1 + 1.5 * k); a = int(120 * (1 - k))
        cx, cy = x + dx * (1 + 2 * k) - 40 * k, y + dy - 20 * k
        d.ellipse((cx - rr, cy - rr, cx + rr, cy + rr), fill=(225, 205, 175, a))
    fr.alpha_composite(lay.filter(ImageFilter.GaussianBlur(5)))


def boss_scene(t):
    fr = BG2.crop((0, 0, W, H)).copy()
    st = SP["dono"]
    if t < T_HOP0:  # parado, respirando
        b = math.sin(t * 2 * math.pi * 0.6)
        x, y = 470, FEET
        sombra(fr, x, y, st.width * 0.7)
        sprite(fr, st, x, y, sx=1 - 0.008 * b, sy=1 + 0.012 * b, rot=1.2 * math.sin(t * 1.3))
    elif t < T_PREP:  # 3 pulinhos para trás
        u = (t - T_HOP0) / (T_HOP1 - T_HOP0); n = 3; k = min(n - 1, int(u * n)); f = u * n - k
        x = 470 - 280 * ease(u); y = FEET - 34 * math.sin(math.pi * f)
        sq = 1 - 0.12 * max(0, 1 - f * 5) if f < 0.2 else 1 + 0.05 * math.sin(math.pi * f)
        sombra(fr, x, FEET, st.width * (0.7 - 0.1 * math.sin(math.pi * f)))
        sprite(fr, st, x, y, sx=1 + (1 - sq) * 0.6, sy=sq, rot=-3 * math.sin(math.pi * f))
    elif t < T_RUN:  # largada: agacha, treme os pés
        p = SP["s_prep"]; a = t - T_PREP
        sq = 1 - 0.06 * ease(a / 0.4) + 0.01 * math.sin(a * 40)
        x = 190 + 2.5 * math.sin(a * 55)
        sombra(fr, x, FEET, p.width * 0.7)
        sprite(fr, p, x, FEET, sx=1 + (1 - sq) * 0.5, sy=sq)
    elif t < T_IMP:  # corrida com rastro
        u = (t - T_RUN) / (T_IMP - T_RUN)
        x0, x1 = 190, DOOR_X - SP["s_run1"].width * 0.42
        for g, ga in ((0.09, 0.16), (0.06, 0.24), (0.03, 0.34), (0.0, 1.0)):
            uu = max(0, u - g / (T_IMP - T_RUN))
            x = x0 + (x1 - x0) * ease_in(uu) ** 0.9
            step = int((t - g - T_RUN) / 0.1); fr_im = SP["s_run1"] if step % 2 == 0 else SP["s_run2"]
            ph = ((t - g - T_RUN) / 0.1) % 1
            y = FEET - 26 * abs(math.sin(math.pi * ph))
            if ga == 1.0:
                sombra(fr, x, FEET, fr_im.width * 0.6)
            sprite(fr, fr_im, x, y, sx=1.04, sy=0.98, rot=-4, alpha=ga)
        for s_i in range(int((t - T_RUN) / 0.1) + 1):
            ts = T_RUN + s_i * 0.1; xs = x0 + (x1 - x0) * ease_in((ts - T_RUN) / (T_IMP - T_RUN)) ** 0.9
            poeira(fr, xs - 40, FEET, t - ts, s_i)
    elif t < T_PEEL:  # grudado no vidro
        a = t - T_IMP; im = SP["s_imp"]
        spring = math.exp(-a * 9) * math.cos(a * 38)
        sx = 1 - 0.18 * spring; sy = 1 + 0.10 * spring
        y = FEET + 18 * ease(a / 0.7)   # escorrega um pouco
        sombra(fr, DOOR_X - im.width * 0.5, FEET, im.width * 0.8)
        sprite(fr, im, DOOR_X, y, sx=sx, sy=sy, anchor="right")
    elif t < T_LAND:  # descola e cai para trás em arco
        u = (t - T_PEEL) / (T_LAND - T_PEEL); im = SP["s_imp"]
        x = (DOOR_X - im.width * 0.5) - 300 * u; y = FEET + 18 - 120 * math.sin(math.pi * u * 0.85) + 60 * u * u
        sombra(fr, x, FEET, im.width * 0.8 * (1 - 0.4 * math.sin(math.pi * u)))
        sprite(fr, im, x, y, rot=75 * ease_in(u))
    else:  # sentado zonzo, balançando
        a = t - T_LAND; im = SP["s_zonzo"]; x = DOOR_X - 360 - 40
        bounce = math.exp(-a * 7) * math.cos(a * 30)
        sy = 1 - 0.16 * bounce; sx = 1 + 0.10 * bounce
        sombra(fr, x, FEET + 10, im.width * 0.9)
        sprite(fr, im, x, FEET + 10, sx=sx, sy=sy, rot=4 * math.sin(a * 2 * math.pi * 0.7) * min(1, a * 2))
        poeira(fr, x - 120, FEET + 10, a, 77); poeira(fr, x + 160, FEET + 10, a - 0.03, 78)
    return fr.convert("RGB")


def counter(fr, t):
    a = t - (off["n5"] + 0.1)
    if a < 0: return fr
    v = int(3650 * (1 - (1 - min(1, a / 5.5)) ** 3))
    txt = f"{v:,}".replace(",", ".")
    fr = fr.convert("RGBA"); lay = Image.new("RGBA", fr.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    pop = 1 + 0.15 * math.exp(-a * 6)
    d.rounded_rectangle((170, 300, 910, 610), 36, fill=(3, 19, 35, 185))
    d.text((540, 365), "DIAS EMPURRANDO", font=fsm, fill=(140, 204, 242), anchor="mm")
    f2 = ImageFont.truetype(FONT + "InterDisplay-Black.otf", int(150 * pop))
    d.text((540, 500), txt, font=f2, fill=(255, 210, 63), anchor="mm", stroke_width=6, stroke_fill=(3, 19, 35))
    fr.alpha_composite(lay); return fr.convert("RGB")


def frame(t):
    if t < T_BG:  # isca: rosto esmagado no vidro, escorregando
        u = t / T_BG
        z = 1.18 - 0.1 * ease(u); py = 0.42 + 0.06 * ease(u)
        fr = kb(SC["hook"], t, 0, T_BG, z, z, (0.5, py), (0.5, py))
        sh = math.exp(-t * 6) * math.sin(t * 60) * 14
        return fr.transform((W, H), Image.AFFINE, (1, 0, sh, 0, 1, 0), Image.BICUBIC)
    if t < T_FILA:
        fr = boss_scene(t)
        if t > T_LAND + 0.3:  # aproxima no zonzo durante a fala
            u = ease((t - T_LAND - 0.3) / 2.5); z = 1 + 0.22 * u
            fr = kb(fr, 0, 0, 1, z, z, (0.5 - 0.06 * u, 0.5 + 0.18 * u), (0.5 - 0.06 * u, 0.5 + 0.18 * u))
        return fr
    if t < T_REU: return kb(SC["fila"], t, T_FILA, T_REU, 1.0, 1.12, (0.5, 0.55), (0.62, 0.5))
    if t < T_EST1: return counter(kb(SC["reuniao"], t, T_REU, T_EST1, 1.12, 1.0, (0.4, 0.5), (0.5, 0.5)), t)
    if t < T_EST2: return kb(SC["estag1"], t, T_EST1, T_EST2, 1.0, 1.25, (0.5, 0.5), (0.72, 0.45))
    if t < T_PERC:
        a = t - T_EST2; z = 1.0 + 0.12 * math.exp(-a * 5)
        return kb(SC["estag2"], t, T_EST2, T_PERC, z, z + 0.04, (0.5, 0.5), (0.5, 0.48))
    if t < T_CTA: return kb(SC["percebe"], t, T_PERC, T_CTA, 1.0, 1.15, (0.5, 0.45), (0.45, 0.4))
    if t < T_FILA2:
        return kb(SC["estag2"], t, T_CTA, T_FILA2, 1.25, 1.1, (0.55, 0.62), (0.5, 0.55))
    if t < T_CH: return kb(SC["fila"], t, T_FILA2, T_CH, 1.15, 1.0, (0.4, 0.5), (0.5, 0.5))
    fr = kb(SC["charge"], t, T_CH, END, 1.0, 1.18, (0.5, 0.5), (0.5, 0.48))
    return fr


TOPO = Image.fromarray((np.clip(1 - np.arange(H) / 360, 0, 1) ** 1.6 * 150).astype(np.uint8)[:, None].repeat(W, 1), "L")
CUTS = [T_BG, T_FILA, T_REU, T_EST1, T_EST2, T_PERC, T_CTA, T_FILA2, T_CH]


def render():
    n = int(END * FPS)
    p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p", f"{R}/fundo.mp4"], stdin=subprocess.PIPE)
    prev = None
    for i in range(n):
        t = i / FPS
        # desfoque de movimento na corrida (média de subquadros)
        if T_RUN <= t < T_IMP + 0.05 or T_PEEL <= t < T_LAND:
            acc = sum(np.asarray(frame(t + d / FPS), np.float32) for d in (-0.33, 0, 0.33)) / 3
            im = Image.fromarray(acc.astype(np.uint8))
        else:
            im = frame(t)
        # transições curtas (cross-fade 6 quadros), exceto cortes secos
        for c in CUTS:
            if c in (T_EST2,): continue
            if c <= t < c + 0.2 and prev is not None:
                k = (t - c) / 0.2
                im = Image.blend(frame(c - 1 / FPS), im, ease(k))
        if T_EST2 <= t < T_EST2 + 2 / FPS or T_IMP <= t < T_IMP + 1 / FPS:  # flash
            im = Image.blend(im, Image.new("RGB", im.size, (255, 255, 255)), 0.55)
        im = Image.composite(Image.new("RGB", im.size, (6, 16, 28)), im, TOPO)
        p.stdin.write(im.tobytes()); prev = im
    p.stdin.close(); p.wait()


if __name__ == "__main__":
    import sys
    info = dict(off=off, END=END, T_BG=T_BG, T_RUN=T_RUN, T_IMP=T_IMP, T_LAND=T_LAND, T_EST2=T_EST2, T_CH=T_CH, T_BAM=T_BAM,
                comenta=wt("n9", "Comenta"), sistemas=wt("n9", "sistemas"), jeito9=wt("n9", "jeito"), fila=wt("n4", "fila"),
                capacete=wt("n4", "Capacete"), ombreira=wt("n5", "ombreira"), reuniao=wt("n5", "reunião"))
    json.dump(info, open(f"{R}/tempos.json", "w"), indent=1)
    print(info)
    if "preview" in sys.argv:
        for tt in [float(x) for x in sys.argv[2:]]:
            frame(tt).save(f"_p{tt}.jpg")
    else:
        render()
