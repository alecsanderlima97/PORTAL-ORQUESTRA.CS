"""Tempo de cada palavra com Vosk, alinhado ao texto conhecido (difflib).

Uso: python3 palavras_vosk.py voz.mp3 texto.txt palavras.json [pasta-do-modelo]
Modelo: vosk-model-small-pt-0.3 (https://alphacephei.com/vosk/models, Apache-2.0).
"""
import json, sys, subprocess, difflib, re, unicodedata
sys.path.insert(0, sys.path[0])
from vosk import Model, KaldiRecognizer, SetLogLevel
SetLogLevel(-1)
audio, texto_arq, saida = sys.argv[1:4]
modelo = sys.argv[4] if len(sys.argv) > 4 else sys.path[0] + "/vosk-model-small-pt-0.3"
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", audio, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout
rec = KaldiRecognizer(Model(modelo), 16000); rec.SetWords(True)
rw = []
for i in range(0, len(pcm), 8000):
    if rec.AcceptWaveform(pcm[i:i+8000]):
        rw += json.loads(rec.Result()).get("result", [])
rw += json.loads(rec.FinalResult()).get("result", [])
norm = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
texto = open(texto_arq).read().split()
a = [norm(w) for w in texto]; b = [norm(w["word"]) for w in rw]
res = [None] * len(texto)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if tag == "equal" or (tag == "replace" and i2 - i1 == j2 - j1):
        for k in range(i2 - i1):
            res[i1 + k] = [texto[i1 + k], rw[j1 + k]["start"], rw[j1 + k]["end"]]
    elif tag == "replace" and j2 > j1:  # blocos diferentes: espalha no intervalo reconhecido
        t0, t1 = rw[j1]["start"], rw[j2 - 1]["end"]; n = i2 - i1
        for k in range(n):
            res[i1 + k] = [texto[i1 + k], t0 + (t1 - t0) * k / n, t0 + (t1 - t0) * (k + 1) / n]
# palavras sem par: interpola entre vizinhas
for i, r in enumerate(res):
    if r is None:
        prev = next((res[j][2] for j in range(i - 1, -1, -1) if res[j]), 0.0)
        nxt = next((res[j][1] for j in range(i + 1, len(res)) if res[j]), prev + 0.4)
        res[i] = [texto[i], prev, max(prev + 0.15, min(nxt, prev + 0.4))]
json.dump([[w, round(s, 3), round(e, 3)] for w, s, e in res], open(saida, "w"), ensure_ascii=False)
print(f"{len(rw)} reconhecidas, {len(texto)} no texto")
