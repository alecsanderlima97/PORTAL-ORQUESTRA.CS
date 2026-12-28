# Tela do tablet e etiquetas; usa as fontes do site geradas por `npm run build`
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import glob
from fontTools.ttLib import TTFont
fs={}
for g in glob.glob('../../../.next/static/media/*.woff2'):
    try:t=TTFont(g);n=t['name'].getDebugName(4);c=t.getBestCmap()
    except Exception as e:continue
    if ord('a') in c and ord('ã') in c:t.flavor=None;a='fnt_'+n.replace(' ','')+'.ttf';t.save(a);fs[n]=a
print(fs);a=[v for k,v in fs.items() if 'Red Hat' in k and 'Display' in k] or list(fs.values())
def f(s,w):
    x=ImageFont.truetype(a[0],s)
    try:x.set_variation_by_axes([w])
    except Exception as e:print(e)
    return x
W,H=2080,1400;im=Image.new('RGB',(W,H),'#04132a');d=ImageDraw.Draw(im)
d.text((96,84),'Hoje',font=f(120,800),fill='#f2f8ff');d.ellipse((W-196,96,W-96,196),outline='#8cccf2',width=9)
m=H//2;g=Image.new('RGB',(W,H),0);gd=ImageDraw.Draw(g);gd.line((0,m,W,m),fill='#1d8fff',width=26);g=g.filter(ImageFilter.GaussianBlur(26))
from PIL import ImageChops
im=ImageChops.screen(im,g);d=ImageDraw.Draw(im);d.line((0,m,W,m),fill='#8fd0ff',width=13)
cs=[('Pedido','novo','#f7d55c'),('Estoque','conferido','#96cde8'),('Entrega','agendada','#f6b078')];w=580;gp=74
for i,(p,q,c) in enumerate(cs):
    x=96+i*(w+gp);d.rounded_rectangle((x,m+130,x+w,m+490),46,fill='#0c2748',outline='#1f4a7c',width=4);d.rounded_rectangle((x+46,m+182,x+46+120,m+200),9,fill=c)
    d.text((x+44,m+232),p,font=f(92,800),fill='#f2f8ff');d.text((x+44,m+338),q,font=f(76,500),fill='#b9d5ee')
    cx=x+w//2;r=78;d.ellipse((cx-r,m-r,cx+r,m+r),fill='#04132a',outline='#8fd0ff',width=13);d.line([(cx-34,m+2),(cx-8,m+30),(cx+38,m-28)],fill='#f2f8ff',width=17,joint='curve')
    d.line((cx,m+r,cx,m+130),fill='#8fd0ff',width=7)
im.save('t/tela.png')

# etiquetas das portas de rede (cena 2)
for i in range(1,49):
    e=Image.new('RGB',(300,90),'#b9bfc6');ImageDraw.Draw(e).text((150,42),f'{i:02d}',font=f(78,700),fill='#22262c',anchor='mm');e.save(f't/n{i}.png')
