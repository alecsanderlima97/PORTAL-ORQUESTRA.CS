# Software: tablet com o fio ligando pedido, estoque e entrega
from base import *
random.seed(4);caixa('mesa',(40,26,.6),(0,4,-.3),madeira(),.05);T=R+'/t/'
an=math.radians(5);ca,sa=math.cos(an),math.sin(an)
def tb(x,y,z):return(x*ca-y*sa,x*sa+y*ca,z)
def arred(w,h,r,n=14):
    p=[]
    for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):p+=[(cx+r*math.cos(math.radians(a0+90*i/n)),cy+r*math.sin(math.radians(a0+90*i/n))) for i in range(n+1)]
    return p
def placa(n,w,h,r,z0,z1,M,ch,uv=False):
    p=arred(w,h,r);k=len(p);v=[(x,y,z0) for x,y in p]+[(x,y,z1) for x,y in p];f=[tuple(range(k))[::-1],tuple(range(k,2*k))]+[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)]
    o=ob(n,v,f,M,[(x/w+.5,y/h+.5) for x,y in p]*2 if uv else None,False);o.rotation_euler[2]=an
    if ch:b=o.modifiers.new('b','BEVEL');b.width=ch;b.segments=4;b.limit_method='ANGLE';b.angle_limit=1
    o.data.polygons.foreach_set('use_smooth',[len(q.vertices)==4 for q in o.data.polygons]);return o
w,h=3.34,2.36;placa('corpo',w,h,.17,.02,.11,mat('al','#39424f',.3,1),.02);placa('vid',w-.05,h-.05,.15,.105,.116,mat('vi','#020307',.06,Coat_Weight=1,Coat_Roughness=.02),.004)
te=foto('te',T+'tela.png',.08,emi=1.35);te.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=1;te.node_tree.nodes['Principled BSDF'].inputs['Coat Roughness'].default_value=.02;placa('tela',w-.24,(w-.24)*1400/2080,.07,.1165,.1175,te,0,True)
yb=lambda x:math.tan(an)*x
P=[(-9,0,.03),(-6,0,.03),(-4,0,.03),(-3,-.02,.04),(-2.3,-.1,.05),(-1.95,-.15,.12),tb(-w/2-.03,0,.16),tb(-w/2+.1,0,.135),tb(-w/2+.14,0,.128)];fio('f1',P,.013)
P=[tb(w/2-.14,0,.128),tb(w/2-.1,0,.135),tb(w/2+.03,0,.16),(1.95,.15,.12),(2.3,.1,.05),(3,.02,.04),(4,0,.03),(6,0,.03),(9,0,.03)];fio('f2',P,.013)
# pilha arrumada, recados colados em ordem, caneca, lápis
for i in range(9):caixa('pp',(2.1,2.97,.012),(-3.05+random.uniform(-.012,.012),2.35+random.uniform(-.012,.012),.01+i*.016),mat('pp','#e8e1d0',.85),.003,(0,0,.06))
folha('f1',2.1,2.97,(-3.05,2.35,.155),.06,foto('ca',T+'caderno.png'),.0,2,.05)
caneca((2.75,1.95,0));lapis((.55,-1.72,.075),.04)
# anel de cristal, a marca, de pé ao fundo
G=mat('cr','#8fc6f5',.03,Transmission_Weight=1,IOR=1.46);G.node_tree.nodes['Principled BSDF'].inputs['Thin Film Thickness'].default_value=320
def arco(a0,a1,r0=.5,r1=.76,e=.22,n=None):
    n=n or max(2,int((a1-a0)/9));v=[];f=[]
    for i in range(n+1):
        a=math.radians(a0+(a1-a0)*i/n);c,s=math.cos(a),math.sin(a)
        for r,y in((r0,0),((r0+r1)/2,-e/2),(r1,0),((r0+r1)/2,e/2)):v.append((r*c,y,r*s))
    for i in range(n):
        for j in range(4):f.append((i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j))
    f+=[(0,1,2,3)[::-1],tuple(n*4+j for j in range(4))];o=ob('arco',v,f,G,liso=False);o.location=(-.05,2.12,.13);o.rotation_euler=(math.pi/2,0,.3);b=o.modifiers.new('b','BEVEL');b.width=.012;b.segments=2
arco(36,174);arco(177,183);arco(186,193);arco(196,388)
area((-5.5,3.5,4.2),(-1.2,0,0),1.1,'#ffb872',520,'DISK');area((6,2.6,3.6),(1.4,.4,0),2.4,'#4d9dff',210);area((0,-5,7),(0,0,0),5,'#a9c6ee',46);area((.8,3.9,1.6),(-.05,2.12,.1),1,'#7cc0ff',90);mundo('interior.exr',.1,1.2);fundo()
camera((0,-6.1,5.6),(0,0,.05),46,(0,-.15,.05),.34);rende('c3',.35)
