import sys; sys.path.insert(0,'/home/claude/b')
from lib import *
import icons
from icons import M
def disco(c,k):
    icons.M(); ST=mat('pi','#b3a59c',.9,bump=(6,.9,.07),vary=(4,'#8d8088')); C=mat('c',c,.62,coat=.12,bump=(9,.25,.02)); K=mat('k',k,.4,coat=.5)
    cyl((0,0,-.3),1.2,.42,ST,.12,v=11); cyl((0,0,.02),1.06,.36,K,.09); cyl((0,0,.2),1.0,.14,C,.05)
    bpy.ops.mesh.primitive_torus_add(location=(0,0,.27),major_radius=.9,minor_radius=.055,major_segments=80,minor_segments=16); fin(bpy.context.object,icons.GO if c!='#aaa1a6' else ST)
def estrella():
    icons.M(); v=[];n=5
    for z in(-.16,.16):
        for i in range(10): r=1.0 if i%2==0 else .5; a=math.pi/2+i*math.pi/5; v.append((r*math.cos(a),z,r*math.sin(a)))
    v+=[(0,-.42,0),(0,.42,0)]; f=[]
    for i in range(10): j=(i+1)%10; f+=[(i,j,10+j,10+i),(20,j,i),(21,10+i,10+j)]
    me=bpy.data.meshes.new('s'); me.from_pydata(v,[],f); o=bpy.data.objects.new('s',me); bpy.context.collection.objects.link(o); import bmesh; b=bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(me); me.materials.append(mat('oro2','#ffb51f',.3,coat=.8,sss=.1)); x=o.modifiers.new('b','BEVEL'); x.width=.09; x.segments=5; o.data.polygons.foreach_set('use_smooth',[False]*len(f))
def nube():
    CL=mat('nube','#ffffff',.95,sss=.5)
    for q,r in(((0,0,0),.75),((.75,.05,-.08),.55),((-.75,0,-.1),.55),((1.3,0,-.2),.35),((-1.25,0,-.2),.33),((.3,.1,.35),.5)): ball(q,r,CL,seg=48)
L={'d_tq':lambda:disco('#17a9b3','#0a6d76'),'d_mg':lambda:disco('#e8387b','#9c0f43'),'d_mo':lambda:disco('#9350ab','#522062'),'d_no':lambda:disco('#aaa1a6','#7d7379'),'estrella':estrella,'nube':nube}
for n,f in list(L.items())[:4]:
    w=320; reset(w,w,56); f(); world('#dff3f5',.8); area((-3,-4,5),(0,0,0),2.2,330,'#fff0d8'); area((4,-2,1),(0,0,0),3,110,'#bfe9ff'); area((1,4,4),(0,0,0),2,60 if n[:2]=='d_' else 200,'#ffd9e6')
    if n[:2]=='d_': cam((0,-6.4,7.0),(0,0,-.1),lens=92)
    else: cam((.0 if n=='nube' else -1.6,-8.6,1.6),(0,0,0),lens=78)
    render(f'/home/claude/out/{n}.png')
