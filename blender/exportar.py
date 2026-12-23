"""Recorta y comprime los renders de salida/ hacia app/public/img/ruta."""
import os, shutil
from PIL import Image
A=os.path.dirname(os.path.abspath(__file__)); O=os.path.join(A,'salida'); D=os.path.join(A,'../app/public/img/ruta'); os.makedirs(D,exist_ok=True)
FUERA={'mapa.png'}
for f in sorted(os.listdir(O)):
    if not f.endswith('.png') or f in FUERA: continue
    im=Image.open(os.path.join(O,f)).convert('RGBA'); b=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox(); im=im.crop(b)
    if not f.startswith('d_'): n=max(im.size); q=Image.new('RGBA',(n,n)); q.paste(im,((n-im.width)//2,(n-im.height)//2)); im=q
    im.thumbnail((240,240)); im.save(os.path.join(D,f[:-4]+'.webp'),quality=88,method=6)
m=Image.open(os.path.join(O,'mapa.png')).convert('RGBA'); u=m.width/30
m.save(os.path.join(D,'mapa-ancho.webp'),quality=80,method=6)
m.crop((round(m.width/2-5.6*u),0,round(m.width/2+5.6*u),m.height)).save(os.path.join(D,'mapa-angosto.webp'),quality=80,method=6)
shutil.copy(os.path.join(O,'mapa.json'),os.path.join(A,'../app/src/vistas/mapa.json'))
