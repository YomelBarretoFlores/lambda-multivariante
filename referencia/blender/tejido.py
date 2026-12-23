# franja textil andina, tejida hilo a hilo
import numpy as np
from PIL import Image
H=lambda h:np.array([int(h[i:i+2],16) for i in(0,2,4)],float)
R,O,T,C,P,N=[H(x) for x in('d81b60','ffb92e','0b7a86','fff1da','5e1747','f4511e')]
W,Hh=32,16; g=np.zeros((Hh,W,3))
for y in range(Hh):
    for x in range(W):
        if y in(0,15): c=P
        elif y in(1,14): c=O
        else:
            u=abs((x%16)-7.5);v=abs(y-7.5);d=u+v
            c=C if d<2 else R if d<4 else O if d<5.1 else T if d<7.2 else P if d<8.2 else R
        g[y,x]=c
s=12; im=np.kron(g,np.ones((s,s,1))); yy,xx=np.mgrid[0:Hh*s,0:W*s]
hilo=.86+.2*np.abs(np.sin(np.pi*(xx%s)/s))*(.8+.2*np.sin(np.pi*((yy+(xx//s%2)*s/2)%s)/s)); rng=np.random.default_rng(1)
im=np.clip(im*hilo[...,None]*(1+rng.normal(0,.035,hilo.shape))[...,None],0,255).astype('u1')
Image.fromarray(im).save('/home/claude/app/img/tejido.webp',quality=86)
