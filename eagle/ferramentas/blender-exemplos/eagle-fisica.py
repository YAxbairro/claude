# Teste Eagle: letras e blocos com física real (rigid body) + render Cycles. Só código.
import bpy, math, random, sys
from mathutils import Vector
random.seed(7)
OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/frames/'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.frame_start, sc.frame_end = 1, 96; sc.render.fps = 24
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24; sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = 960, 540
sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
# mundo branco-papel
w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.93, 0.91, 0.87, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.7
def mat(nome, cor, rug=0.35, coat=0.0):
    m = bpy.data.materials.new(nome); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*cor, 1); b.inputs['Roughness'].default_value = rug
    b.inputs['Coat Weight'].default_value = coat; return m
preto = mat('preto', (0.012, 0.012, 0.014), 0.3, 0.6); laranja = mat('laranja', (0.9, 0.18, 0.04), 0.35, 0.4)
chao_m = mat('chao', (0.85, 0.82, 0.77), 0.8)
# chão (passivo)
bpy.ops.mesh.primitive_plane_add(size=60); chao = bpy.context.object; chao.data.materials.append(chao_m)
bpy.ops.rigidbody.object_add(); chao.rigid_body.type = 'PASSIVE'; chao.rigid_body.friction = 0.8
# letras EAGLE, cada uma um corpo rígido
x0 = -3.6
for i, ch in enumerate('EAGLE'):
    bpy.ops.object.text_add(location=(x0 + i*1.75, 0, 0)); t = bpy.context.object
    t.data.body = ch; t.data.extrude = 0.22; t.data.size = 2.2; t.data.align_x = 'CENTER'
    t.data.bevel_depth = 0.02; t.rotation_euler = (math.radians(90), 0, 0)
    bpy.ops.object.convert(target='MESH'); t = bpy.context.object
    bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
    t.location.z = 4.5 + i*0.9; t.rotation_euler.y = math.radians(random.uniform(-25, 25))
    t.data.materials.append(preto)
    bpy.ops.rigidbody.object_add(); t.rigid_body.collision_shape = 'CONVEX_HULL'; t.rigid_body.mass = 2; t.rigid_body.restitution = 0.25
# blocos laranja que caem primeiro
for j in range(14):
    bpy.ops.mesh.primitive_cube_add(size=0.5, location=(random.uniform(-4.5, 4.5), random.uniform(-1.2, 1.5), 2 + random.uniform(0, 3)))
    c = bpy.context.object; c.rotation_euler = [random.uniform(0, 3) for _ in range(3)]
    bev = c.modifiers.new('b', 'BEVEL'); bev.width = 0.05; bev.segments = 3
    c.data.materials.append(laranja if j % 3 else preto)
    bpy.ops.rigidbody.object_add(); c.rigid_body.restitution = 0.35
sc.rigidbody_world.point_cache.frame_end = 96
# luz: área grande à esquerda + contraluz
bpy.ops.object.light_add(type='AREA', location=(-6, -6, 9)); L = bpy.context.object; L.data.energy = 2600; L.data.size = 6
L.rotation_euler = (math.radians(40), 0, math.radians(-40))
bpy.ops.object.light_add(type='AREA', location=(5, 6, 4)); L2 = bpy.context.object; L2.data.energy = 900; L2.data.size = 4
L2.rotation_euler = (math.radians(-60), 0, math.radians(140))
# câmara com foco raso e um empurrão lento
bpy.ops.object.camera_add(location=(0, -13, 3.2)); cam = bpy.context.object; sc.camera = cam
cam.data.lens = 50; cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 2.8
alvo = bpy.data.objects.new('alvo', None); sc.collection.objects.link(alvo); alvo.location = (0, 0, 1.0)
tr = cam.constraints.new('TRACK_TO'); tr.target = alvo; cam.data.dof.focus_object = alvo
cam.location = (0.8, -14, 3.4); cam.keyframe_insert('location', frame=1)
cam.location = (-0.4, -11, 2.6); cam.keyframe_insert('location', frame=96)
bpy.ops.ptcache.bake_all(bake=True)
bpy.ops.render.render(animation=True)
print('OK')
