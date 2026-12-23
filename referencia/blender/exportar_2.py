from PIL import Image
O='/home/claude/out/';D='/home/claude/app/img/'
i=Image.open(O+'llama-idle.png');b=i.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox();b=(max(0,b[0]-6),max(0,b[1]-6),min(i.width,b[2]+6),min(i.height,b[3]+6))
for p in('idle','parpadeo'): x=Image.open(O+f'llama-{p}.png').crop(b);x.thumbnail((440,640));x.save(D+f'llama-{p}.webp',quality=88,method=6)
for p in('d_tq','d_mg','d_mo','d_no','estrella','nube'):
    x=Image.open(O+p+'.png');q=x.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox();x=x.crop(q)
    if p!='nube': n=max(x.size);y=Image.new('RGBA',(n,n));y.paste(x,((n-x.width)//2,(n-x.height)//2));x=y
    x.thumbnail((256,256) if p[:2]=='d_' else (300,300) if p=='nube' else (140,140));x.save(D+p+'.webp',quality=88,method=6)
