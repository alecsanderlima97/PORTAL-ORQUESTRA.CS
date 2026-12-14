import json,re,unicodedata,difflib,subprocess,numpy as np,wave
F=[l.rstrip("\n").split("\t") for l in open("falas.txt") if l.strip()]
norm=lambda s:re.sub(r"[^a-z0-9]","",unicodedata.normalize("NFD",s.lower()).encode("ascii","ignore").decode())
ws=json.load(open("w_full.json"))["words"]
A=[];own=[]
for i,(k,t) in enumerate(F):
    for w in t.split(): A.append(norm(w)); own.append(i)
B=[norm(w["word"]) for w in ws]
first={};last={}
for tag,i1,i2,j1,j2 in difflib.SequenceMatcher(None,A,B,autojunk=False).get_opcodes():
    if tag=="equal":
        for q in range(i2-i1):
            l=own[i1+q];w=ws[j1+q];first.setdefault(l,w["start"]);last[l]=w["end"]
w=wave.open("full.wav");sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)
env=np.convolve(np.abs(x),np.ones(int(sr*.03))/int(sr*.03),"same")
cuts=[0]
for i in range(len(F)-1):
    a=int(last[i]*sr);b=int(first[i+1]*sr)
    if b<=a: a,b=int((last[i]-.15)*sr),int((first[i+1]+.15)*sr)
    cuts.append((a+np.argmin(env[a:b]))/sr)
cuts.append(len(x)/sr)
for i,(k,_) in enumerate(F):
    subprocess.run(["ffmpeg","-y","-v","error","-i","full.wav","-ss",str(cuts[i]),"-to",str(cuts[i+1]),"-af","silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.05",f"voz/t_{k}.wav"],check=True,stdin=subprocess.DEVNULL)
print([round(c,2) for c in cuts])
