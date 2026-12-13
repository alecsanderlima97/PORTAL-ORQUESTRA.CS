# Trilha do dragão, toda gerada por código (numpy): épico cômico -> arrumação mágica -> calma -> mistério.
import numpy as np, wave
SR=44100; D=52.2; N=int(SR*D); out=np.zeros(N); rng=np.random.default_rng(5)
nf=lambda m:440*2**((m-69)/12)
def add(t0,x,g=1):
    s=int(t0*SR); e=min(N,s+len(x)); out[s:e]+=g*x[:e-s]
def tom(m,d,tipo='pad',g=.1):
    n=int(d*SR); t=np.arange(n)/SR; f=nf(m)
    if tipo=='pad': w=np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2*f*t)+.2*np.sin(2*np.pi*3*f*t); e=np.minimum(1,t/.6)*np.minimum(1,(d-t)/.6)
    elif tipo=='metal': ph=np.cumsum(f*(1+.004*np.sin(2*np.pi*5*t)))/SR; w=np.tanh(2.5*np.sin(2*np.pi*ph)+.8*np.sin(4*np.pi*ph)); e=np.minimum(1,t/.04)*np.exp(-t*1.2)
    elif tipo=='pluck': w=np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*4*f*t)*np.exp(-t*20); e=np.exp(-t*7)*np.minimum(1,t/.003)
    elif tipo=='marimba': w=np.sin(2*np.pi*f*t)+.25*np.sin(2*np.pi*3.9*f*t)*np.exp(-t*25); e=np.exp(-t*5)*np.minimum(1,t/.002)
    return w*e*g
def timpano(g=.9):
    n=int(SR*1.6); t=np.arange(n)/SR; f=55*(1+.3*np.exp(-t*12))
    return (np.sin(2*np.pi*np.cumsum(f)/SR)+.3*rng.normal(0,1,n)*np.exp(-t*30))*np.exp(-t*2.5)*g
# 1) épico cômico (Ré menor)
add(0,tom(38,22.6,'pad',.09)); add(0,tom(45,22.6,'pad',.05))
for t0 in [0.1,5.8,10.2,11.2,17.8]: add(t0,timpano())
bpm=100; b=60/bpm; k=0
while 5.8+k*b<22.4:
    t0=5.8+k*b; m=[38,38,41,38,36,38,43,41][k%8]; add(t0,tom(m,b*.9,'metal',.09)); k+=1
# 2) arrumação mágica (Ré maior, arpejo subindo)
arp=[62,66,69,74,78,81,86]; k=0
while 22.7+k*.125<27.5:
    add(22.7+k*.125,tom(arp[k%7]+(12 if k>20 else 0),.6,'pluck',.07)); k+=1
add(22.6,tom(50,5,'pad',.06)); add(22.6,tom(57,5,'pad',.05)); add(22.6,tom(62,5,'pad',.04))
# 3) pausa para a lagartixa (27.6-30.6) quase silêncio
# 4) calma: luzes acesas (Dó maior, marimba)
prog=[[48,55,64],[45,52,60],[41,48,57],[43,50,59]]
for i in range(4): 
    for m in prog[i]: add(30.6+i*3.7,tom(m,4.2,'pad',.045))
pat=[72,76,79,76,74,77,81,77]; k=0
while 31.0+k*.3<45.3:
    add(31.0+k*.3,tom(pat[k%8]-(0 if (k//8)%2==0 else 3),.8,'marimba',.05)); k+=1
# 5) mistério no arquivo morto
n=int(SR*6.2); t=np.arange(n)/SR
trem=(np.sin(2*np.pi*nf(38)*t)+np.sin(2*np.pi*nf(44)*t)*.6)*(.6+.4*np.sin(2*np.pi*9*t))*np.minimum(1,t/1.0)
add(45.5,trem*.06)
for i,m in enumerate([86,85,86,82]): add(46.4+i*1.1,tom(m,1.2,'marimba',.04))
# reverb simples
rv=np.zeros(N)
for d,g in [(.029,.45),(.043,.38),(.067,.3),(.101,.22),(.157,.15),(.233,.1)]:
    n=int(d*SR); rv[n:]+=g*out[:-n]
out=out+.5*rv
cut=int(51.6*SR); out[cut:]*=np.linspace(1,0,N-cut)**4
out/=np.abs(out).max()*1.1
st=np.stack([out,np.roll(out,int(SR*.012))],1)
with wave.open('R/trilha.wav','wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype('<i2').tobytes())
print('ok')
