import sys; sys.path.insert(0,'/home/claude/b')
from lib import *
def textile(n=512):
    # manta andina: franjas + rombos escalonados, trama tejida
    pal=[lin(c) for c in ('#d81b60','#ffb300','#0b7a86','#fff3df','#5e1747','#f4511e')]
    im=np.zeros((n,n,4),'f4'); im[...,3]=1
    cell=n//64
    for j in range(64):
        for i in range(64):
            b=j%32; c=0
            if b in(0,1,14,15): c=3
            elif b in(2,13): c=1
            elif 3<=b<=12:
                u=abs((i%10)-4.5); v=abs(b-7.5); d=u+v
                c=2 if d>5.2 else (1 if d>3.6 else (4 if d>2 else 3))
            elif b in(16,17,30,31): c=4
            elif b in(18,29): c=5
            else: c=0 if (i//2+b//2)%4 else 1
            im[j*cell:(j+1)*cell,i*cell:(i+1)*cell,:3]=pal[c]
    img=bpy.data.images.new('tx',n,n); img.pixels.foreach_set(im.ravel()); img.pack(); return img
def cloth():
    m=mat('manta','#d81b60',.85,sheen=.5); nt=m.node_tree; p=nt.nodes['Principled BSDF']
    t=nt.nodes.new('ShaderNodeTexImage'); t.image=textile(); nt.links.new(t.outputs[0],p.inputs['Base Color'])
    uv=nt.nodes.new('ShaderNodeUVMap'); nt.links.new(uv.outputs[0],t.inputs[0])
    w=nt.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value=22; w.inputs['Distortion'].default_value=.6; nt.links.new(uv.outputs[0],w.inputs[0])
    b=nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.5; b.inputs['Distance'].default_value=.012
    nt.links.new(w.outputs[0],b.inputs['Height']); nt.links.new(b.outputs[0],p.inputs['Normal']); return m
def fib(n):
    for i in range(n):
        z=1-2*(i+.5)/n; r=math.sqrt(1-z*z); a=i*2.399963; yield Vector((r*math.cos(a),r*math.sin(a),z))
def wool(blobs,m,seed=1,vox=.022):
    random.seed(seed); import bmesh; bm=bmesh.new()
    for (c,rad,n,rr) in blobs:
        bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1,matrix=Matrix.Translation(c)@Matrix.Diagonal((*[x*.97 for x in rad],1)))
        for d in fib(n):
            d=(d+Vector([random.uniform(-.06,.06) for _ in range(3)])).normalized()
            p=Vector(c)+Vector((d.x*rad[0],d.y*rad[1],d.z*rad[2])); r=rr*random.uniform(.8,1.2)
            bmesh.ops.create_icosphere(bm,subdivisions=2,radius=r,matrix=Matrix.Translation(p))
    me=bpy.data.meshes.new('wool'); bm.to_mesh(me); o=bpy.data.objects.new('wool',me); bpy.context.collection.objects.link(o)
    x=o.modifiers.new('r','REMESH'); x.mode='VOXEL'; x.voxel_size=vox; x.use_smooth_shade=True
    s=o.modifiers.new('s','SMOOTH'); s.factor=.5; s.iterations=3
    me.materials.append(m); return o
def build(pose):
    W=mat('lana','#fff1dc',.95,sss=.35,sheen=.6,bump=(34,.55,.02),vary=(2.2,'#ffe3c2'))
    S=mat('piel','#f3c9a0',.6,sss=.3,bump=(60,.12,.01)); H=mat('casco','#4a2a35',.35,coat=.4)
    E=mat('ojo','#1b0f1c',.06,coat=1); WH=mat('brillo','#ffffff',.2,emit=1.2); PK=mat('rosa','#ff8fa8',.6,sss=.3); 
    MG=mat('borla','#d81b60',.9,sheen=.6,bump=(40,.8,.03)); G=mat('oro','#ffb92e',.24,metal=1,bump=(30,.08,.01)); TQ=mat('turq','#0b8a96',.8,sheen=.5,bump=(40,.8,.03))
    hop=.0; hz=0; hy=0; tilt=0; earz=0
    if pose=='feliz': hop=.35; tilt=.0
    if pose=='triste': hz=-.28; hy=-.12; 
    # patas
    for i,(x,y) in enumerate([(-.34,-.42),(.34,-.42),(-.34,.45),(.34,.45)]):
        dx=dy=0
        if pose=='feliz': dy=-.22 if y<0 else .25
        top=(x,y,.75); foot=(x+dx*1.0,y+dy,.17+(.12 if pose=='feliz' else 0))
        tube([top,((x+foot[0])/2,(y+foot[1])/2,.45),foot],.155,S,radii=[1.15,1,.95])
        ball((foot[0],foot[1]-.03,foot[2]-.07),(.18,.2,.12),H)
    hx=.0; head=Vector((hx,-.78+hy,2.52+hz))
    B=[((0,.02,1.08),(.62,.8,.55),230,.135),((0,-.55+hy*.3,1.45),(.38,.36,.42),90,.12),((0,-.64+hy*.7,1.9+hz*.6),(.31,.3,.42),80,.11),
       ((0,.86,1.3),(.17,.2,.2),26,.09)]
    wool(B,W)
    # cabeza
    parts=[]
    def P(o): parts.append(o); return o
    P(ball(head,(.4,.38,.38),S,seg=64))
    P(ball(head+Vector((0,-.32,-.11)),(.235,.23,.18),mat('hocico','#ffe2c4',.6,sss=.3),seg=48))
    nz=head+Vector((0,-.54,-.045))
    P(ball(nz,(.085,.045,.05),mat('nariz','#7a3b4a',.3,coat=.6)))
    y=-.535
    if pose=='triste': P(tube([head+Vector((-.08,-.515,-.2)),head+Vector((0,-.54,-.165)),head+Vector((.08,-.515,-.2))],.013,H))
    elif pose=='feliz':
        P(ball(head+Vector((0,-.475,-.2)),(.115,.06,.07),mat('boca','#7d1636',.5),rot=(.5,0,0))); P(ball(head+Vector((0,-.5,-.235)),(.075,.04,.035),PK,rot=(.5,0,0)))
    elif pose=='piensa': P(tube([head+Vector((-.03,-.545,-.165)),head+Vector((.03,-.545,-.16)),head+Vector((.08,-.52,-.135))],.013,H))
    else: P(tube([head+Vector((-.09,-.512,-.14)),head+Vector((-.045,-.54,-.175)),head+Vector((0,-.55,-.155)),head+Vector((.045,-.54,-.175)),head+Vector((.09,-.512,-.14))],.013,H))
    for s in(-1,1):
        e=head+Vector((s*.215,-.305,.07))
        if pose=='feliz': P(tube([head+Vector((x,-.385*math.sqrt(1-(x/.4)**2-(z/.38)**2)-.004,z)) for x,z in((s*.12,.05),(s*.15,.105),(s*.2,.125),(s*.25,.1),(s*.275,.04))],.021,E))
        elif pose=='parpadeo': P(tube([head+Vector((x,-.385*math.sqrt(1-(x/.4)**2-(z/.38)**2)-.004,z)) for x,z in((s*.11,.085),(s*.15,.05),(s*.2,.04),(s*.25,.055),(s*.28,.09))],.019,E))
        else:
            P(ball(e,(.092,.06,.12),E,rot=(0,0,s*.45),seg=48))
            g=Vector((0,0,.03)) if pose=='piensa' else Vector((0,0,0))
            P(ball(e+Vector((-.025,-.062,.045))+g,.028,WH)); P(ball(e+Vector((.03,-.058,-.035)),.013,WH))
            if pose=='triste': P(tube([e+Vector((-.08*s,-.05,.19)),e+Vector((.06*s,-.03,.13))],.018,H))
            if pose=='piensa': P(tube([e+Vector((-.07,-.05,.15+(.05 if s>0 else 0))),e+Vector((.07,-.05,.16+(.04 if s>0 else 0)))],.018,H))
        P(ball(head+Vector((s*.29,-.27,-.07)),(.07,.03,.045),PK,rot=(0,0,s*.75)))
        # orejas banana
        a=head+Vector((s*.21,.03,.28))
        if pose=='triste': q=[a,a+Vector((s*.24,0,.12)),a+Vector((s*.42,0,-.02)),a+Vector((s*.5,0,-.2))]
        else: q=[a,a+Vector((s*.09,0,.2)),a+Vector((s*.1,0,.4)),a+Vector((s*.0,-.02,.56))]
        P(tube(q,.1,S,radii=[1,1.15,.85,.25])); P(tube([v+Vector((-s*.005,-.062,.0)) for v in q[:-1]]+[q[-1]+Vector((0,-.03,-.06))],.055,PK,radii=[.7,1,.8,.15]))
        P(ball(q[-1],.026,S))
        t=q[1]+Vector((s*.13,-.03,-.03)); P(ball(t,.075,MG if s<0 else TQ)); P(ball(t+Vector((s*.01,0,-.1)),.055,TQ if s<0 else MG))
    P(wool([(head+Vector((0,.06,.31)),(.25,.25,.16),46,.1),(head+Vector((0,.2,.05)),(.33,.24,.32),60,.1)],W,3,.02))
    piv=bpy.data.objects.new('piv',None); bpy.context.collection.objects.link(piv); piv.location=head+Vector((0,.15,-.3)); bpy.context.view_layer.update()
    piv.scale=(1,1,1)
    for o in parts: o.parent=piv; o.matrix_parent_inverse=piv.matrix_world.inverted()
    piv.rotation_euler={'feliz':(-.12,.08,-.32),'triste':(.2,0,-.3),'piensa':(-.1,.16,.3)}.get(pose,(0,-.08,-.34))
    piv.scale=(1.14,)*3
    # manta
    N=48; vs=[];uv=[];fs=[]
    for j in range(N+1):
        for i in range(N+1):
            u=i/N; v=j/N; a=(u-.5)*math.radians(205); yy=(v-.5)*.82; k=math.sqrt(max(0,1-(yy/.98)**2))
            r=1+.012*math.sin(v*9+u*20)
            vs.append((math.sin(a)*.78*k*r,.1+yy,1.08+math.cos(a)*.72*k*r)); uv.append((u*1.5,v*1.0))
    for j in range(N):
        for i in range(N): a=j*(N+1)+i; fs.append((a,a+1,a+N+2,a+N+1))
    me=bpy.data.meshes.new('m'); me.from_pydata(vs,[],fs); L=me.uv_layers.new()
    for l in me.loops: L.data[l.index].uv=uv[l.vertex_index]
    o=bpy.data.objects.new('m',me); bpy.context.collection.objects.link(o); fin(o,cloth()); x=o.modifiers.new('so','SOLIDIFY'); x.thickness=.045; x.offset=1
    for s in(-1,1):
        for k in range(9):
            yy=-.36+k*.09; a=math.radians(102.5); kk=math.sqrt(1-(yy/.98)**2); p=Vector((s*math.sin(a)*.8*kk,.1+yy,1.08+math.cos(a)*.72*kk))
            ball(p,.045,[MG,TQ,G][k%3]); 
    # collar con medalla lambda
    c=Vector((0,-.62+hy*.5,1.62+hz*.35)); pts=[c+Vector((math.cos(t)*.45,math.sin(t)*.43-.02,-.07*math.sin(-t)*-1)) for t in np.linspace(0,2*math.pi,14)[:-1]]
    tube(pts,.05,MG,True)
    mp=c+Vector((0,-.52,-.2)); r=(math.pi/2-.12,0,0)
    cyl(mp,.2,.06,G,.02,rot=r); cyl(mp+Vector((0,-.02,0)),.155,.05,mat('esm','#0b6f7a',.25,coat=1),.015,rot=r)
    text('λ',mp+Vector((0,-.055,.0)),.3,.012,.008,G,rot=r)
    return hop
def shoot(pose,res,spp,out,ang=.5):
    reset(res,int(res*1.2),spp); hop=build(pose)
    root=bpy.data.objects.new('root',None); bpy.context.collection.objects.link(root)
    for o in list(bpy.data.objects):
        if o.parent is None and o is not root: o.parent=root
    root.rotation_euler=(0,0,ang if pose!='piensa' else -ang); root.location=(0,0,hop)
    world('#cfeef2',.55); area((-3.2,-4,5.5),(0,0,1.5),2.6,430,'#fff0d8'); area((4,-2.5,2.5),(0,0,1.4),3,130,'#bfe9ff'); area((1.5,4,4.5),(0,0,1.8),2,360,'#ffd9e6')
    cam((0,-10.5,2.55),(0,0,1.72+hop*.5),lens=88); render(out)
if __name__=='__main__':
    for p in sys.argv[3].split(','): shoot(p,int(sys.argv[1]),int(sys.argv[2]),f'/home/claude/out/llama-{p}.png')
