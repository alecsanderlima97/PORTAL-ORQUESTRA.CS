# Acabamento e WebP final em public/site
from PIL import Image,ImageFilter,ImageChops,ImageEnhance
import numpy as np,os
D='../../../public/site/'
for i,n in((1,'consultoria'),(2,'infra'),(3,'software')):
    a=np.asarray(Image.open(f'c{i}_1280.png').convert('RGB')).astype(float)/255
    im=Image.fromarray((a*255).astype('uint8'))
    # brilho da lente só nas altas luzes, vinheta leve e grão fino
    h=np.clip((a.max(2,keepdims=True)-.72)/.28,0,1)*a;g=sum(np.asarray(Image.fromarray((h*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)/255*k for r,k in((5,.3),(18,.34),(52,.3)))
    a=1-(1-a)*(1-np.clip(g*(.4 if i==1 else 1),0,1))
    r=np.random.default_rng(i);a+=(r.normal(0,.011,a.shape[:2])[...,None])*(1-a*.5)
    o=Image.fromarray((np.clip(a,0,1)*255).astype('uint8'));f=f'{D}{n}-fio.webp'
    for q in(84,80,76,72):
        o.save(f,quality=q,method=6)
        if os.path.getsize(f)<122000:break
    y=lambda x:int(np.argmax((a[300:500,x,2]+a[300:500,x,1]).ravel()))+300
    print(n,q,os.path.getsize(f),'fio esq/dir',y(2),y(1277))
