"""Protótipo: personagem 'falando' estilo anime (boca desenhada em código, sincronizada com a voz)."""
import json, math, random, subprocess, sys, wave
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

W, H, FPS = 1080, 1920, 30
p = Path(sys.argv[1])
cfg = json.loads((p / "fala.json").read_text())
img = Image.open(p / cfg["img"]).convert("RGB")
x0, y0, cw, ch = cfg["crop"]
base = img.crop((x0, y0, x0 + cw, y0 + ch))
mx, my, mw = cfg["boca"]  # centro e largura da boca no recorte

# volume da voz por quadro
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(p / "voz.mp3"), "-ac", "1", "-ar", "16000", str(p / "_voz.wav")], check=True)
with wave.open(str(p / "_voz.wav")) as w:
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)
spf = 16000 // FPS
n = len(a) // spf + 1
rms = np.array([np.sqrt(np.mean(a[i*spf:(i+1)*spf]**2)) if a[i*spf:(i+1)*spf].size else 0 for i in range(n)])
rms = rms / (np.percentile(rms, 95) + 1e-6)
# 3 posições, como no anime: fechada, meio aberta, aberta
nivel = np.where(rms < 0.18, 0, np.where(rms < 0.55, 1, 2))
for i in range(1, n - 1):  # evita tremedeira de 1 quadro
    if nivel[i - 1] == nivel[i + 1] != nivel[i]:
        nivel[i] = nivel[i - 1]
run = 0  # boca "batendo": em fala contínua, fecha a cada 5 quadros
for i in range(n):
    run = run + 1 if nivel[i] > 0 else 0
    if run and run % 5 == 0:
        nivel[i] = 0

S = 4  # desenha com sobra e reduz (borda suave)
def boca(fr, k):
    fr = fr.copy()
    if k == 0:  # boca fechada desenhada por nós (a original foi apagada da imagem)
        lay = Image.new("RGBA", (cw * S, ch * S), (0, 0, 0, 0))
        ImageDraw.Draw(lay).line([((mx - mw*0.36) * S, my * S), ((mx + mw*0.36) * S, my * S)], fill=(25, 10, 8, 255), width=int(2.4 * S))
        lay = lay.resize((cw, ch), Image.LANCZOS)
        fr.paste(lay, (0, 0), lay)
        return fr
    h = mw * (0.2 if k == 1 else 0.36)
    lay = Image.new("RGBA", (cw * S, ch * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    bx = [(mx - mw/2) * S, (my - h*0.25) * S, (mx + mw/2) * S, (my + h*0.75) * S]
    d.ellipse(bx, fill=(58, 22, 18, 255), outline=(20, 8, 6, 255), width=int(2.2 * S))
    if k == 2:  # língua
        d.ellipse([(mx - mw*0.28) * S, (my + h*0.35) * S, (mx + mw*0.28) * S, (my + h*0.85) * S], fill=(176, 72, 66, 255))
        d.ellipse(bx, outline=(20, 8, 6, 255), width=int(2.2 * S))
    lay = lay.resize((cw, ch), Image.LANCZOS)
    fr.paste(lay, (0, 0), lay)
    return fr

random.seed(3)
brasas = [[random.uniform(0, cw*0.45), random.uniform(ch*0.5, ch), random.uniform(0.3, 1.2), random.uniform(1.5, 4)] for _ in range(28)]
dur = len(a) / 16000
N = int(dur * FPS)
proc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                         "-i", str(p / "voz.mp3"), "-vf", f"ass={p/'_legendas.ass'}", "-c:v", "libx264", "-crf", "19", "-pix_fmt", "yuv420p",
                         "-c:a", "aac", "-shortest", str(p / "fala.mp4")], stdin=subprocess.PIPE)
for f in range(N):
    t = f / FPS
    fr = boca(base, nivel[f] if f < n else 0)
    # brilho do fogo oscilando + brasas subindo
    glow = Image.new("RGB", (cw, ch), (255, 140, 40))
    mask = Image.linear_gradient("L").rotate(90).resize((cw, ch)).point(lambda v: int(v * (0.10 + 0.05 * math.sin(t * 9) + 0.03 * math.sin(t * 23))))
    fr = Image.composite(glow, fr, mask)
    d = ImageDraw.Draw(fr)
    for b in brasas:
        y = (b[1] - t * 40 * b[2]) % ch
        x = b[0] + 6 * math.sin(t * 2 + b[3])
        d.ellipse([x, y, x + b[3], y + b[3]], fill=(255, 190, 90))
    # zoom lento + respiração
    z = 1.0 + 0.06 * t / dur + 0.004 * math.sin(t * 2.2)
    zw, zh = int(cw / z), int(ch / z)
    zx, zy = (cw - zw) // 2, int((ch - zh) * 0.35)
    fr = fr.crop((zx, zy, zx + zw, zy + zh)).resize((W, H), Image.LANCZOS)
    proc.stdin.write(fr.tobytes())
proc.stdin.close(); proc.wait()
print(p / "fala.mp4")
