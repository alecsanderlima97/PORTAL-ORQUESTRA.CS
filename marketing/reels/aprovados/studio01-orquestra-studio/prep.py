"""STUDIO-01: tempos das falas, palavras.json (legenda) e voz.mp3."""
import json, re, unicodedata, difflib, subprocess
F = [l.rstrip("\n").split("\t") for l in open("falas.txt") if l.strip()]
GAP = {"n1": 1.6, **{f"n{i}": .75 for i in range(2, 10)}}
dur = lambda k: json.load(open(f"voz/w_{k}.json"))["duration"]
off = {}; t = 0
for k, _ in F:
    t += GAP[k]; off[k] = round(t, 3); t += dur(k)
END = round(t + 1.3, 2)
norm = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
pal = []
for k, txt in F:
    ws = json.load(open(f"voz/w_{k}.json"))["words"]; o = off[k]
    tx = txt.split(); a = [norm(x) for x in tx]; b = [norm(w["word"]) for w in ws]
    res = [None] * len(tx)
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag == "equal":
            for q in range(i2 - i1): res[i1 + q] = [tx[i1 + q], ws[j1 + q]["start"], ws[j1 + q]["end"]]
        elif tag == "replace" and j2 > j1:
            t0, t1 = ws[j1]["start"], ws[j2 - 1]["end"]; n = i2 - i1
            for q in range(n): res[i1 + q] = [tx[i1 + q], t0 + (t1 - t0) * q / n, t0 + (t1 - t0) * (q + 1) / n]
    for i in range(len(res)):
        if res[i] is None:
            p = res[i - 1][2] if i else 0
            nx = next((r[1] for r in res[i + 1:] if r), dur(k))
            res[i] = [tx[i], p, max(p + .05, (p + nx) / 2)]
    pal += [[w, round(s + o, 3), round(e + o, 3)] for w, s, e in res]
for i in range(len(pal) - 1): pal[i][2] = min(pal[i][2], pal[i + 1][1])
json.dump(pal, open("R/palavras.json", "w"), ensure_ascii=False)
ins, fl = [], []
for i, (k, _) in enumerate(F):
    ins += ["-i", f"voz/t_{k}.wav"]; fl.append(f"[{i}:a]aresample=44100,adelay={int(off[k]*1000)}:all=1[a{i}]")
fl.append("".join(f"[a{i}]" for i in range(len(F))) + f"amix=inputs={len(F)}:normalize=0,loudnorm=I=-15:TP=-1.5[a]")
subprocess.run(["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", ";".join(fl), "-map", "[a]", "-ar", "44100", "-b:a", "192k", "R/voz.mp3"], check=True, stdin=subprocess.DEVNULL)
ends = {k: round(off[k] + dur(k), 3) for k, _ in F}
json.dump({"off": off, "end": ends, "END": END}, open("tempos.json", "w"))
print(off, END)
