"""Monta um Reel 9:16 da Orquestra.cs.

Uso: python3 montar.py <pasta>
A pasta precisa ter:
  voz.mp3      narração
  palavras.json  [[palavra, inicio, fim], ...] (tempos da narração; "Orquestra ponto cs" vira "Orquestra.cs")
  cenas.json   [{"img": "c1.png", "inicio": 0, "fim": 3.0, "zoom": [1.0, 1.15], "pan": [0.5, 0.6, 0.5, 0.4]}, ...]
               imagens verticais (9:16); "crop": [x, y, w, h] opcional para reenquadrar;
               "brasas": true liga fagulhas subindo e luz de fogo tremulando (cenas com fogueira)
               "clima": "leve" (menos escuro, para humor); "saturacao": 0.2 (quase cinza)
               "transicao": {"tipo": "slideleft", "dur": 0.4, "borrar": true, "glitch": true} entrada da cena
               (tipos do xfade do ffmpeg: slideleft, circleopen, zoomin, fadewhite, pixelize, hblur...)
  extras.json  opcional; liga a montagem avançada:
               {"mg": "mg",                      PNGs do animar.js por cima do vídeo
                "audio": [["sfx/whoosh.wav", 5.1, 0.6], ...],  sons extras [arquivo, início, volume]
                "tremor": [[4.0, 0.6, 18], ...], tremida de câmera [início, duração, pixels]
                "fim": 2.5, "fim_transicao": "fadeblack",
                "base": "fundo.mp4", "base_fim": 55.0}   vídeo de fundo pronto (ex.: cena feita em código);
                com "base", o cenas.json pode ser [] e a tela final entra em base_fim
Gera <pasta>/reel.mp4 (1080x1920, 30 fps, H.264 + AAC) com logo no topo,
legenda em caixa-alta com a palavra falada em destaque e tela final com a logo.
"""
import json, math, random, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

RAIZ = Path(__file__).resolve().parents[2]
LOGO = RAIZ / "public/orquestra-cs-logo-portal-light.png"
FONTES = "/usr/share/fonts/opentype/inter"
AZUL_ASS = "&HF2CC8C&"  # #8cccf2 em BGR
W, H, FPS, FIM = 1080, 1920, 30, 5.3


def run(*args):
    subprocess.run(["ffmpeg", "-y", "-v", "error", *args], check=True)


def preparar_logo(p: Path):
    logo = Image.open(LOGO)
    logo = logo.crop(logo.getbbox())
    small = logo.resize((460, int(460 * logo.height / logo.width)), Image.LANCZOS)
    small.save(p / "_logo.png")
    bg = Image.new("RGB", (W, H), (3, 19, 35))
    g = Image.new("L", (W, H), 0)
    ImageDraw.Draw(g).ellipse((90, 560, 990, 1360), fill=120)
    g = g.filter(ImageFilter.GaussianBlur(160))
    bg = Image.composite(Image.new("RGB", (W, H), (40, 110, 160)), bg, g)
    big = logo.resize((880, int(880 * logo.height / logo.width)), Image.LANCZOS)
    bg.paste(big, ((W - 880) // 2, 700), big)
    bg.save(p / "_fim.png")


def brasas(p: Path, dur: float) -> Path:
    """Camada de fagulhas (fundo preto, somada à cena com blend screen)."""
    out = p / "_brasas.mp4"
    if out.exists():
        return out
    rnd = random.Random(7)
    pts = [[rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(60, 190), rnd.uniform(3, 8), rnd.uniform(0, 6.3)] for _ in range(55)]
    n = int(dur * FPS) + 1
    proc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                             "-i", "-", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", str(out)], stdin=subprocess.PIPE)
    for k in range(n):
        t = k / FPS
        fr = Image.new("RGB", (W, H))
        d = ImageDraw.Draw(fr)
        for x, y, v, r, ph in pts:
            yy = (y - t * v) % H
            xx = x + 18 * math.sin(t * 1.7 + ph)
            a = 0.55 + 0.45 * math.sin(t * 7 + ph)  # pisca como brasa
            d.ellipse([xx - r, yy - r, xx + r, yy + r], fill=(int(255 * a), int(150 * a), int(50 * a)))
        fr = fr.filter(ImageFilter.GaussianBlur(1.6))
        proc.stdin.write(fr.tobytes())
    proc.stdin.close()
    proc.wait()
    return out


def cena(p: Path, i: int, c: dict, logo: bool = True) -> str:
    d = c["fim"] - c["inicio"] + c.get("_antes", 0) + c.get("_depois", 0)
    n = int(round(d * FPS))
    z0, z1 = c.get("zoom", [1.0, 1.15])
    # "pan": [x0, y0, x1, y1] de 0 a 1 (0,5 = centro); movimento com aceleração suave
    x0, y0, x1, y1 = c.get("pan", [0.5, 0.5, 0.5, 0.5])
    e = f"((1-cos(PI*on/{n}))/2)"
    crop = "crop={2}:{3}:{0}:{1},".format(*c["crop"]) if c.get("crop") else ""
    f = (f"[0]{crop}scale={W*2}:{H*2}:force_original_aspect_ratio=increase,crop={W*2}:{H*2},"
         f"zoompan=z='{z0}+({z1}-{z0})*{e}':x='(iw-iw/zoom)*({x0}+({x1}-{x0})*{e})':"
         f"y='(ih-ih/zoom)*({y0}+({y1}-{y0})*{e})':d={n}:s={W}x{H}:fps={FPS},"
         # clima de mistério: luz oscilando de leve, granulação de filme e vinheta forte
         + ("eq=brightness='-0.02+0.012*sin(2*PI*t*0.6)':contrast=1.06:saturation={s}:eval=frame,"
            "noise=alls=7:allf=t+u,vignette=PI/4.5" if c.get("clima") == "leve" else
            "eq=brightness='-0.08+0.018*sin(2*PI*t*0.6)':contrast=1.08:saturation={s}:eval=frame,"
            "noise=alls=9:allf=t+u,vignette=PI/3.4").format(s=c.get("saturacao", 0.9)))
    extra = []
    if c.get("brasas"):
        # luz de fogo tremulando + fagulhas subindo
        f += (",eq=brightness='0.025*sin(2*PI*t*1.4)+0.015*sin(2*PI*t*3.7)':eval=frame,format=gbrp[b];"
              f"[2]trim=start={c['inicio']}:duration={d},setpts=PTS-STARTPTS,format=gbrp[e];[b][e]blend=all_mode=screen")
        extra = ["-i", str(brasas(p, c["_total"]))]
    f += "[v];[v][1]overlay=(W-w)/2:120,format=yuv420p" if logo else ",format=yuv420p"
    out = f"_c{i}.mp4"
    run("-loop", "1", "-t", str(d), "-i", str(p / c["img"]), "-i", str(p / "_logo.png"), *extra,
        "-filter_complex", f, "-r", str(FPS), "-c:v", "libx264", "-crf", "18", "-t", str(d), str(p / out))
    return out


def legendas(p: Path, total: float):
    palavras = json.loads((p / "palavras.json").read_text())
    grupos, atual = [], []
    for w in palavras:
        atual.append(w)
        if len(atual) == 3 or w[0].rstrip('"')[-1] in ".,?:!":
            grupos.append(atual)
            atual = []
    if atual:
        grupos.append(atual)
    t = lambda s: f"0:{int(s // 60):02d}:{s % 60:05.2f}"
    ev = []
    for gi, g in enumerate(grupos):
        fim_g = grupos[gi + 1][0][1] if gi + 1 < len(grupos) else min(total, g[-1][2] + 0.6)
        for i, w in enumerate(g):
            fim = g[i + 1][1] if i + 1 < len(g) else fim_g
            txt = " ".join(
                f"{{\\c{AZUL_ASS}\\fscx112\\fscy112}}{x[0].upper()}{{\\c&HFFFFFF&\\fscx100\\fscy100}}" if j == i else x[0].upper()
                for j, x in enumerate(g))
            ev.append(f"Dialogue: 0,{t(w[1])},{t(fim)},Cap,,0,0,0,,{txt}")
    (p / "_legendas.ass").write_text(f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter Display,100,&H00FFFFFF,&H00FFFFFF,&H00231303,&H64000000,-1,0,0,0,100,100,1,0,1,9,5,2,70,70,560,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + "\n".join(ev) + "\n")


def avancado(p: Path, cenas: list, ex: dict):
    """Transições entre cenas, glitch, tremor, sons extras e animações (extras.json)."""
    fim_d = ex.get("fim", FIM)
    if ex.get("base"):
        cenas = [{"img": None, "inicio": 0, "fim": ex["base_fim"], "_arquivo": ex["base"]}]
    inicio_fim = cenas[-1]["fim"]
    cenas = cenas + [{"img": "_fim.png", "inicio": inicio_fim, "fim": inicio_fim + fim_d, "zoom": [1.0, 1.05],
                      "clima": "leve", "saturacao": 1.0,
                      "transicao": {"tipo": ex.get("fim_transicao", "fadeblack"), "dur": 0.6}}]
    total = inicio_fim + fim_d
    for i, c in enumerate(cenas):
        c["_total"] = total + 1
        tr = c.get("transicao", {}).get("dur", 0) if i else 0
        prox = cenas[i + 1].get("transicao", {}).get("dur", 0) if i + 1 < len(cenas) else 0
        c["_antes"], c["_depois"] = tr / 2, prox / 2
    partes = [c["_arquivo"] if c.get("_arquivo") else cena(p, i, c, logo=False) for i, c in enumerate(cenas)]
    ins, f, ult, efeitos = [], [], "[0:v]", []
    for i, x in enumerate(partes):
        ins += ["-i", str(p / x)]
    for i, c in enumerate(cenas[1:], 1):
        tr = c.get("transicao", {"tipo": "fade", "dur": 0.001})
        off = c["inicio"] - tr["dur"] / 2
        f.append(f"{ult}[{i}:v]xfade=transition={tr['tipo']}:duration={tr['dur']}:offset={off:.3f}[x{i}]")
        ult = f"[x{i}]"
        a, b = c["inicio"] - tr["dur"] / 2 - 0.05, c["inicio"] + tr["dur"] / 2 + 0.05
        if tr.get("borrar"):
            efeitos.append(f"avgblur=sizeX=70:sizeY=1:enable='between(t,{a:.2f},{b:.2f})'")
        if tr.get("glitch"):
            a, b = c["inicio"] - 0.2, c["inicio"] + 0.35
            efeitos.append(f"rgbashift=rh=28:bh=-28:gv=10:enable='between(t,{a:.2f},{b:.2f})'")
            efeitos.append(f"noise=alls=45:allf=t:enable='between(t,{a:.2f},{b:.2f})'")
    # tremor de câmera: amplia 6% e desloca o recorte com oscilação que decai
    jx = "+".join(f"{A}*exp(-(t-{t0})*5)*sin(t*73)*between(t,{t0},{t0 + d})" for t0, d, A in ex.get("tremor", [])) or "0"
    jy = "+".join(f"{A}*0.7*exp(-(t-{t0})*5)*sin(t*59+1)*between(t,{t0},{t0 + d})" for t0, d, A in ex.get("tremor", [])) or "0"
    efeitos.append(f"scale=1144:2034,crop={W}:{H}:x='32+({jx})':y='57+({jy})'")
    f.append(f"{ult}{','.join(efeitos)}[cam]")
    n = len(partes)
    ins += ["-i", str(p / "_logo.png")]
    f.append(f"[cam][{n}:v]overlay=(W-w)/2:120:enable='lt(t,{inicio_fim})'[lg]")
    ult = "[lg]"
    if ex.get("mg"):
        ins += ["-framerate", str(FPS), "-i", str(p / ex["mg"] / "f%05d.png")]
        f.append(f"{ult}[{n + 1}:v]overlay=0:0:eof_action=pass[mg]")
        ult = "[mg]"
    legendas(p, total)
    f.append(f"{ult}ass={p / '_legendas.ass'}:fontsdir={FONTES},format=yuv420p[v]")
    # áudio: voz + sons extras posicionados no tempo
    k0 = len([x for x in ins if x == "-i"])
    ins += ["-i", str(p / "voz.mp3")]
    sons = ex.get("audio", [])
    mix = [f"[{k0}:a]aresample=44100,aformat=channel_layouts=stereo[a0]"]
    for j, (arq, t0, vol) in enumerate(sons, 1):
        ins += ["-i", str(p / arq)]
        mix.append(f"[{k0 + j}:a]aresample=44100,aformat=channel_layouts=stereo,volume={vol},adelay={int(t0 * 1000)}:all=1[a{j}]")
    mix.append("".join(f"[a{j}]" for j in range(len(sons) + 1)) + f"amix=inputs={len(sons) + 1}:normalize=0:duration=longest,apad,atrim=0:{total:.2f},alimiter=limit=0.95[a]")
    run(*ins, "-filter_complex", ";".join(f + mix), "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "20",
        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-t", f"{total:.2f}", "-movflags", "+faststart", str(p / "reel.mp4"))
    print(p / "reel.mp4")


def main(pasta: str):
    p = Path(pasta).resolve()
    cenas = json.loads((p / "cenas.json").read_text())
    if (p / "extras.json").exists():
        preparar_logo(p)
        (p / "_brasas.mp4").unlink(missing_ok=True)
        return avancado(p, cenas, json.loads((p / "extras.json").read_text()))
    preparar_logo(p)
    (p / "_brasas.mp4").unlink(missing_ok=True)
    for c in cenas:
        c["_total"] = cenas[-1]["fim"] + 1
    partes = [cena(p, i, c) for i, c in enumerate(cenas)]
    inicio_fim = cenas[-1]["fim"]
    n = int(FIM * FPS)
    run("-loop", "1", "-t", str(FIM), "-i", str(p / "_fim.png"), "-vf",
        f"scale={int(W*1.1)}:-2,zoompan=z='1.0+0.04*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps={FPS},format=yuv420p",
        "-r", str(FPS), "-c:v", "libx264", "-crf", "18", "-t", str(FIM), str(p / "_fim.mp4"))
    partes.append("_fim.mp4")
    (p / "_lista.txt").write_text("".join(f"file {x}\n" for x in partes))
    total = inicio_fim + FIM
    legendas(p, total)
    run("-f", "concat", "-i", str(p / "_lista.txt"), "-i", str(p / "voz.mp3"),
        "-vf", f"ass={p / '_legendas.ass'}:fontsdir={FONTES}", "-c:v", "libx264", "-crf", "20",
        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-af", "apad", "-t", f"{total:.2f}",
        "-movflags", "+faststart", str(p / "reel.mp4"))
    print(p / "reel.mp4")


if __name__ == "__main__":
    main(sys.argv[1])
