import sys; sys.path.insert(0,'/home/claude/b')
from lib import *
F='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'; F=F if os.path.exists(F) else None
def M():
    global GO,TQ,MG,CR,ST,DK,WD,SN
    GO=mat('oro','#ffb92e',.22,metal=1,bump=(14,.06,.02)); TQ=mat('tq','#14a3ad',.28,coat=.8,sss=.15); MG=mat('mg','#e01e6a',.3,coat=.8,sss=.15)
    CR=mat('cr','#fff1da',.42,sss=.3,coat=.3); ST=mat('st','#a79a93',.9,bump=(7,.7,.06),vary=(5,'#cbbfb4')); DK=mat('dk','#3b1d3a',.35,coat=.5)
    WD=mat('wd','#b8733f',.6,bump=(9,.4,.03),vary=(3,'#8f5229')); SN=mat('sn','#f6fbff',.7,sss=.4,bump=(14,.3,.03))
def acp_c():
    random.seed(4); rng=np.random.default_rng(4); R=Euler((.0,-.62,.25)).to_matrix()
    for i in range(24):
        v=rng.normal(size=3)*np.array([.66,.27,.24]); v=R@Vector(v); ball(v,.2*random.uniform(.8,1.15),[TQ,TQ,CR,MG][i%4],seg=28)
    d=R@Vector((1,0,0)); rot=d.to_track_quat('Z','Y').to_euler(); cyl((0,0,0),.085,2.7,GO,.01,rot=rot); cyl(d*1.45,.24,.42,GO,.01,rot=rot,r2=.005)
    d=R@Vector((0,0,1)); rot=d.to_track_quat('Z','Y').to_euler(); cyl((0,0,0),.045,1.5,DK,.01,rot=rot); cyl(d*.85,.13,.26,DK,.01,rot=rot,r2=.005)
def acp_i():
    cube((0,0,-.98),(2.6,.95,.2),ST,.07)
    for i,h in enumerate((1.75,1.0,.5,.32)): cube((-.9+i*.6,0,-.88+h/2),(.46,.5,h),[MG,TQ,CR,CR][i],.08)
    p=[(-.9,-.0,1.08),(-.3,0,.34),(.3,0,-.15),(.9,0,-.34)]; tube(p,.04,GO)
    for q in p: ball(q,.1,GO)
def sym(t,m=None):
    cyl((0,0,0),1.15,.34,ST,.08,rot=(math.pi/2,0,0)); cyl((0,-.1,0),.98,.26,m or TQ,.04,rot=(math.pi/2,0,0)); text(t,(0,-.32,0),1.55,.09,.035,GO,font=F)
def acp_d(): sym('λ',TQ)
def af_c():
    G=mat('gl','#ffd2e2',.05,trans=.85,coat=1); ball((0,0,.72),.58,MG,seg=64); 
    for i,x in enumerate((-.95,0,.95)):
        cube((x,-.1,-.85),(.62,.62,.62),[TQ,CR,TQ][i],.1); s=Vector((x*.3,-.1,.3)); e=Vector((x*.95,-.1,-.42)); tube([s,(s+e)/2,e],.065,GO)
        d=e-s; cyl(e,.14,.24,GO,.01,rot=d.to_track_quat('Z','Y').to_euler(),r2=.01)
def af_i():
    v=[(1,.2),(.85,.15),(.25,.9),(.1,1)]; cube((0,.12,0),(1.75,.3,2.6),WD,.1)
    for r in range(4):
        for c in range(2): h=v[r][c]; cube((-.38+c*.76,-.12-h*.14,.9-r*.6),(.64,.1+h*.45,.48),(MG if c==0 else TQ) if h>.5 else CR,.07)
def af_d(): sym('Σ',MG)
def lo_c():
    f=lambda x:1.9/(1+math.exp(-3.4*x))-.95
    cube((0,.1,-1.12),(2.7,.7,.18),ST,.06); tube([(x,0,f(x)) for x in np.linspace(-1.25,1.25,9)],.115,MG)
    for x in(-1.05,-.7,-.3): ball((x,-.28,-.92),.13,TQ)
    for x in(.35,.72,1.08): ball((x,-.05,1.13),.13,GO)
def lo_i():
    cyl((0,0,-1.05),.6,.16,WD,.05); cyl((0,0,-.1),.07,1.9,GO,.01); a=.2; tube([(-1.05,0,.8+a),(0,0,.86),(1.05,0,.8-a)],.06,GO); ball((0,0,.92),.14,MG)
    for s,h,m,n in((-1,.8+a,TQ,1),(1,.8-a,MG,3)):
        for t in(-1,1): tube([(s*1.05,0,h),(s*1.05+t*.19,0,h-.4),(s*1.05+t*.4,0,h-.82)],.018,DK)
        cyl((s*1.05,0,h-.86),.46,.09,GO,.04)
        for k in range(n): ball((s*1.05+[0,-.2,.2][k],[-.1,.08,.08][k],h-.66+(.0 if n==1 else 0)),.19 if n==1 else .17,m)
def lo_d(): sym('ln',mat('mo','#6d2a78',.28,coat=.8,sss=.1))
def racha():
    for r,m,h in((.62,mat('f1','#ff4d1f',.35,sss=.4,coat=.5,emit=.25),1.0),(.38,mat('f2','#ffc22e',.35,sss=.4,emit=.6),.62)):
        N=48;V=24;vs=[];fs=[];y=-.0 if r>.5 else -.38
        for j in range(V+1):
            t=j/V; R=r*(math.sin(math.pi*min(1,t*1.0)**.72)**.9+.0001)*(1.25-.35*t); 
            for i in range(N): a=2*math.pi*i/N; vs.append((R*math.cos(a)+.22*r*math.sin(t*5.2)*t,y+R*.72*math.sin(a),-1.0+t*2.1*h+(0 if r>.5 else .06)))
        for j in range(V):
            for i in range(N): fs.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i))
        me=bpy.data.meshes.new('f'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('f',me); bpy.context.collection.objects.link(o); fin(o,m,sub=1)
def xp():
    N=5; g=mat('gem','#19b9c4',.08,coat=1,sss=.2); import bmesh
    vs=[]; 
    for r,z in((.0,-1.1),(1.0,.25),(.62,.8)): vs.append((r,z))
    n=8; P=[(0,0,-1.1)]+[(1.05*math.cos(2*math.pi*(i+.5)/n),1.05*math.sin(2*math.pi*(i+.5)/n),.3) for i in range(n)]+[(.66*math.cos(2*math.pi*i/n),.66*math.sin(2*math.pi*i/n),.82) for i in range(n)]
    fs=[(0,1+(i+1)%n,1+i) for i in range(n)]+[(1+i,1+(i+1)%n,9+(i+1)%n) for i in range(n)]+[(1+i,9+(i+1)%n,9+i) for i in range(n)]+[tuple(9+i for i in range(n))]
    me=bpy.data.meshes.new('g'); me.from_pydata(P,[],fs); me.validate(); o=bpy.data.objects.new('g',me); bpy.context.collection.objects.link(o)
    b=bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(me)
    me.materials.append(g); x=o.modifiers.new('b','BEVEL'); x.width=.04; x.segments=3
def cofre():
    cube((0,0,-.45),(1.9,1.25,1.0),WD,.1); o=cyl((0,0,.08),.62,1.9,WD,.06,rot=(0,math.pi/2,0)); 
    for x in(-.7,.7): cube((x,0,-.45),(.2,1.32,1.06),GO,.04); cyl((x,0,.08),.66,.2,GO,.03,rot=(0,math.pi/2,0))
    cube((0,0,.06),(1.96,1.3,.13),GO,.04); cyl((0,-.68,-.05),.24,.14,GO,.03,rot=(math.pi/2,0,0)); text('λ',(0,-.77,-.05),.4,.02,.01,DK,font=F)
if __name__=='__main__':
    names=sys.argv[3].split(',') if len(sys.argv)>3 else 'acp_c acp_i acp_d af_c af_i af_d lo_c lo_i lo_d racha xp cofre'.split()
    for n in names:
        reset(int(sys.argv[1]),int(sys.argv[1]),int(sys.argv[2])); M(); globals()[n]()
        root=bpy.data.objects.new('root',None); bpy.context.collection.objects.link(root)
        for o in list(bpy.data.objects):
            if o is not root: o.parent=root
        root.rotation_euler=(0,0,.42 if n not in('racha','xp') else .2)
        world('#dff3f5',.75); area((-3,-4,5),(0,0,0),2.2,330,'#fff0d8'); area((4,-2,1),(0,0,0),3,110,'#bfe9ff'); area((1,4,4),(0,0,0),2,240,'#ffd9e6')
        cam((0,-8.6,3.0),(0,0,0),lens=88); render(f'/home/claude/out/{n}.png')
