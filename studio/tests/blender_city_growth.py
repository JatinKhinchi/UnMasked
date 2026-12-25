"""Blender (bpy) test: procedural settlement that GROWS over frames (buildings rise one by one) -> renders 3 stills."""
import bpy, random, math, sys


def mat(name, col):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = tuple(col) + (1,); b.inputs['Roughness'].default_value = 0.9; return m

random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.frame_start, sc.frame_end = 1, 90
sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.cycles.device = 'CPU'
w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (.55, .65, .8, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.6; sc.world = w
sc.view_settings.view_transform = 'Standard'
sc.render.resolution_x, sc.render.resolution_y = 640, 360
bpy.ops.mesh.primitive_plane_add(size=60); g = bpy.context.object
g.data.materials.append(mat('g', (.18, .24, .1)))
cols = [(.75, .6, .4), (.8, .7, .55), (.6, .35, .25), (.85, .8, .7)]
for i in range(40):
    x, y = random.uniform(-10, 10), random.uniform(-10, 10); h = random.uniform(.8, 3); w = random.uniform(.8, 1.6)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, 0)); o = bpy.context.object; o.scale = (w, w, 0.01)
    o.data.materials.append(mat(f'm{i}', random.choice(cols)))
    t0 = 1 + i * 2
    for f, s, z in ((t0, 0.01, 0), (t0 + 12, h, h / 2)):
        o.scale[2] = s; o.location[2] = z; o.keyframe_insert('scale', frame=f); o.keyframe_insert('location', frame=f)
bpy.ops.object.light_add(type='SUN', location=(5, -5, 10)); bpy.context.object.data.energy = 4; bpy.context.object.rotation_euler = (math.radians(50), 0, math.radians(30))
bpy.ops.object.camera_add(location=(18, -18, 14)); cam = bpy.context.object; cam.rotation_euler = (math.radians(60), 0, math.radians(45)); sc.camera = cam
for f in (10, 45, 90):
    sc.frame_set(f); sc.render.filepath = f'tests/out/blender_f{f}.png'; bpy.ops.render.render(write_still=True)
print('BLENDER_OK', bpy.app.version_string)
