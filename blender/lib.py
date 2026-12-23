import bpy, math, random, os, sys
AQUI=os.path.dirname(os.path.abspath(__file__)); SALIDA=os.path.join(AQUI,'salida'); os.makedirs(SALIDA,exist_ok=True)
import numpy as np
from mathutils import Vector, Matrix, Euler
def reset(w,h,spp,transparent=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles
    try: # GPU de Apple si está disponible
        pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices()
        for d in pr.devices: d.use=d.type=='METAL'
        c.device='GPU'
    except Exception as e: print('CPU:',e)
    c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=6; c.transparent_max_bounces=8; c.caustics_reflective=False; c.caustics_refractive=False
    s.render.threads_mode='AUTO'; s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=transparent
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='Khronos PBR Neutral'
    return s
def world(col,st):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True
    b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(*lin(col),1); b.inputs[1].default_value=st
def lin(h):
    if not isinstance(h,str): return h
    h=h.lstrip('#'); v=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v)
def mat(name,col,rough=.5,sss=0,coat=0,metal=0,bump=None,sheen=0,vary=None,emit=0,trans=0):
    """bump=(scale,strength,distance) vary=(scale,col2)"""
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; p=nt.nodes['Principled BSDF']; I=p.inputs
    I['Base Color'].default_value=(*lin(col),1); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal
    I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.12
    I['Sheen Weight'].default_value=sheen; I['Sheen Roughness'].default_value=.4
    I['Transmission Weight'].default_value=trans
    if sss: I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=(.12,.06,.04); I['Subsurface Scale'].default_value=.5
    if emit: I['Emission Color'].default_value=(*lin(col),1); I['Emission Strength'].default_value=emit
    tc=nt.nodes.new('ShaderNodeTexCoord')
    if bump:
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=bump[0]; n.inputs['Detail'].default_value=6
        nt.links.new(tc.outputs['Object'],n.inputs['Vector'])
        b=nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=bump[1]; b.inputs['Distance'].default_value=bump[2]
        nt.links.new(n.outputs[0],b.inputs['Height']); nt.links.new(b.outputs[0],I['Normal'])
    if vary:
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=vary[0]; n.inputs['Detail'].default_value=4
        nt.links.new(tc.outputs['Object'],n.inputs['Vector'])
        r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].position=.65
        r.color_ramp.elements[0].color=(*lin(col),1); r.color_ramp.elements[1].color=(*lin(vary[1]),1)
        nt.links.new(n.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],I['Base Color'])
    return m
def fin(o,m=None,smooth=True,sub=0):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if smooth and o.type=='MESH': o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    if sub: x=o.modifiers.new('s','SUBSURF'); x.levels=sub; x.render_levels=sub
    return o
def ball(p,r,m,rot=(0,0,0),seg=40):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,location=p,rotation=rot)
    o=bpy.context.object; o.scale=(r,r,r) if not hasattr(r,'__len__') else r; return fin(o,m)
def cube(p,s,m,bev=.06,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=rot); o=bpy.context.object; o.scale=s
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=5; return fin(o,m)
def cyl(p,r,h,m,bev=.03,rot=(0,0,0),r2=None,v=64):
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r if r2 is None else r2,depth=h,location=p,rotation=rot); o=bpy.context.object
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'
    return fin(o,m)
def tube(pts,r,m,cyclic=False,radii=None):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=8; c.use_fill_caps=True; c.resolution_u=16
    s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for i,(b,p) in enumerate(zip(s.bezier_points,pts)):
        b.co=p; b.handle_left_type=b.handle_right_type='AUTO'; b.radius=radii[i] if radii else 1
    s.use_cyclic_u=cyclic; o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); c.materials.append(m); return o
def text(t,p,size,ext,bev,m,rot=(math.pi/2,0,0),font=None):
    c=bpy.data.curves.new('x','FONT'); c.body=t; c.size=size; c.extrude=ext; c.bevel_depth=bev; c.bevel_resolution=5; c.align_x='CENTER'; c.align_y='CENTER'
    if font: c.font=bpy.data.fonts.load(font)
    o=bpy.data.objects.new('x',c); bpy.context.collection.objects.link(o); o.location=p; o.rotation_euler=rot; c.materials.append(m); return o
def area(p,target,size,power,col='#ffffff'):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=lin(col); o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o)
    o.location=p; o.rotation_euler=(Vector(target)-Vector(p)).to_track_quat('-Z','Y').to_euler(); return o
def cam(p,target,lens=60,ortho=None):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=p
    o.rotation_euler=(Vector(target)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    else: c.lens=lens
    bpy.context.scene.camera=o; return o
def render(nombre):
    bpy.context.scene.render.filepath=os.path.join(SALIDA,nombre); bpy.ops.render.render(write_still=True)
