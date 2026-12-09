import bpy, math, os, random
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT = os.path.join(ROOT, 'public', 'images')
os.makedirs(OUT, exist_ok=True)
random.seed(11)

FOREST = (0.055, 0.13, 0.095, 1)
FOREST_DARK = (0.018, 0.032, 0.027, 1)
GOLD = (0.84, 0.67, 0.38, 1)
CREAM = (0.91, 0.88, 0.80, 1)
COFFEE = (0.25, 0.12, 0.065, 1)
GREEN_BEAN = (0.52, 0.61, 0.39, 1)
RED = (0.55, 0.035, 0.025, 1)


def clean():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 900
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'JPEG'
    scene.render.image_settings.quality = 92
    scene.render.film_transparent = False
    scene.render.image_settings.color_mode = 'RGB'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    if scene.world is None:
        scene.world = bpy.data.worlds.new('Mizizi World')
    scene.world.color = (0.006, 0.011, 0.009)
    return scene


def mat(name, color, rough=0.5, metallic=0.0, transmission=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = color
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metallic
    if 'Transmission Weight' in bsdf.inputs:
        bsdf.inputs['Transmission Weight'].default_value = transmission
    return m


def assign(obj, material):
    if obj and hasattr(obj.data, 'materials'):
        obj.data.materials.clear()
        obj.data.materials.append(material)


def smooth(obj):
    if obj and obj.type == 'MESH':
        for p in obj.data.polygons:
            p.use_smooth = True


def look_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()


def camera(location=(3.6, -5.8, 2.5), target=(0, 0, 0.8), lens=55):
    bpy.ops.object.camera_add(location=location)
    cam = bpy.context.object
    cam.data.lens = lens
    cam.data.dof.use_dof = True
    cam.data.dof.focus_distance = (Vector(location) - Vector(target)).length
    cam.data.dof.aperture_fstop = 2.4
    look_at(cam, target)
    bpy.context.scene.camera = cam
    return cam


def light(name, location, energy, color, size=4.0, kind='AREA'):
    data = bpy.data.lights.new(name, type=kind)
    data.energy = energy
    data.color = color
    if kind == 'AREA': data.shape = 'DISK'; data.size = size
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    look_at(obj, (0, 0, 0.6))
    return obj


def base_lighting(warm=False):
    light('Key', (3.4, -3.6, 5.2), 1050 if warm else 850, (1.0, 0.72, 0.46) if warm else (0.92, 0.96, 0.82), 3.2)
    light('Rim', (-3.4, 1.2, 3.8), 980, (0.38, 0.65, 0.45), 2.7)
    light('Fill', (0.0, -1.0, 1.5), 260, (1.0, 0.86, 0.62), 4.0)


def floor_plane():
    m = mat('Floor', (0.018, 0.026, 0.022, 1), 0.68)
    bpy.ops.mesh.primitive_plane_add(size=16, location=(0, 0, -0.03))
    obj = bpy.context.object
    assign(obj, m)
    return obj


def import_glb(path, scale=1.0, location=(0,0,0), rotation=(0,0,0)):
    before = set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, path))
    objs = [o for o in bpy.context.scene.objects if o not in before]
    root = bpy.data.objects.new(os.path.basename(path) + '_root', None)
    bpy.context.collection.objects.link(root)
    for obj in objs:
        obj.parent = root
    root.scale = (scale, scale, scale)
    root.location = location
    root.rotation_euler = rotation
    return root, objs


def bean(location=(0,0,0), scale=1.0, rotation=(0,0,0), color=COFFEE):
    bodymat = mat('Roasted bean', color, 0.48)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, location=location, rotation=rotation)
    obj = bpy.context.object
    obj.scale = (0.24*scale, 0.15*scale, 0.34*scale)
    assign(obj, bodymat); smooth(obj)
    curve = bpy.data.curves.new('bean seam', 'CURVE')
    curve.dimensions = '3D'; curve.bevel_depth = 0.012*scale; curve.bevel_resolution = 3
    spline = curve.splines.new('BEZIER'); spline.bezier_points.add(3)
    pts=[(0,0.15*scale,-0.27*scale),(0.035*scale,0.16*scale,-0.04*scale),(-0.025*scale,0.155*scale,0.13*scale),(0,0.145*scale,0.28*scale)]
    for bp,co in zip(spline.bezier_points,pts): bp.co=co; bp.handle_left_type='AUTO'; bp.handle_right_type='AUTO'
    seam = bpy.data.objects.new('bean seam', curve); bpy.context.collection.objects.link(seam)
    seam.location=location; seam.rotation_euler=rotation; seam.data.materials.append(mat('Seam',(0.07,0.025,0.012,1),.7))
    return obj


def cherry_shell(name, upper=True, location=(0,0,0), rotation=(0,0,0), radius=0.46):
    rings, segs = 12, 48
    verts=[]; faces=[]
    theta_max=math.pi/2
    for r in range(rings+1):
        theta=(r/rings)*theta_max
        if not upper: theta=math.pi-theta
        for s in range(segs):
            phi=(s/segs)*math.pi*2
            verts.append((radius*math.sin(theta)*math.cos(phi), radius*math.sin(theta)*math.sin(phi), radius*math.cos(theta)))
    for r in range(rings):
        for s in range(segs):
            a=r*segs+s; b=r*segs+(s+1)%segs; c=(r+1)*segs+(s+1)%segs; d=(r+1)*segs+s
            faces.append((a,b,c,d))
    mesh=bpy.data.meshes.new(name); mesh.from_pydata(verts,[],faces); mesh.update()
    obj=bpy.data.objects.new(name,mesh); bpy.context.collection.objects.link(obj)
    obj.location=location; obj.rotation_euler=rotation
    assign(obj, mat('Cherry skin', RED, .28)); smooth(obj)
    solid=obj.modifiers.new('skin thickness','SOLIDIFY'); solid.thickness=.018
    return obj


def add_text(text, location, size, material, extrude=.01, align='CENTER'):
    curve=bpy.data.curves.new('label','FONT'); curve.body=text; curve.align_x=align; curve.align_y='CENTER'; curve.size=size; curve.extrude=extrude; curve.bevel_depth=.002
    obj=bpy.data.objects.new('label',curve); bpy.context.collection.objects.link(obj); obj.location=location; obj.rotation_euler=(math.pi/2,0,0); obj.data.materials.append(material)
    return obj


def save_render(name, scene):
    scene.render.filepath=os.path.join(OUT,name)
    bpy.ops.render.render(write_still=True)
    print('rendered', scene.render.filepath)


def save_blend(name):
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'assets','blender',name))


def scene_origin():
    scene=clean(); base_lighting(False); floor_plane()
    root,objs=import_glb('assets/downloads/plant/potted-coffee-plant.glb',1.35,(0,0.15,-0.55),(0,0,-0.32))
    camera((3.0,-4.6,2.2),(0,0,0.65),58)
    save_render('story-plant.jpg',scene)
    camera((1.1,-2.1,1.18),(0.18,0.1,0.85),72)
    save_render('gallery-cherry.jpg',scene)
    save_blend('coffee-plant/origin-study.blend')


def scene_cherry():
    scene=clean(); base_lighting(False); floor_plane()
    top=cherry_shell('upper skin',True,(0,0.08,0.82),(math.radians(16),0,math.radians(-18)))
    bottom=cherry_shell('lower skin',False,(0,-0.08,0.74),(math.radians(-14),0,math.radians(18)))
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, location=(0,0,0.72))
    pulp=bpy.context.object; pulp.scale=(.34,.34,.3); assign(pulp,mat('Pulp',(0.9,.48,.25,1),.2,0,0.15)); smooth(pulp)
    bean((-.11,.02,.74),.72,(.6,0,-.4),GREEN_BEAN)
    bean((.13,.01,.76),.72,(.5,0,.55),GREEN_BEAN)
    camera((1.55,-2.45,1.42),(0,0,.74),68)
    save_render('gallery-transformation.jpg',scene)
    save_blend('coffee-cherry/cherry-transformation.blend')


def scene_roast():
    scene=clean(); base_lighting(True); floor_plane()
    import_glb('assets/downloads/roasting/drum-coffee-roaster.glb',1.05,(-.25,.15,0),(0,0,.1))
    for i in range(18):
        bean((random.uniform(-.7,.8),random.uniform(-.4,.35),random.uniform(.65,1.6)),random.uniform(.5,.8),(random.random()*3,random.random()*3,random.random()*3))
    camera((3.0,-4.8,2.2),(0,0,.9),58)
    save_render('gallery-roast.jpg',scene)
    save_blend('roasting/roasting-study.blend')


def scene_grinder():
    scene=clean(); base_lighting(True); floor_plane()
    import_glb('assets/downloads/grinder/coffee-grinder.glb',2.25,(0,0,0),(0,0,-.18))
    for i in range(7): bean((-0.45+i*.11,-.15+random.uniform(-.08,.08),.95+random.uniform(.05,.5)),.48,(random.random()*3,random.random()*3,random.random()*3))
    camera((2.1,-3.25,1.75),(0,0,.72),64)
    save_render('gallery-grind.jpg',scene)
    save_blend('grinder/grinding-study.blend')


def scene_espresso():
    scene=clean(); base_lighting(True); floor_plane()
    steel=mat('Blackened steel',(0.035,.042,.04,1),.32,.72)
    chrome=mat('Chrome',(0.48,.5,.48,1),.18,.9)
    ceramic=mat('Ceramic',(0.9,.86,.75,1),.26)
    coffee=mat('Crema',(0.54,.24,.075,1),.32)
    bpy.ops.mesh.primitive_cube_add(location=(0,.18,1.0)); machine=bpy.context.object; machine.scale=(.75,.42,.62); assign(machine,steel); bevel=machine.modifiers.new('soft edges','BEVEL'); bevel.width=.07; bevel.segments=4
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.2, depth=.5, location=(0,-.32,.82), rotation=(math.pi/2,0,0)); pf=bpy.context.object; assign(pf,chrome); smooth(pf)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.045, depth=.62, location=(0,-.72,.82), rotation=(math.pi/2,0,0)); handle=bpy.context.object; assign(handle,mat('Walnut',(.16,.055,.022,1),.42)); smooth(handle)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.32, depth=.42, location=(0,-.74,.22)); cup=bpy.context.object; cup.scale=(1,1,.82); assign(cup,ceramic); smooth(cup)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.285, depth=.014, location=(0,-.74,.43)); surf=bpy.context.object; assign(surf,coffee); smooth(surf)
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=.022, depth=.5, location=(0,-.68,.66)); stream=bpy.context.object; assign(stream,mat('Espresso stream',(.24,.065,.012,1),.18)); smooth(stream)
    camera((1.85,-3.0,1.4),(0,-.45,.55),66)
    save_render('gallery-espresso.jpg',scene)
    save_render('gallery-pour.jpg',scene)
    save_blend('espresso/espresso-study.blend')


def scene_product():
    scene=clean(); base_lighting(True); floor_plane()
    root,objs=import_glb('assets/downloads/packaging/blank-coffee-bag.glb',.72,(0,.1,.72),(0,0,.12))
    forest=mat('Mizizi forest',FOREST,.5)
    for obj in objs:
        if obj.type=='MESH': assign(obj,forest); smooth(obj)
    gold=mat('Gold foil',GOLD,.24,.72)
    add_text('MIZIZI',(0,-.255,1.16),.26,gold,.008)
    add_text('KENYAN SPECIALTY COFFEE',(0,-.258,.94),.045,gold,.004)
    for i in range(14):
        a=i/14*math.pi*2; r=.72+(i%3)*.12
        bean((math.cos(a)*r,math.sin(a)*r*.55,-.0),random.uniform(.55,.8),(random.random()*3,random.random()*3,random.random()*3))
    camera((2.35,-4.0,1.9),(0,0,.78),60)
    save_render('gallery-product.jpg',scene)
    scene.render.resolution_x=1200; scene.render.resolution_y=630
    save_render('og-image.jpg',scene)
    save_blend('packaging/mizizi-packaging.blend')


def main():
    scene_origin()
    scene_cherry()
    scene_roast()
    scene_grinder()
    scene_espresso()
    scene_product()

if __name__ == '__main__':
    main()
