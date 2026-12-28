# Consultoria: papéis soltos e o fio que se desembaraça
from base import *
random.seed(4);caixa('mesa',(40,26,.6),(0,4,-.3),madeira(),.05)
T=R+'/t/';F=foto('fo',T+'folha.png');folha('f1',2.1,2.97,(-2.35,.55,.02),.24,F,.05,1,.5);folha('f2',2.1,2.97,(1.55,1.25,.01),-.2,foto('ca',T+'caderno.png'),.03,2,.15)
folha('cp',.8,1.95,(-.35,-.55,.05),-.42,foto('cu',T+'cupom.png',.55),.03,3,0,cil_=.34)
folha('p1',.76,.76,(-1.8,-1.62,.03),.1,foto('p1',T+'post1.png'),.0,4,.24);folha('p2',.76,.76,(.55,-1.2,.03),.2,foto('p2',T+'post2.png'),.0,5,.2);folha('p3',.76,.76,(2.55,-.72,.02),-.12,foto('p3',T+'post3.png'),.0,6,.24)
# papel amassado
def bola(p,r,s):
    import bmesh
    b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=6,radius=r);g=random.Random(s);N=[(Vector((g.gauss(0,1),g.gauss(0,1),g.gauss(0,1))).normalized(),g.uniform(1.5,4.5),g.random()*2) for _ in range(9)]
    for v in b.verts:
        d=v.co.normalized();q=d+Vector(noise.noise_vector(d*1.7+Vector((s,0,0))))*.3;k=sum((abs((q.dot(n)*f+h)%2-1)-.5)/f*.42 for n,f,h in N);v.co=d*r*(1+k)
    m=bpy.data.meshes.new('b');b.to_mesh(m);o=bpy.data.objects.new('b',m);col.objects.link(o);m.materials.append(mat('am','#e9e2d2',.85));o.location=p;return o
bola((-1.05,2.35,.36),.4,3);bola((3.9,2.9,.34),.38,8)
caneca((3.2,1.6,0));lapis((1.7,-1.72,.075),.5)
# fio: do nó ao caminho reto
P=[];random.seed(11);c=Vector((-2.35,-.25,.2))
for i in range(46):
    t=i/45;a=i*1.93+random.uniform(-.5,.5);k=(.82-.35*t)*random.uniform(.45,1.05);P.append((c.x+math.cos(a)*k*1.12+t*.35,c.y+math.sin(a)*k*.8,.13+abs(math.sin(i*1.3))*.2+random.uniform(0,.05)))
P+=[(-1.35,.32,.16),(-.95,.12,.18),(-.55,-.2,.42),(-.15,-.32,.42),(.35,-.12,.12),(.95,.1,.09),(1.6,.12,.12),(2.3,.03,.09),(3,0,.05),(4,0,.04),(6,0,.04),(9,0,.04)]
fio('fio',P,.013,.8,6)
area((-5.5,3.5,4.2),(-1.2,0,0),1.1,'#ffb872',520,'DISK');area((6,2.6,3.6),(1.4,.4,0),2.4,'#4d9dff',210);area((0,-5,7),(0,0,0),5,'#a9c6ee',46);mundo('interior.exr',.1,1.2)
fundo()
camera((0,-6.1,5.6),(0,0,.05),46,(0,-.15,.05),.34);rende('c1',.35)
