# Infraestrutura: painel de rede com o fio passando pelos cabos
from base import *
random.seed(7);PR=mat('pr','#0b0d11',.42,.7);PL=mat('pl','#101216',.5);ME=mat('me','#3a414c',.32,1);NG=mat('ng','#020304',.8);OU=mat('ou','#d8a33c',.25,1)
def faixa(z,h=1.72):caixa('pn',(30,.5,h),(0,.25,z),PR,.03);
faixa(1.42);faixa(-1.42);caixa('vao',(30,.3,1.1),(0,.5,0),mat('vz','#07080b',.6,.4),.01)
for z in(2.32,-2.32,.545,-.545):caixa('fr',(30,.04,.03),(0,-.02,z),ME,.008)
caixa('ac',(30,.5,1.6),(0,.3,3.2),PL,.03);caixa('ab',(30,.5,1.6),(0,.3,-3.2),PL,.03)
CO=[mat('c%d'%i,c,.38,Coat_Weight=.25,Coat_Roughness=.3) for i,c in enumerate(['#0d2f57','#0d2f57','#123f73','#0a2444','#1d6fb0','#c9d3de'])];PC=mat('pc','#cfe2f2',.12,Transmission_Weight=.85,IOR=1.45)
LA=luzm('la','#37b6ff',9);LV=luzm('lv','#ffb45e',5);ET=mat('et','#dfe3e6',.6);passo=.72
for i in range(-17,18):
    x=i*passo;g=(i+18)%6==0
    for z in(1.36,-1.36):
        s=1 if z>0 else -1;caixa('po',(.56,.06,.56),(x,-.02,z),PL,.03);caixa('fu',(.47,.05,.44),(x,-.045,z),NG,.01)
        for k in range(8):caixa('ct',(.022,.03,.13),(x-.154+k*.044,-.065,z+s*.13),OU,0)
        caixa('ld',(.075,.03,.04),(x-.17,-.05,z+s*.4),LA if random.random()<.75 else LV,.006);caixa('l2',(.075,.03,.04),(x+.17,-.05,z+s*.4),LA if random.random()<.3 else PL,.006);q=foto('n',R+'/t/n%d.png'%((i+17)%24+1+(24 if s<0 else 0)),.6);ob('eq',[(x-.2,-.02,z+s*.62-.06),(x+.2,-.02,z+s*.62-.06),(x+.2,-.02,z+s*.62+.06),(x-.2,-.02,z+s*.62+.06)],[(0,1,2,3)],q,[(0,0),(1,0),(1,1),(0,1)],False)
    if g:continue
    M=random.choice(CO);jx=random.uniform(-.012,.012)
    for z in(1.36,-1.36):
        caixa('pg',(.42,.5,.3),(x,-.2,z),PC,.03);caixa('lg',(.16,.42,.03),(x,-.26,z+(.17 if z>0 else -.17)),PC,.01,(0.12 if z>0 else -.12,0,0));caixa('bt',(.34,.34,.3),(x,-.56,z),M,.07)
        cil('b2',.15,.4,(x,-.86,z),M,(math.pi/2,0,0),32,.118);[cil('an',.15-.004*k,.03,(x,-.76-.07*k,z),M,(math.pi/2,0,0),32,chanfro=.008) for k in range(4)]
    curva('cb',[(x,-.95,1.36),(x,-1.25,1.36),(x+jx,-1.62,1.28),(x+jx,-1.86,.86),(x+jx,-1.93,.3),(x-jx,-1.93,-.3),(x-jx,-1.86,-.86),(x-jx,-1.62,-1.28),(x,-1.25,-1.36),(x,-.95,-1.36)],.112,M,8,bev=8)
P=[(-16,-1.18,0),(-12,-1.18,0),(-8,-1.18,0)]+[(-6+i*1.5,-1.18,.05*math.sin(i*1.4)) for i in range(9)]+[(8,-1.18,0),(12,-1.18,0),(16,-1.18,0)];fio('fio',P,.03,1,20)
area((-6,-7,6),(0,0,.3),3,'#ffbd7d',560,'DISK');area((8,-6,3),(1,0,0),3.4,'#5ba6ff',420);area((0,-4,8),(0,0,0),6,'#b8d2f0',130);mundo('interior.exr',.18,2.2)
camera((-4.2,-8.3,0),(.25,-1.1,0),50,(-.3,-1.8,0),.36);rende('c2',.7)
