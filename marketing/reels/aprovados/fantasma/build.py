import json,subprocess,numpy as np,wave
V='voz'; dur=lambda k: float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"{V}/{k}.wav"],capture_output=True,text=True,stdin=subprocess.DEVNULL).stdout)
seq=[("n1",0.5),("n2",0.4),("n3",0.35),("n4",0.45),("n5",0.6),("n6",0.7),("p1",0.25),("n7",0.6),("n8",0.45),("c1",0.9)]
off={};t=0
for k,g in seq: t+=g; off[k]=round(t,2); t+=dur(k)
END=round(t+0.7,2)
pal=[];W={}
for k,o in off.items():
    subprocess.run(["python3","../vosk/palavras_vosk.py",f"{V}/{k}.wav",f"{V}/{k}.txt",f"{V}/{k}.json","../vosk/vosk-model-small-pt-0.3"],check=True,stdin=subprocess.DEVNULL)
    ws=[[w,round(a+o,3),round(b+o,3)] for w,a,b in json.load(open(f"{V}/{k}.json"))]; W[k]=ws; pal+=ws
json.dump(pal,open("R/palavras.json","w"),ensure_ascii=False)
ins=[];fl=[]
for i,(k,o) in enumerate(off.items()):
    ins+=["-i",f"{V}/{k}.wav"]; fl.append(f"[{i}:a]aresample=44100,adelay={int(o*1000)}:all=1[a{i}]")
fl.append("".join(f"[a{i}]" for i in range(len(off)))+f"amix=inputs={len(off)}:normalize=0,loudnorm=I=-16:TP=-1.5[a]")
subprocess.run(["ffmpeg","-y","-v","error",*ins,"-filter_complex",";".join(fl),"-map","[a]","-ar","44100","-b:a","192k","R/voz.mp3"],check=True,stdin=subprocess.DEVNULL)
def wt(k,word):
    for w,a,b in W[k]:
        if word.lower() in w.lower(): return a
    return off[k]
cut=lambda k: round(off[k]-0.2,2)
S=0.0
cen=[
 dict(img="1-fantasma.png",inicio=0,fim=cut("n2"),zoom=[1.25,1.05],pan=[0.5,0.45,0.5,0.5]),
 dict(img="2.png",inicio=cut("n2"),fim=cut("n3"),zoom=[1.0,1.15],pan=[0.3,0.5,0.6,0.5],transicao=dict(tipo="slideleft",dur=0.35,borrar=True)),
 dict(img="3.png",inicio=cut("n3"),fim=cut("n4"),zoom=[1.0,1.2],pan=[0.5,0.5,0.45,0.55],transicao=dict(tipo="hblur",dur=0.35)),
 dict(img="4.png",inicio=cut("n4"),fim=cut("n5"),zoom=[1.15,1.0],pan=[0.5,0.4,0.5,0.5],transicao=dict(tipo="fade",dur=0.5)),
 dict(img="5.png",inicio=cut("n5"),fim=cut("n6"),zoom=[1.0,1.3],pan=[0.5,0.7,0.5,0.3]),
 dict(img="6.png",inicio=cut("n6"),fim=wt("n6","dono")-0.05,zoom=[1.0,1.08],pan=[0.5,0.5,0.5,0.45],transicao=dict(tipo="fadewhite",dur=0.3)),
 dict(img="6.png",inicio=wt("n6","dono")-0.05,fim=cut("n7"),zoom=[1.35,1.5],pan=[0.48,0.33,0.48,0.36],transicao=dict(tipo="fade",dur=0.001)),
 dict(img="4.png",inicio=cut("n7"),fim=cut("n8"),zoom=[1.0,1.15],pan=[0.5,0.5,0.5,0.45],transicao=dict(tipo="fade",dur=0.5)),
 dict(img="1-fantasma.png",inicio=cut("n8"),fim=cut("c1"),zoom=[1.05,1.2],pan=[0.5,0.5,0.5,0.4],transicao=dict(tipo="slideup",dur=0.35,borrar=True)),
 dict(img="7.png",inicio=cut("c1"),fim=END,zoom=[1.0,1.15],pan=[0.5,0.45,0.5,0.4],transicao=dict(tipo="pixelize",dur=0.5)),
]
for c in cen: c["saturacao"]=0.0; c["inicio"]=round(c["inicio"],2); c["fim"]=round(c["fim"],2)
json.dump(cen,open("R/cenas.json","w"),indent=1)
st=round(wt("n7","certo")+0.35,2)
el=[
 {"tipo":"icone","icone":"search","t":off["n2"]+0.2,"ate":cut("n3"),"x":540,"y":700,"efeito":"balancar","efeito_t":off["n2"]+0.4},
 {"tipo":"icone","icone":"footprints","t":off["n5"],"ate":cut("n6"),"x":540,"y":700,"tam":0.8,"efeito":"pulsar"},
 {"tipo":"texto","texto":"CASO RESOLVIDO","t":st,"ate":cut("n8"),"x":540,"y":640,"tam":92,"cor":"#ff5a4f","efeito":"carimbo","rot":-8},
 {"tipo":"icone","icone":"package-check","t":wt("n8","estoque"),"ate":cut("c1"),"x":270,"y":640,"cor":"#8cccf2","efeito":"pulsar","tam":0.7},
 {"tipo":"icone","icone":"clock","t":wt("n8","venda"),"ate":cut("c1"),"x":540,"y":640,"cor":"#8cccf2","efeito":"pulsar","tam":0.7},
 {"tipo":"icone","icone":"message-circle","t":wt("n8","comenta"),"ate":cut("c1"),"x":810,"y":640,"cor":"#8cccf2","efeito":"pulsar","tam":0.7},
]
json.dump({"dur":END+2.6,"elementos":el},open("R/animacoes.json","w"),ensure_ascii=False)
dono=round(wt("n6","dono"),2)
au=[["trilha.wav",0,0.5],["sfx/whoosh.wav",cut("n2"),0.35],["sfx/whoosh.wav",cut("n3"),0.35],["sfx/tique.wav",off["n4"]+2.2,0.3],["sfx/rangido.wav",off["n5"],0.5],
    ["sfx/whoosh.wav",cut("n6"),0.45],["sfx/impacto.wav",dono,0.8],["sfx/scratch.wav",dono+0.05,0.5],["sfx/carimbo.wav",st,0.8],
    ["sfx/pop.wav",el[3]["t"],0.35],["sfx/pop.wav",el[4]["t"],0.35],["sfx/pop.wav",el[5]["t"],0.35],["sfx/glitch.wav",cut("c1"),0.4],["sfx/badum.wav",END-0.6,0.8]]
json.dump({"mg":"mg","fim":2.6,"fim_transicao":"fadeblack","tremor":[[dono,0.5,16],[st,0.4,12]],"audio":au},open("R/extras.json","w"))
# trilha: chuva + baixo noir + trovão
SR=44100;N=int((END+2.6)*SR);rng=np.random.default_rng(5);x=np.zeros(N)
r=rng.standard_normal(N); 
from numpy.fft import rfft,irfft
f=np.fft.rfftfreq(N,1/SR); R_=rfft(r); R_*=((f>400)&(f<7000))*1.0; rain=irfft(R_,N); rain/=np.abs(rain).max()
drops=np.zeros(N); idx=rng.integers(0,N,int(N/SR*60)); drops[idx]=rng.uniform(.2,.6,len(idx)); drops=np.convolve(drops,np.exp(-np.arange(300)/40),'same')
x+=rain*0.18+drops*0.12
tt=lambda d: np.arange(int(d*SR))/SR
def put(s,t,v):
    i=int(t*SR); n=min(len(s),N-i)
    if n>0: x[i:i+n]+=s[:n]*v
notas=[55,55,51.9,49,55,58.3,51.9,46.2]
beat=1.2; k=0; t0=0.3
while t0<END-1:
    if not (dono-0.2<t0<dono+1.5):
        d=tt(1.1); fr=notas[k%len(notas)]; s=(np.sin(2*np.pi*fr*d)+0.4*np.sin(2*np.pi*2*fr*d))*np.exp(-d*3)
        put(s,t0,0.5)
    t0+=beat; k+=1
def trovao(t,v):
    d=tt(2.5); n=rng.standard_normal(len(d)); F=rfft(n); ff=np.fft.rfftfreq(len(d),1/SR); F*=(ff<180); s=irfft(F,len(d)); s/=np.abs(s).max()
    put(s*np.minimum(1,d*20)*np.exp(-d*1.6),t,v)
trovao(0.1,0.8); trovao(dono-0.1,0.6)
fade=np.ones(N); fade[-int(1.5*SR):]=np.linspace(1,0,int(1.5*SR)); x*=fade
x=x/np.abs(x).max()*0.8
with wave.open("R/trilha.wav","w") as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype(np.int16).tobytes())
print(off,"END",END,"dono",dono,"carimbo",st)
