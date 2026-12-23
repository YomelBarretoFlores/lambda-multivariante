"""Objetos 3D de cada parada y los discos por unidad.
Uso: python iconos.py <px> <muestras> [nombres separados por coma]"""
import os, sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
F='/System/Library/Fonts/Supplemental/Georgia Bold.ttf'; F=F if os.path.exists(F) else None
PI=math.pi
def M():
    """Materiales con los colores de la llama."""
    global OR,TQ,RO,CR,CI,AZ,MA,PI_
    OR=mat('oro','#f4b932',.3,metal=.85,coat=.4,bump=(14,.05,.02)); TQ=mat('turquesa','#1f9da1',.3,coat=.7,sss=.12); RO=mat('rosa','#e0557f',.32,coat=.7,sss=.15)
    CR=mat('lana','#fff1da',.45,sss=.3,coat=.3); CI=mat('ciruela','#5a3a4c',.4,coat=.5); AZ=mat('azul','#6aa9c0',.3,coat=.7,sss=.12)
    MA=mat('madera','#c08552',.6,bump=(9,.4,.03),vary=(3,'#a06a3e')); PI_=mat('piedra','#cbbcae',.9,bump=(6,.8,.06),vary=(4,'#b1a294'))
def eje(a,b,r,m,punta=.0,mp=None):
    a,b=Vector(a),Vector(b); d=(b-a).normalized(); rot=d.to_track_quat('Z','Y').to_euler(); f=b-d*punta*1.6
    cyl((a+f)/2,r,(f-a).length,m,.01,rot=rot)
    if punta: cyl(f+d*punta*.8,punta,punta*1.6,mp or m,.01,rot=rot,r2=.004)
def base(w=2.6,z=-1.05): cube((0,0,z),(w,1.0,.2),PI_,.07)
def fundamentos():
    for i in range(3):
        for j in range(3): cube((-.62+.62*j,-.05*(i==j),.62-.62*i),(.5,.45+.25*(i==j),.5),[RO if i==j else [TQ,CR][(i+j)%2]][0],.09)
    for s in(-1,1): tube([(s*1.0,0,1.12),(s*1.24,0,1.12),(s*1.24,0,-1.12),(s*1.0,0,-1.12)],.075,OR) if False else [cube((s*1.2,0,0),(.13,.3,2.3),OR,.04),cube((s*1.07,0,1.09),(.34,.3,.13),OR,.04),cube((s*1.07,0,-1.09),(.34,.3,.13),OR,.04)]
def supuestos():
    base(2.7); n=60; g=lambda x:1.85*math.exp(-x*x/.32)
    xs=np.linspace(-1.2,1.2,n); vs=[];fs=[]
    for y in(-.3,.3):
        for x in xs: vs+= [(x,y,-.95),(x,y,-.93+g(x))]
    k=2*n
    for i in range(n-1): a=2*i; fs+=[(a,a+2,a+3,a+1),(k+a+1,k+a+3,k+a+2,k+a),(a+1,a+3,k+a+3,k+a+1)]
    me=bpy.data.meshes.new('g'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('g',me); bpy.context.collection.objects.link(o); fin(o,TQ); 
    tube([(x,-.3,-.9+g(x)) for x in np.linspace(-1.2,1.2,17)],.07,OR); ball((1.0,-.25,-.5),.17,RO); ball((0,-.42,.1),.13,CR)
def acp():
    random.seed(4); rng=np.random.default_rng(4); R=Euler((.0,-.62,.25)).to_matrix()
    for i in range(24): v=R@Vector(rng.normal(size=3)*np.array([.66,.27,.24])); ball(v,.2*random.uniform(.8,1.15),[TQ,TQ,CR,RO][i%4],seg=28)
    d=R@Vector((1,0,0)); eje(-d*1.35,d*1.65,.085,OR,.24); d=R@Vector((0,0,1)); eje(-d*.8,d*1.0,.05,CI,.14)
def afe():
    ball((0,0,.72),.58,RO,seg=64)
    for i,x in enumerate((-.95,0,.95)): cube((x,-.1,-.85),(.62,.62,.62),[TQ,CR,TQ][i],.1); eje((x*.3,-.1,.3),(x*.95,-.1,-.5),.06,OR,.13)
def jerarquico():
    X=(-1.05,-.5,.15,.6,1.05); C=(TQ,TQ,RO,RO,RO)
    for x,m in zip(X,C): ball((x,0,-.95),.2,m)
    def u(a,b,za,zb,z): 
        for x,z0 in((a,za),(b,zb)): cyl((x,0,(z0+z)/2),.065,z-z0,OR,0); 
        cyl(((a+b)/2,0,z),.065,b-a+.13,OR,.02,rot=(0,PI/2,0)); return (a+b)/2
    a=u(X[0],X[1],-.8,-.8,-.3); b=u(X[3],X[4],-.8,-.8,-.45); c=u(X[2],b,-.8,-.45,.15); d=u(a,c,-.3,.15,.85); cyl((d,0,1.0),.065,.3,OR,0); ball((d,0,1.2),.15,CI)
def kmedias():
    cyl((0,0,-1.0),1.3,.2,PI_,.06); rng=np.random.default_rng(3)
    for (x,y),m,mb in zip(((-.6,-.35),(.62,-.3),(.05,.55)),(TQ,RO,OR),(TQ,RO,OR)):
        for k in range(7): a=k*2*PI/7; r=.3+.06*(k%2); ball((x+r*math.cos(a),y+r*math.sin(a),-.76),.13,m,seg=24)
        cyl((x,y,-.35),.035,1.1,CI,0); o=cyl((x+.2,y,.05),.2,.03,mb,.005,rot=(PI/2,0,0),v=3)
def correspondencias():
    cube((0,.1,0),(2.4,.2,2.3),CR,.1); eje((-1.05,-.05,0),(1.1,-.05,0),.035,CI,.09); eje((0,-.05,-1.0),(0,-.05,1.05),.035,CI,.09)
    for x,z in((-.65,.55),(.6,.65),(.5,-.55)): ball((x,-.15,z),.18,TQ)
    for x,z in((-.4,.75),(.8,.35),(-.6,-.5)): cube((x,-.15,z),(.28,.28,.28),RO,.05)
def logistica():
    f=lambda x:1.9/(1+math.exp(-3.4*x))-.95
    base(2.7,-1.12); tube([(x,0,f(x)) for x in np.linspace(-1.25,1.25,9)],.115,RO)
    for x in(-1.05,-.7,-.3): ball((x,-.28,-.9),.13,TQ)
    for x in(.35,.72,1.08): ball((x,-.05,1.13),.13,OR)
def multinomial():
    ball((-1.05,0,0),.3,CI)
    for z,m in((.85,TQ),(0,OR),(-.85,RO)):
        tube([(-.85,0,0),(-.2,0,z*.35),(.3,0,z*.9),(.6,0,z)],.075,MA); cube((.88,0,z),(.62,.6,.58),m,.12)
def discriminante():
    cyl((0,0,-1.0),1.3,.2,PI_,.06); V=mat('vidrio','#bfe4ea',.05,trans=.75,coat=1); rng=np.random.default_rng(8)
    o=cube((0,0,-.05),(.08,1.7,1.7),V,.02); o.rotation_euler=(0,0,.35)
    for s,m in((-1,TQ),(1,RO)):
        for k in range(9): v=rng.normal(size=3)*.2; ball((s*.72+v[0],v[1]-s*.1,-.25+v[2]*1.4),.16,m,seg=28)
def canonica():
    for s,m in((-1,TQ),(1,RO)): bpy.ops.mesh.primitive_torus_add(location=(s*.45,0,0),rotation=(PI/2 if s<0 else PI/2-.75,0,0),major_radius=.72,minor_radius=.17,major_segments=90,minor_segments=24); fin(bpy.context.object,m)
    for s in(-1,1):
        for k in(-1,0,1): ball((s*1.2,-.1,k*.42) if False else (s*(1.17-abs(k)*.1),-.2,k*.4),.11,OR)
def sem():
    ball((-.62,0,.5),.45,RO,seg=48); ball((.62,0,.5),.45,TQ,seg=48); eje((-.15,-.1,.5),(.2,-.1,.5),.06,OR,.13)
    for x in(-1.0,-.35,.35,1.0): s=-.62 if x<0 else .62; cube((x,0,-.85),(.46,.46,.46),CR,.08); eje((s+(x-s)*.35,-.05,.08),(x,-.05,-.58),.04,OR,.1)
def ajuste():
    for i,m in enumerate((TQ,AZ,OR,RO)):
        a0,a1=PI-i*PI/4-.04,PI-(i+1)*PI/4+.04; tube([(1.05*math.cos(a),0,1.05*math.sin(a)-.5) for a in np.linspace(a0,a1,5)],.19,m)
    eje((0,-.15,-.5),(-.62,-.15,.18),.07,CI,.13); ball((0,-.15,-.5),.2,CI); base(2.4,-.95)
def sendero():
    P=((-.95,0,-.6),(0,0,.75),(.95,0,-.6)); [ball(p,.38,m,seg=48) for p,m in zip(P,(TQ,OR,RO))]
    eje((-.7,0,-.22),(-.24,0,.42),.07,CI,.15); eje((.24,0,.42),(.7,0,-.22),.07,CI,.15); eje((-.5,0,-.6),(.52,0,-.6),.07,CI,.15)
def parcial():
    cyl((-.5,0,0),.075,2.5,MA,.02); ball((-.5,0,1.3),.14,OR)
    me=bpy.data.meshes.new('b'); n=20; vs=[];fs=[]
    for i in range(n+1):
        t=i/n; y=.13*math.sin(t*6)*t; vs+=[(-.45+1.55*t,y,1.1),(-.45+1.55*t,y,.05)]
    for i in range(n): fs.append((2*i,2*i+2,2*i+3,2*i+1))
    me.from_pydata(vs,[],fs); o=bpy.data.objects.new('b',me); bpy.context.collection.objects.link(o); fin(o,RO); o.modifiers.new('s','SOLIDIFY').thickness=.07; cyl((-.5,0,-1.2),.5,.2,PI_,.05)
def final():
    cyl((0,0,-1.05),.62,.28,CI,.06); cyl((0,0,-.75),.12,.5,OR,.02)
    cyl((0,0,.0),.35,.9,OR,.05,r2=.8); cyl((0,0,.48),.83,.12,OR,.04)
    for s in(-1,1): tube([(s*.72,0,.4),(s*1.2,0,.35),(s*1.05,0,-.15),(s*.45,0,-.3)],.075,OR)
    text('λ',(0,-.72,.12),.8,.05,.02,TQ,rot=(PI/2+.42,0,0),font=F)
def disco(c,k):
    C=mat('c',c,.6,coat=.15,bump=(9,.2,.02)); K_=mat('k',k,.42,coat=.5)
    cyl((0,0,-.3),1.2,.42,PI_,.12,v=11); cyl((0,0,.02),1.06,.36,K_,.09); cyl((0,0,.2),1.0,.14,C,.05)
    bpy.ops.mesh.primitive_torus_add(location=(0,0,.27),major_radius=.9,minor_radius=.055,major_segments=80,minor_segments=16); fin(bpy.context.object,OR if c!='#cfc4bb' else PI_)
DISCOS={'d_laguna':('#7fcfca','#1b8d91'),'d_quinua':('#fbdf97','#dd9f22'),'d_flor':('#f7b6c7','#cf4a74'),'d_nevado':('#c3e0ec','#4b8ca6'),'d_gris':('#cfc4bb','#a4968c')}
ICONOS='fundamentos supuestos acp afe jerarquico kmedias correspondencias logistica multinomial discriminante canonica sem ajuste sendero parcial final'.split()
if __name__=='__main__':
    px,spp=int(sys.argv[1]),int(sys.argv[2]); nombres=sys.argv[3].split(',') if len(sys.argv)>3 else ICONOS+list(DISCOS)
    for n in nombres:
        reset(px,px,spp); M(); world('#eef4f4',.85)
        if n in DISCOS:
            disco(*DISCOS[n]); area((-3,-4,5),(0,0,0),2.2,300,'#fff0d8'); area((4,-2,1),(0,0,0),3,110,'#dff3f8'); cam((0,-6.4,7.0),(0,0,-.1),lens=92)
        else:
            globals()[n](); raiz=bpy.data.objects.new('raiz',None); bpy.context.collection.objects.link(raiz)
            for o in list(bpy.data.objects):
                if o is not raiz and o.parent is None: o.parent=raiz
            raiz.rotation_euler=(0,0,.36 if n not in('final',) else 0)
            alto=n in('kmedias','discriminante'); area((-3,-4,5),(0,0,0),2.2,300,'#fff0d8'); area((4,-2,1),(0,0,0),3,110,'#dff3f8'); area((1,4,4),(0,0,0),2,220,'#ffe3ea')
            cam((0,-7.2,5.6) if alto else (0,-8.6,3.0),(0,0,-.1),lens=84); 
        render(n+'.png')
