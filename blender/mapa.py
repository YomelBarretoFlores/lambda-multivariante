"""Mapa de la ruta: 16 paradas de la laguna al nevado.
Uso: python mapa.py <px por unidad> <muestras>. Adaptado de referencia/blender/map.py."""
import os, sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
import json
from mathutils import noise
W=30.; H=60.2; NP=16; PIT=math.radians(42); SL=.6
RX=int(int(sys.argv[1])*W); SPP=int(sys.argv[2]); s=reset(RX,int(RX*H/W),SPP); s.render.use_persistent_data=False
random.seed(7); rng=np.random.default_rng(7)
# nodos
Y0=5.4; DY=2.78
nodes=[(2.35*math.sin(i*1.05+.35),Y0+i*DY) for i in range(NP)]
ctrl=[(.2,2.6)]+nodes+[(.3,Y0+NP*DY-.5)]
def cr(p,n=40):
    P=np.array([p[0]]+list(p)+[p[-1]]); o=[]
    for i in range(1,len(P)-2):
        for t in np.linspace(0,1,n,endpoint=False):
            a,b,c,d=P[i-1:i+3]; o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.array(o)
path=cr(ctrl)
ss=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def dist(X,Y,P):
    if X.size<9: return np.sqrt(((X[...,None]-P[::2,0])**2+(Y[...,None]-P[::2,1])**2).min(-1))
    D=np.full(X.shape,9e9)
    for p in P[::2]: D=np.minimum(D,(X-p[0])**2+(Y-p[1])**2)
    return np.sqrt(D)
top_=Y0+NP*DY; SN0=Y0+11.55*DY; U2=Y0+3.55*DY; U3=Y0+7.55*DY   # inicio de nieve
def field(X,Y):
    yy=Y+.55*np.sin(X*.55+Y*.21)+.25*np.sin(X*1.3+1+Y*.4)
    P=1.9; k=np.floor(yy/P); f=yy/P-k; rise=ss(0,.09,f); terr=P*SL*(k-1+rise)+.10*f
    smooth=SL*(yy-P*.75)+.34*np.sin(X*1.1+Y*.9)*np.cos(Y*.8-X*.5)+.16*np.sin(X*2.3+Y)*np.sin(Y*2.0)
    sn=ss(SN0-1.2,SN0+1.,Y+.5*np.sin(X*1.2)); z=terr*(1-sn)+smooth*sn
    wall=((f<.1)&(sn<.5)).astype(float)
    d=dist(X,Y,path); ramp=SL*(Y-P*.6); w=1-ss(.42,.85,d); z=z*(1-w)+ramp*w; pth=1-ss(.36,.46,d+.05*np.sin(X*9)*np.sin(Y*8)); wall=wall*(1-w)
    for (a,b) in nodes:
        dn=np.sqrt((X-a)**2+(Y-b)**2); w=1-ss(.85,1.15,dn); z=z*(1-w)+(SL*(b-P*.6)+.04)*w; wall*=1-w
    shore=1-ss(2.6,4.1,Y+.5*np.sin(X*.9+1)+.3*np.cos(X*2)); z=np.maximum(z,-.2)*(1-shore)+(-.5)*shore; wall*=1-shore
    return z,wall,pth*(1-shore*.6),sn,shore,f,k,d
st=.045; xs=np.arange(-16.2,16.2,st); ys=np.arange(-6,Y0+NP*DY+1.2,st); X,Y=np.meshgrid(xs,ys); Z,wall,pth,sn,shore,f,k,d=field(X,Y)
nx,ny=len(xs),len(ys)
nz=np.array([noise.noise((float(a)*1.7,float(b)*1.7,0)) for a,b in zip(X[::4,::4].ravel(),Y[::4,::4].ravel())]).reshape(X[::4,::4].shape)
import cv2; nz=cv2.resize(nz.astype('f4'),(nx,ny),interpolation=cv2.INTER_CUBIC)
C=lambda h:np.array(lin(h))
g1,g2,och,qf,sto,dirt,snow,snb,sand=[C(c) for c in('#74ad62','#a3c877','#ecc76c','#d6a552','#cdbca9','#f8e3bd','#fbfdff','#cfdff6','#f3e4bd')]
t=np.clip((nz+.5),0,1)[...,None]; z2=ss(U2-1,U2+1,Y)[...,None]; z3=ss(U3-1,U3+1,Y)[...,None]
col=(g1*(1-t)+g2*t)*(1-z2)+(qf*(1-t*.6)+och*t*.6)*z2
col=col*(1-z3)+(C('#c3c987')*(1-t)+C('#e3cfa0')*t)*z3
col=np.where((k[...,None]%2==0)&(z2<.5),col*np.array([1.08,1.0,.9]),col)
sN=sn[...,None]; col=col*(1-sN)+(snow*(1-t*.5)+snb*t*.5)*sN
wl=wall[...,None]; col=col*(1-wl)+sto*wl
sh=np.clip(shore*1.7,0,1)[...,None]; col=col*(1-sh)+sand*sh
p=pth[...,None]; col=col*(1-p)+(dirt*(1-sN)+C('#f3e6ee')*sN)*p
V=np.stack([X,Y,Z],-1).reshape(-1,3); I=np.arange(nx*ny).reshape(ny,nx); F=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4)
me=bpy.data.meshes.new('t'); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.astype('f4').ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.astype('i4').ravel())
me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype='i4')); me.update()
a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([col.reshape(-1,3),np.ones((nx*ny,1))],1).astype('f4').ravel())
a=me.attributes.new('wall','FLOAT','POINT'); a.data.foreach_set('value',wall.astype('f4').ravel())
o=bpy.data.objects.new('t',me); bpy.context.collection.objects.link(o)
m=bpy.data.materials.new('terr'); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; P=N['Principled BSDF']; P.inputs['Roughness'].default_value=.9; P.inputs['Sheen Weight'].default_value=.15
at=N.new('ShaderNodeAttribute'); at.attribute_name='Col'; aw=N.new('ShaderNodeAttribute'); aw.attribute_name='wall'; tc=N.new('ShaderNodeTexCoord')
vo=N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=4.6; vo.feature='DISTANCE_TO_EDGE'; L.new(tc.outputs['Object'],vo.inputs['Vector'])
r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(.6,.5,.45,1); r.color_ramp.elements[1].position=.09; L.new(vo.outputs[0],r.inputs[0])
vc=N.new('ShaderNodeTexVoronoi'); vc.inputs['Scale'].default_value=4.6; L.new(tc.outputs['Object'],vc.inputs['Vector']); bw=N.new('ShaderNodeRGBToBW'); L.new(vc.outputs['Color'],bw.inputs[0]); mr=N.new('ShaderNodeMapRange'); mr.inputs[3].default_value=.86; mr.inputs[4].default_value=1.14; L.new(bw.outputs[0],mr.inputs[0])
mx0=N.new('ShaderNodeMixRGB'); mx0.blend_type='MULTIPLY'; mx0.inputs[0].default_value=1; L.new(r.outputs[0],mx0.inputs[1]); L.new(mr.outputs[0],mx0.inputs[2])
mx=N.new('ShaderNodeMixRGB'); mx.blend_type='MULTIPLY'; L.new(aw.outputs['Fac'],mx.inputs[0]); L.new(at.outputs['Color'],mx.inputs[1]); L.new(mx0.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],P.inputs['Base Color'])
no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=11; no.inputs['Detail'].default_value=8; L.new(tc.outputs['Object'],no.inputs['Vector'])
b1=N.new('ShaderNodeBump'); b1.inputs['Strength'].default_value=.55; b1.inputs['Distance'].default_value=.07; L.new(no.outputs[0],b1.inputs['Height'])
mu=N.new('ShaderNodeMath'); mu.operation='MULTIPLY'; L.new(r.outputs[0],mu.inputs[0]); L.new(aw.outputs['Fac'],mu.inputs[1]); b2=N.new('ShaderNodeBump'); b2.inputs['Strength'].default_value=1; b2.inputs['Distance'].default_value=.09; L.new(mu.outputs[0],b2.inputs['Height']); L.new(b1.outputs[0],b2.inputs['Normal']); L.new(b2.outputs[0],P.inputs['Normal'])
fin(o,m)
def h(x,y): return float(field(np.array([[x]]),np.array([[y]]))[0][0,0])
def info(x,y): r=field(np.array([[x]]),np.array([[y]])); return [float(v[0,0]) for v in r]
# agua
wa=mat('agua','#3cc4c4',.1,coat=.6,bump=(2.2,.35,.05),vary=(.35,'#26aab2')); bpy.ops.mesh.primitive_plane_add(size=1,location=(0,-1,-.16)); wo=bpy.context.object; wo.scale=(40,13,1); wo.data.materials.append(wa)
foam=mat('esp','#d9fbf6',.6)
# materiales
GR=mat('hoja','#6bb050',.8,sheen=.3,bump=(16,.7,.05),vary=(4,'#9acb62')); TR=mat('tron','#a5562f',.8,bump=(14,.7,.04)); IC=mat('ichu','#e3c25a',.8,sheen=.4); RK=mat('roca','#978a90',.9,bump=(5,.9,.09),vary=(3,'#bdb2b2'))
QM=mat('qm','#e0557f',.8,sheen=.5,bump=(22,.9,.05)); QG=mat('qg','#f5a623',.8,sheen=.5,bump=(22,.9,.05)); QL=mat('ql','#5e8f35',.8); AD=mat('adobe','#e6b27e',.9,bump=(9,.5,.04)); PJ=mat('paja','#d59f3f',.95,bump=(26,.9,.05)); DR=mat('puerta','#0b7f8a',.5)
SNW=mat('nieve','#f7fbff',.6,sss=.3,bump=(6,.35,.05)); CL=mat('nube','#ffffff',.95,sss=.5); PU=mat('puya','#8fae4e',.7,sheen=.3); PF=mat('puyaf','#cfd77a',.8,bump=(20,1,.06)); LU=mat('tau','#8078dc',.7,sheen=.4)
def proto(f):
    before=set(bpy.data.objects); f(); new=[o for o in bpy.data.objects if o not in before]; dg=bpy.context.evaluated_depsgraph_get(); out=[]
    import bmesh; bm=bmesh.new(); mats=[]
    for o in new:
        e=o.evaluated_get(dg); me=bpy.data.meshes.new_from_object(e); me.transform(o.matrix_world); n0=len(bm.faces); bm.from_mesh(me); bm.faces.ensure_lookup_table()
        mt=o.data.materials[0]; 
        if mt not in mats: mats.append(mt)
        for fc in bm.faces[n0:]: fc.material_index=mats.index(mt); fc.smooth=True
    r=bpy.data.meshes.new('p'); bm.to_mesh(r); [r.materials.append(x) for x in mats]
    for o in new: bpy.data.objects.remove(o,do_unlink=True)
    return r
def put(me,x,y,sc=1,rz=None,dz=0,z=None):
    o=bpy.data.objects.new('i',me); bpy.context.collection.objects.link(o); o.location=(x,y,(h(x,y) if z is None else z)+dz); o.scale=(sc,)*3; o.rotation_euler=(0,0,random.uniform(0,6.28) if rz is None else rz); return o
def P_tree():
    tube([(0,0,-.1),(.05,0,.35),(-.03,.02,.7)],.085,TR,radii=[1.3,1,.7])
    for q,r in(((0,0,1.0),.42),((.3,.05,.85),.3),((-.3,0,.88),.3),((.05,-.25,.8),.27),((.05,.1,1.3),.28)): ball(q,r,GR,seg=24)
def P_ichu():
    for i in range(15): a=i*2.4; r=.05+.16*(i/15); cyl((r*math.cos(a)*1.4,r*math.sin(a)*1.4,.15),.022,.36,IC,0,rot=(-.9*r*3*math.sin(a),.9*r*3*math.cos(a),0),r2=.002,v=5)
def P_q(m):
    def f(): 
        tube([(0,0,0),(0,0,.3)],.02,QL); 
        for a in range(4): ball((.08*math.cos(a*1.6),.08*math.sin(a*1.6),.14),(.09,.05,.03),QL,seg=8,rot=(0,-.4,a*1.6))
        ball((0,0,.42),(.085,.085,.19),m,seg=12); ball((.05,0,.36),(.06,.06,.12),m,seg=10); ball((-.05,.02,.38),(.06,.06,.12),m,seg=10)
    return f
def P_rock():
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=.4); o=bpy.context.object
    for v in o.data.vertices: v.co*=1+.38*noise.noise(v.co*2.6+Vector((3,1,7))); v.co.z*=.75
    fin(o,RK)
def P_rocksn():
    P_rock(); o=ball((0,.03,.13),(.33,.33,.2),SNW,seg=20)
def P_house():
    cube((0,0,.33),(1.05,.8,.7),AD,.04); 
    for s_ in(-1,1): cube((0,s_*.27,.83),(1.3,.74,.13),PJ,.05,rot=(s_*-.72,0,0))
    cube((0,0,.72),(1.0,.45,.3),AD,.02); cube((-.15,-.41,.24),(.26,.05,.46),DR,.02); cube((.28,-.41,.4),(.2,.05,.2),DR,.02)
def P_puya():
    for i in range(60):
        a=i*2.4; e=.1+1.2*(i/60); d=Vector((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e))); cyl(d*.36+Vector((0,0,.3)),.045,.62,PU,0,rot=d.to_track_quat('Z','Y').to_euler(),r2=.003,v=6)
    ball((0,0,1.45),(.17,.17,1.05),PF,seg=24); 
    for i in range(40): t_=i/40; a=i*2.4; ball((.16*math.cos(a)*(1-t_*.6),.16*math.sin(a)*(1-t_*.6),.75+t_*1.5),.05,PF,seg=8)
def P_tau(LU=LU):
    for i in range(5): a=i*1.3; x,y=.12*math.cos(a),.12*math.sin(a); ball((x,y,.22+.03*i),(.035,.035,.13),LU,seg=8); ball((x,y,.06),(.07,.07,.05),QL,seg=8)
def P_cloud():
    for q,r in(((0,0,0),.75),((.75,.05,-.08),.55),((-.75,0,-.1),.55),((1.3,0,-.2),.35),((-1.25,0,-.2),.33),((.3,.1,.35),.5)): ball(q,r,CL,seg=28)
tau2=proto(lambda:P_tau(mat('tau2','#ee7c9f',.7,sheen=.4)))
tree,ichu,qm,qg,rock,rocks,house,puya,tau,cloud=[proto(f_) for f_ in(P_tree,P_ichu,P_q(QM),P_q(QG),P_rock,P_rocksn,P_house,P_puya,P_tau,P_cloud)]
placed=[]
def ok(x,y,r):
    z,w,p_,sn_,sh_,f_,k_,d_=info(x,y)
    if d_<.62+r*.8 or w>.1 or f_<.1+r*.12 or f_>1-r*.18: return False
    if any((x-a)**2+(y-b)**2<(1.0+r)**2 for a,b in nodes): return False
    if any((x-a)**2+(y-b)**2<(r+c)**2 for a,b,c in placed): return False
    return True
def scatter(me,n,y0,y1,r,sc=(.8,1.2),rz=None,xr=14.7):
    c=0
    for _ in range(n*30):
        if c>=n: break
        x,y=random.uniform(-xr,xr),random.uniform(y0,y1)
        if ok(x,y,r): put(me,x,y,random.uniform(*sc),rz); placed.append((x,y,r)); c+=1
u2=U2
for x,y,rz in((-3.7,7.6,.5),(3.9,13.4,-.5),(-3.8,20.2,.45),(3.8,30.6,-.4),(-8,11,.6),(9,8,-.4),(-10.500,18.500,.5),(8.500,20.500,-.3),(12,16,-.6),(-8,29,.4),(9.500,34,-.5),(-12,33,.4)): put(house,x,y,1.0,rz); placed.append((x,y,.85))
scatter(puya,16,U3,SN0-1.5,.55,(.75,1.0)); scatter(tree,62,4.6,u2+.5,.5,(.75,1.2)); scatter(tree,8,u2,U3,.5,(.7,.95)); scatter(rock,60,4,SN0,.4,(.45,1.0))
scatter(tau,110,4.4,u2,.2,(.9,1.4)); scatter(tau2,330,U3-.4,SN0-.5,.17,(1.0,1.6)); scatter(ichu,300,4.3,SN0-.6,.16,(.8,1.3))
# quinua en surcos
for yy in np.arange(u2+.4,U3-.5,.3):
    for x in np.arange(-14.8,14.9,.27):
        x_=x+random.uniform(-.04,.04); y_=yy+random.uniform(-.04,.04)
        z,w,p_,sn_,sh_,f_,k_,d_=info(x_,y_)
        if .2<f_<.88 and ok(x_,y_,.1) and noise.noise((x*.35,k_*3.1,2))>-.12: put(qm if int(k_)%2 else qg,x_,y_,random.uniform(.85,1.15),z=z)
ICE=mat('hielo','#58d3e6',.08,coat=1,sss=.3); TE=mat('carpa','#e01e6a',.6,bump=(12,.3,.03)); TO=mat('carpa2','#ffb92e',.6,bump=(12,.3,.03)); PO=mat('palo','#4a2a35',.5)
def P_ice():
    for a_,b_,h_,r_ in((0,0,.95,.2),(.24,.05,.6,.15),(-.22,.03,.7,.16),(.08,-.2,.42,.13)): o=cyl((a_,b_,h_/2-.1),r_,h_,ICE,.01,rot=(-b_*.9,a_*1.1,.3),r2=.03,v=6); o.data.polygons.foreach_set('use_smooth',[False]*len(o.data.polygons))
def P_tent(m_):
    def f():
        me=bpy.data.meshes.new('te'); w_,l_,h_=.55,.62,.75
        me.from_pydata([(-w_,-l_,0),(w_,-l_,0),(0,-l_,h_),(-w_,l_,0),(w_,l_,0),(0,l_,h_)],[],[(0,3,5,2),(1,2,5,4),(3,4,5),(0,2,1)]); o=bpy.data.objects.new('te',me); bpy.context.collection.objects.link(o); fin(o,m_); b_=o.modifiers.new('b','BEVEL'); b_.width=.05; b_.segments=4
        me=bpy.data.meshes.new('td'); me.from_pydata([(-.24,-l_-.012,0.02),(.24,-l_-.012,0.02),(0,-l_-.012,.5)],[],[(0,1,2)]); o=bpy.data.objects.new('td',me); bpy.context.collection.objects.link(o); fin(o,PO)
        cyl((0,-l_,h_*.75),.02,.75,PO,0)
    return f
ice,te,to=proto(P_ice),proto(P_tent(TE)),proto(P_tent(TO))
for me_,x,y,rz in((te,-3.3,Y0+12.4*DY,.5),(to,-4.2,Y0+12.65*DY,.2),(te,3.9,Y0+13.4*DY,-.5),(to,8,Y0+12.8*DY,-.3),(te,-9,Y0+13.6*DY,.4)): put(me_,x,y,1.05,rz); placed.append((x,y,.7))
scatter(rocks,30,SN0+.6,top_-1.8,.4,(.5,1.1)); scatter(ice,46,SN0+1,top_-1.6,.4,(.7,1.4))
# totora
for i in range(120):
    x=random.choice([-1,1])*random.uniform(2.0,14.8); y=random.uniform(1.2,2.6); o=tube([(x,y,-.3),(x+.03,y,.25),(x+random.uniform(-.1,.1),y,.6+random.random()*.3)],.022,QL)
# nevado
def peak(cx,cy,R,Ht,seed):
    n=110; u=np.linspace(-1,1,n); A,B=np.meshgrid(u,u); vs=[]
    for a_,b_ in zip(A.ravel(),B.ravel()):
        an=math.atan2(b_,a_); rr=math.hypot(a_,b_)
        q=max(abs(a_*.92+b_*.38),abs(-a_*.38+b_*.92))*.6+rr*.4
        z=max(0,1-q)**1.12; z+= .16*(1-abs(noise.noise((a_*2.6+seed,b_*2.6,1))*2))*min(1,rr*2.2)*max(0,1-rr) ; z+=.05*noise.noise((a_*8,b_*8+seed,4))*min(1,rr*3)
        vs.append((cx+a_*R,cy+b_*R,z*Ht))
    vs=[(x,y,z+SL*(y-1.14)-.45) for x,y,z in vs]; me=bpy.data.meshes.new('pk'); me.from_pydata(vs,[],[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(n-1) for i in range(n-1)]); o=bpy.data.objects.new('pk',me); bpy.context.collection.objects.link(o)
    m=mat('pk','#f6faff',.7,sss=.2,bump=(3,.5,.12)); nt=m.node_tree; ge=nt.nodes.new('ShaderNodeNewGeometry'); se=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(ge.outputs['Normal'],se.inputs[0]); r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.42; r.color_ramp.elements[0].color=(*lin('#7d7391'),1); r.color_ramp.elements[1].color=(*lin('#f6faff'),1); nt.links.new(se.outputs[2],r.inputs[0]); nt.links.new(r.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']); fin(o,m)
top=Y0+NP*DY
peak(-.2,top+.5,2.7,5.0,1); peak(-3.7,top+.7,2.5,3.2,5); peak(3.6,top+.6,2.6,3.7,9); peak(-8,top+.6,3.1,4.0,13); peak(8.2,top+.5,3.0,3.4,17); peak(-12.500,top+.7,2.9,3.1,21); peak(12.800,top+.7,3.1,4.2,25)
# nubes a los lados
cy=SN0-.9
for x,y,z,sc in((-5.0,cy,1.4,.95),(5.1,cy+1.6,1.6,1.05),(-5.3,top-1.2,1.8,.9),(5.2,Y0+2.2*DY,2.2,.7),(-10,Y0+5*DY,2.2,1),(11,Y0+7*DY,2.2,1.1),(-12,Y0+9.500*DY,2,.9),(10.500,Y0+14*DY,2,1.1)): put(cloud,x,y,sc,0,dz=z)
# bandera en cumbre
# cámara
fv=Vector((0,math.cos(PIT),-math.sin(PIT))); vmin=.2
up=Vector((0,math.sin(PIT),math.cos(PIT))); mid=vmin+H/2
tgt=Vector((0,mid/ (math.sin(PIT)+SL*math.cos(PIT)),0)); tgt.z=(mid-tgt.y*math.sin(PIT))/math.cos(PIT)
cam(tgt-fv*60,tgt,ortho=H); bpy.context.scene.camera.data.clip_end=200
world('#dbeaf1',.72); l=bpy.data.lights.new('sol','SUN'); l.energy=2.7; l.angle=.25; l.color=lin('#fff0d6'); so=bpy.data.objects.new('sol',l); bpy.context.collection.objects.link(so); so.rotation_euler=(Vector((.62,.55,-.95))).to_track_quat('-Z','Y').to_euler()
out=[]
for a_,b_ in nodes:
    v=Vector((a_,b_,h(a_,b_))).dot(up); out.append((round(a_,3),round(H-(v-vmin),3)))
print('NODOS',json.dumps(out)); json.dump({'ancho':W,'alto':H,'paradas':out},open(os.path.join(SALIDA,'mapa.json'),'w'))
render('mapa.png')
