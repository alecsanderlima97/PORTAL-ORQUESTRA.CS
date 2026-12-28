# Papéis e recados das cenas (precisa de Caveat.ttf nesta pasta)
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np,random,os
os.makedirs('t',exist_ok=True)
F='Caveat.ttf'
def f(s,w=500):
    x=ImageFont.truetype(F,s)
    try:x.set_variation_by_axes([w])
    except Exception:pass
    return x
def papel(w,h,c,seed=0,fib=5):
    r=np.random.default_rng(seed);a=np.ones((h,w,3))*np.array(c)
    n=Image.fromarray((r.random((h//3+1,w//3+1))*255).astype('uint8')).resize((w,h),3).filter(ImageFilter.GaussianBlur(1.2))
    g=Image.fromarray((r.random((h//90+2,w//90+2))*255).astype('uint8')).resize((w,h),3)
    a+=((np.asarray(n,float)-128)/128*fib)[...,None]+((np.asarray(g,float)-128)/128*fib*1.3)[...,None]
    return Image.fromarray(a.clip(0,255).astype('uint8'))
def manus(im,linhas,x,y,s,cor=(28,38,66),pas=1.05,rot=0):
    lay=Image.new('RGBA',im.size,(0,0,0,0));d=ImageDraw.Draw(lay);random.seed(len(linhas)+x)
    for i,t in enumerate(linhas):
        d.text((x+random.randint(-6,6),y+int(i*s*pas)+random.randint(-4,4)),t,font=f(s,random.choice([480,560])),fill=cor+(235,))
    lay=lay.rotate(rot,3);im.paste(lay,(0,0),lay)
A=papel(1500,2100,(238,231,214),1);d=ImageDraw.Draw(A)
manus(A,['o que trava?','','pedido chega no papel','estoque só no fim do dia','cliente liga perguntando','','- quem confere?','- onde fica anotado?'],150,170,150)
A.save('t/folha.png')
B=papel(1500,2100,(244,241,232),2);d=ImageDraw.Draw(B)
for y in range(230,2060,92):d.line((0,y,1500,y),fill=(170,190,212),width=3)
d.line((190,0,190,2100),fill=(214,150,150),width=3)
manus(B,['seg  conferir estoque','ter  agendar entrega','qua  fechar pedido','qui  separar notas','sex  conferir tudo','        de novo'],240,235,138,pas=1.335);B.save('t/caderno.png')
C=papel(900,900,(247,213,92),3,3);manus(C,['pedido','novo!'],130,170,260,(40,40,58),.95,3);C.save('t/post1.png')
C=papel(900,900,(150,205,232),4,3);manus(C,['conferir','estoque'],90,180,240,(26,34,60),.95,-3);C.save('t/post2.png')
C=papel(900,900,(246,176,120),5,3);manus(C,['agendar','entrega'],90,190,240,(44,34,44),.95,2);C.save('t/post3.png')
D=papel(700,1700,(243,242,238),6,2);d=ImageDraw.Draw(D);random.seed(9)
for i in range(30):
    y=120+i*50
    if i in(3,4,20,21,27):continue
    for x0,x1 in((60,60+random.randint(160,380)),(540,640)):
        x=x0
        while x<x1:
            w=random.randint(9,20);d.rectangle((x,y+random.randint(0,3),x+w,y+random.randint(17,25)),fill=(92,92,100));x+=w+random.randint(5,13)
for i in range(60):
    d.rectangle((90+i*9,1590,90+i*9+random.randint(2,6),1670),fill=(60,60,66))
D.save('t/cupom.png')
