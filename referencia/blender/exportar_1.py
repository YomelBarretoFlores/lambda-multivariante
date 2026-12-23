from PIL import Image
import os,glob
O='/home/claude/out/';D='/home/claude/app/img/'
def bb(im,pad=6):
    b=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox(); return im.crop((max(0,b[0]-pad),max(0,b[1]-pad),min(im.width,b[2]+pad),min(im.height,b[3]+pad)))
for p in('idle','feliz','triste','piensa'): im=bb(Image.open(O+f'llama-{p}.png')); im.thumbnail((440,640)); im.save(D+f'llama-{p}.webp',quality=88,method=6)
for p in 'acp_c acp_i acp_d af_c af_i af_d lo_c lo_i lo_d racha xp'.split():
    im=bb(Image.open(O+p+'.png'),2); n=max(im.size); q=Image.new('RGBA',(n,n)); q.paste(im,((n-im.width)//2,(n-im.height)//2)); q.thumbnail((256,256)); q.save(D+p+'.webp',quality=88,method=6)
im=Image.open(O+'map.png'); im.save(D+'map.webp',quality=84,method=6); print(im.size)
