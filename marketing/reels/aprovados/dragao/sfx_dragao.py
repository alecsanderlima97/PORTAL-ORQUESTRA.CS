# Efeitos do dragão, gerados por código (numpy). Sem amostras de terceiros.
import numpy as np, wave
SR=44100; rng=np.random.default_rng(11)
def salva(n,x):
    x=x/np.abs(x).max()*.9; st=np.stack([x,x],1)
    with wave.open('R/sfx/'+n,'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype('<i2').tobytes())
def lp(x,a): 
    y=np.zeros_like(x); s=0.
    for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
    return y
def env(n,at,de): t=np.arange(n)/SR; return np.minimum(1,t/at)*np.exp(-t/de)
# rugido: ruído grave modulado + rosnado com vibrato
n=int(SR*1.9); t=np.arange(n)/SR
f0=70+25*np.sin(2*np.pi*.7*t)+30*np.exp(-t*2)
saw=2*((np.cumsum(f0)/SR)%1)-1
grow=saw*(.6+.4*np.sin(2*np.pi*28*t))
noi=lp(rng.normal(0,1,n),.08)
x=(grow*.7+noi*1.4)*np.minimum(1,t/.12)*np.exp(-np.maximum(0,t-.9)*2.2)
salva('rugido.wav',np.tanh(x*2.2))
# fogo: sopro de ruído com estalos
n=int(SR*1.6); t=np.arange(n)/SR
x=lp(rng.normal(0,1,n),.2)*np.minimum(1,t/.05)*np.exp(-t*1.4)
cr=np.zeros(n); 
for k in rng.integers(0,n-500,60): cr[k:k+300]+=rng.normal(0,1,300)*np.exp(-np.arange(300)/40)
salva('fogo.wav',x+cr*.5)
# papel voando: farfalhar
n=int(SR*1.2); t=np.arange(n)/SR
x=rng.normal(0,1,n)*(.5+.5*np.abs(np.sin(2*np.pi*9*t+rng.random()*3)))*np.minimum(1,t/.05)*np.exp(-t*2.2)
salva('papel.wav',x-lp(x,.05))
# guincho da lagartixa
n=int(SR*.45); t=np.arange(n)/SR
f=1800+900*np.sin(np.pi*t/.45)+300*np.sin(2*np.pi*22*t)
salva('guincho.wav',np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,.01,.12))
# rachadura do ovo
n=int(SR*.6); x=np.zeros(n)
for k,a in [(0,1),(int(.07*SR),.7),(int(.16*SR),.5),(int(.22*SR),.9)]:
    m=1200; x[k:k+m]+=a*rng.normal(0,1,m)*np.exp(-np.arange(m)/120)
salva('crack.wav',x-lp(x,.1))
# luz acendendo: clique + zumbido de lâmpada
n=int(SR*1.2); t=np.arange(n)/SR
x=np.zeros(n); x[:800]=rng.normal(0,1,800)*np.exp(-np.arange(800)/90)
x+=.15*(np.sin(2*np.pi*120*t)+.5*np.sin(2*np.pi*240*t))*np.minimum(1,t/.1)*np.exp(-t*1.5)
salva('luz.wav',x)
print('ok')
