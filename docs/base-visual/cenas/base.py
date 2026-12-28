# Peças comuns das cenas: materiais, papel, madeira, fio de luz, luzes, câmera e render. Uso em ../../BASE_VISUAL_SITE.md
import bpy,math,random,sys,time,os
from mathutils import Vector,noise,Matrix
R=os.path.dirname(os.path.abspath(__file__));W=bpy.utils.resource_path('LOCAL')+'/datafiles/studiolights/world/'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;col=sc.collection
def lin(h):
    h=h.lstrip('#');return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in(0,2,4))+(1,)
def mat(n,cor='#808080',r=.5,m=0,**k):
    M=bpy.data.materials.new(n);M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(cor);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return M
def foto(n,arq,r=.8,trans=0,emi=0):
    M=mat(n,r=r);t=M.node_tree;b=t.nodes['Principled BSDF'];i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(arq);i.interpolation='Cubic'
    t.links.new(i.outputs[0],b.inputs['Base Color'])
    if emi:t.links.new(i.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=emi
    if not emi:
        ns=t.nodes.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=220;bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.12;bp.inputs['Distance'].default_value=.01;t.links.new(ns.outputs[0],bp.inputs['Height']);t.links.new(bp.outputs[0],b.inputs['Normal'])
    return M
def luzm(n,cor,f):
    M=bpy.data.materials.new(n);M.use_nodes=True;t=M.node_tree;t.nodes.clear();e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=lin(cor);e.inputs[1].default_value=f;o=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(e.outputs[0],o.inputs[0]);return M
def madeira(n='mad',a='#2b170d',b='#4b2b18',c='#6a4127',esc=1,rug=.36):
    M=mat(n);t=M.node_tree;L=t.links;p=t.nodes['Principled BSDF'];N=t.nodes.new
    co=N('ShaderNodeTexCoord');mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.1*esc,.62*esc,1);L.new(co.outputs['Object'],mp.inputs[0])
    w=N('ShaderNodeTexNoise');w.inputs['Scale'].default_value=1.4;w.inputs['Detail'].default_value=3;L.new(mp.outputs[0],w.inputs['Vector'])
    mx=N('ShaderNodeVectorMath');mx.operation='MULTIPLY_ADD';mx.inputs[1].default_value=(.0,1.1,0);L.new(w.outputs['Color'],mx.inputs[0]);L.new(mp.outputs[0],mx.inputs[2])
    v=N('ShaderNodeTexWave');v.bands_direction='Y';v.inputs['Scale'].default_value=1.15;v.inputs['Distortion'].default_value=7;v.inputs['Detail'].default_value=5;v.inputs['Detail Scale'].default_value=1.6;L.new(mx.outputs[0],v.inputs['Vector'])
    m2=N('ShaderNodeMapping');m2.inputs['Scale'].default_value=(1.6*esc,70*esc,1);L.new(co.outputs['Object'],m2.inputs[0]);f=N('ShaderNodeTexNoise');f.inputs['Scale'].default_value=1;f.inputs['Detail'].default_value=6;L.new(m2.outputs[0],f.inputs['Vector'])
    r=N('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].color=lin(a);e[0].position=.12;e[1].color=lin(c);e[1].position=.95;x=e.new(.5);x.color=lin(b);L.new(v.outputs['Fac'],r.inputs[0])
    g=N('ShaderNodeMix');g.data_type='RGBA';g.blend_type='MULTIPLY';g.inputs[0].default_value=.5;fr=N('ShaderNodeValToRGB');fr.color_ramp.elements[0].position=.36;fr.color_ramp.elements[0].color=(.22,.2,.18,1);fr.color_ramp.elements[1].position=.58;L.new(f.outputs[0],fr.inputs[0]);L.new(r.outputs[0],g.inputs[6]);L.new(fr.outputs[0],g.inputs[7]);L.new(g.outputs[2],p.inputs['Base Color'])
    s=N('ShaderNodeTexNoise');s.inputs['Scale'].default_value=1.3;s.inputs['Detail'].default_value=8;L.new(co.outputs['Object'],s.inputs['Vector']);mr=N('ShaderNodeMapRange');mr.inputs[1].default_value=.3;mr.inputs[2].default_value=.7;mr.inputs[3].default_value=rug-.1;mr.inputs[4].default_value=rug+.16;L.new(s.outputs[0],mr.inputs[0]);L.new(mr.outputs[0],p.inputs['Roughness'])
    bp=N('ShaderNodeBump');bp.inputs['Strength'].default_value=.35;bp.inputs['Distance'].default_value=.012;L.new(fr.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],p.inputs['Normal']);p.inputs['Coat Weight'].default_value=.25;p.inputs['Coat Roughness'].default_value=.22
    return M
def ob(n,v,fs,M=None,uv=None,liso=True):
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],fs);me.update()
    if uv:
        l=me.uv_layers.new()
        for p in me.polygons:
            for i in p.loop_indices:l.data[i].uv=uv[me.loops[i].vertex_index]
    if liso:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(n,me);col.objects.link(o)
    if M:me.materials.append(M)
    return o
def caixa(n,t,p,M,chanfro=.02,rot=(0,0,0),seg=4):
    x,y,z=(a/2 for a in t);v=[(a*x,b*y,c*z) for a in(-1,1) for b in(-1,1) for c in(-1,1)]
    o=ob(n,v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],M,liso=False);o.location=p;o.rotation_euler=rot
    if chanfro:b=o.modifiers.new('b','BEVEL');b.width=chanfro;b.segments=seg;b.limit_method='NONE'
    o.data.polygons.foreach_set('use_smooth',[True]*6);b=o.modifiers.new('w','WEIGHTED_NORMAL');return o
def cil(n,r,h,p,M,rot=(0,0,0),seg=48,r2=None,chanfro=0):
    r2=r if r2 is None else r2;v=[(r*math.cos(a*math.tau/seg),r*math.sin(a*math.tau/seg),-h/2) for a in range(seg)]+[(r2*math.cos(a*math.tau/seg),r2*math.sin(a*math.tau/seg),h/2) for a in range(seg)]
    o=ob(n,v,[(i,(i+1)%seg,(i+1)%seg+seg,i+seg) for i in range(seg)]+[tuple(range(seg))[::-1],tuple(range(seg,2*seg))],M,liso=False);o.location=p;o.rotation_euler=rot
    if chanfro:b=o.modifiers.new('b','BEVEL');b.width=chanfro;b.segments=3;b.limit_method='ANGLE';b.angle_limit=.9
    o.data.polygons.foreach_set('use_smooth',[len(p.vertices)==4 for p in o.data.polygons]);return o
def folha(n,w,h,p,rz,M,onda=.03,semente=0,canto=0,nx=50,ny=60,cil_=0):
    v=[];uv=[]
    for j in range(ny+1):
        for i in range(nx+1):
            u,k=i/nx,j/ny;x,y=(u-.5)*w,(k-.5)*h;q=Vector((x*.8+semente*7.3,y*.8,semente));z=(noise.noise(q)+.5)*onda+max(0,noise.noise(q*2.6))*onda*.25
            c=max(0,(u-.55)/.45)*max(0,(k-.55)/.45);z+=canto*c**1.7;b=abs(k-.5)*2;z+=cil_*b**3
            v.append((x,y,max(z,.002)));uv.append((u,k))
    f=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]
    o=ob(n,v,f,M,uv);o.location=p;o.rotation_euler[2]=rz;s=o.modifiers.new('s','SOLIDIFY');s.thickness=.006;s.offset=-1;return o
def curva(n,pts,r,M,res=14,fecha=False,bev=6):
    c=bpy.data.curves.new(n,'CURVE');c.dimensions='3D';c.resolution_u=res;c.bevel_depth=r;c.bevel_resolution=bev;c.use_fill_caps=True;s=c.splines.new('NURBS');s.points.add(len(pts)-1)
    for a,b in zip(s.points,pts):a.co=(*b,1)
    s.order_u=4;s.use_endpoint_u=not fecha;s.use_cyclic_u=fecha;o=bpy.data.objects.new(n,c);col.objects.link(o);c.materials.append(M);return o
def fio(n,pts,r=.016,f=1,luz=20):
    """fio de luz: miolo claro, borda azul e halo suave; a cena recebe mais luz do que a câmera vê"""
    M=bpy.data.materials.new(n);M.use_nodes=True;t=M.node_tree;t.nodes.clear();N=t.nodes.new;L=t.links.new
    lw=N('ShaderNodeLayerWeight');lw.inputs[0].default_value=.5;c=N('ShaderNodeValToRGB');q=c.color_ramp.elements;q[0].color=lin('#e4f4ff');q[0].position=.12;q[1].color=lin('#0a6dff');q[1].position=.8;x=q.new(.42);x.color=lin('#4fb0ff');L(lw.outputs['Facing'],c.inputs[0])
    e=N('ShaderNodeEmission');L(c.outputs[0],e.inputs[0]);e.inputs[1].default_value=3.2*f;z=N('ShaderNodeEmission');z.inputs[0].default_value=lin('#1a86ff');z.inputs[1].default_value=luz;p=N('ShaderNodeLightPath');m=N('ShaderNodeMixShader');L(p.outputs['Is Camera Ray'],m.inputs[0]);L(z.outputs[0],m.inputs[1]);L(e.outputs[0],m.inputs[2]);o=N('ShaderNodeOutputMaterial');L(m.outputs[0],o.inputs[0]);curva(n,pts,r,M,res=20)
    H=bpy.data.materials.new('halo');H.use_nodes=True;t=H.node_tree;t.nodes.clear();N=t.nodes.new;L=t.links.new
    lw=N('ShaderNodeLayerWeight');lw.inputs[0].default_value=.5;u=N('ShaderNodeMath');u.operation='SUBTRACT';u.inputs[0].default_value=1;L(lw.outputs['Facing'],u.inputs[1]);k=N('ShaderNodeMath');k.operation='POWER';k.inputs[1].default_value=2.6;L(u.outputs[0],k.inputs[0]);g=N('ShaderNodeNewGeometry');fr=N('ShaderNodeMath');fr.operation='SUBTRACT';fr.inputs[0].default_value=1;L(g.outputs['Backfacing'],fr.inputs[1]);p=N('ShaderNodeLightPath');v=N('ShaderNodeMath');v.operation='MULTIPLY';L(fr.outputs[0],v.inputs[0]);L(p.outputs['Is Camera Ray'],v.inputs[1]);w=N('ShaderNodeMath');w.operation='MULTIPLY';L(k.outputs[0],w.inputs[0]);L(v.outputs[0],w.inputs[1]);y=N('ShaderNodeMath');y.operation='MULTIPLY';y.inputs[1].default_value=.75;L(w.outputs[0],y.inputs[0])
    e=N('ShaderNodeEmission');e.inputs[0].default_value=lin('#1f8bff');L(y.outputs[0],e.inputs[1]);T=N('ShaderNodeBsdfTransparent');A=N('ShaderNodeAddShader');L(e.outputs[0],A.inputs[0]);L(T.outputs[0],A.inputs[1]);o=N('ShaderNodeOutputMaterial');L(A.outputs[0],o.inputs[0]);h=curva(n+'h',pts,r*4.2,H,res=20)
    h.visible_shadow=False
def caneca(p,cafe=1):
    ce=mat('ce','#0e2137',.22,Coat_Weight=.6);v=[];pr=[(.0,.0),(.36,.0),(.4,.03),(.42,.12),(.43,.9),(.415,.93),(.395,.9),(.385,.14),(.33,.09),(0,.08)];sg=64
    for r,z in pr:v+=[(r*math.cos(a*math.tau/sg),r*math.sin(a*math.tau/sg),z) for a in range(sg)]
    x=ob('can',v,[(j*sg+i,j*sg+(i+1)%sg,(j+1)*sg+(i+1)%sg,(j+1)*sg+i) for j in range(len(pr)-1) for i in range(sg)],ce);x.location=p;cil('caf',.39,.02,(p[0],p[1],p[2]+.74),mat('cf','#1a0b05',.06));curva('asa',[(p[0]+a,p[1],p[2]+b) for a,b in((.41,.78),(.65,.8),(.75,.5),(.63,.22),(.4,.2))],.05,ce)
def lapis(p,an,L=1.55):
    rx=(0,math.pi/2,an);dx=Vector((math.cos(an),math.sin(an),0));q=Vector(p)
    def lp(n,r,h,c,M,r2=None,sg=6):return cil(n,r,h,q+dx*c,M,rx,sg,r2)
    lp('corpo',.062,L,0,mat('az','#123a63',.3,Coat_Weight=.5));lp('mad',.02,.2,-L/2-.1,mat('md','#c99a66',.7),.062,24);lp('gra',.003,.07,-L/2-.232,mat('gr','#22242a',.35),.02,16);lp('fer',.064,.16,L/2+.08,mat('fe','#c9a765',.25,1),None,32);lp('bor',.06,.15,L/2+.23,mat('bo','#b5544c',.8),None,32)
def fundo():
    random.seed(21)
    for i in range(16):cil('bk',.09,.09,(random.uniform(-9,9),random.uniform(12,17),random.uniform(.6,5)),luzm('bk',random.choice(['#ffb56b','#ffcf97','#5bb9eb']),random.uniform(8,22)))
def area(p,alvo,t,cor,w,forma='RECTANGLE',ty=None):
    l=bpy.data.lights.new('a','AREA');l.shape=forma;l.size=t;l.size_y=ty or t;l.color=lin(cor)[:3];l.energy=w;o=bpy.data.objects.new('a',l);col.objects.link(o);o.location=p;o.rotation_euler=(Vector(alvo)-Vector(p)).to_track_quat('-Z','Y').to_euler();return o
def mundo(hdr,f,rz=0,cor='#7fa2d6'):
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;t=w.node_tree;b=t.nodes['Background'];e=t.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(W+hdr);c=t.nodes.new('ShaderNodeTexCoord');m=t.nodes.new('ShaderNodeMapping');m.inputs['Rotation'].default_value[2]=rz;t.links.new(c.outputs['Generated'],m.inputs[0]);t.links.new(m.outputs[0],e.inputs[0]);x=t.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;x.inputs[7].default_value=lin(cor);t.links.new(e.outputs[0],x.inputs[6]);t.links.new(x.outputs[2],b.inputs[0]);b.inputs[1].default_value=f
def camera(p,alvo,lente=50,foco=None,f=.3):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);col.objects.link(o);o.location=p;o.rotation_euler=(Vector(alvo)-Vector(p)).to_track_quat('-Z','Y').to_euler();c.lens=lente;c.dof.use_dof=True;c.dof.focus_distance=(Vector(foco or alvo)-Vector(p)).dot((Vector(alvo)-Vector(p)).normalized());c.dof.aperture_fstop=f;c.dof.aperture_blades=8;sc.camera=o
def rende(nome,exp=0):
    a=sys.argv[1:];w=int(a[0]) if a else 640;n=int(a[1]) if len(a)>1 else 40
    sc.render.engine='CYCLES';cy=sc.cycles;cy.samples=n;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.use_adaptive_sampling=True;cy.adaptive_threshold=.015;cy.max_bounces=8;cy.transparent_max_bounces=48;cy.sample_clamp_indirect=6;cy.caustics_reflective=False;cy.caustics_refractive=False
    sc.render.resolution_x=w;sc.render.resolution_y=int(w*.625);sc.view_settings.view_transform='AgX'
    try:sc.view_settings.look='AgX - Medium High Contrast'
    except Exception as e:print(e)
    sc.view_settings.exposure=exp;sc.render.threads_mode='FIXED';sc.render.threads=int(os.environ.get('T','4'));sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_depth='16';sc.render.filepath=f'{R}/{nome}_{w}.png';t=time.time();bpy.ops.render.render(write_still=True);print(nome,w,n,'%.0fs'%(time.time()-t))
