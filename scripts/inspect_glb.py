import bpy, sys, os, json, math
from mathutils import Vector
base='assets/downloads'
rows=[]
for root,_,files in os.walk(base):
  for f in files:
    if not f.endswith('.glb'): continue
    path=os.path.join(root,f)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    try:
      bpy.ops.import_scene.gltf(filepath=path)
      mins=[1e9]*3; maxs=[-1e9]*3; count=0
      for obj in bpy.context.scene.objects:
        if obj.type!='MESH': continue
        count+=1
        for c in obj.bound_box:
          v=obj.matrix_world @ Vector(c)
          for i in range(3): mins[i]=min(mins[i],v[i]); maxs[i]=max(maxs[i],v[i])
      dims=[round(maxs[i]-mins[i],4) for i in range(3)] if count else []
      rows.append({'file':path,'meshes':count,'dims_xyz':dims,'min':[round(x,3) for x in mins],'max':[round(x,3) for x in maxs],'objects':len(bpy.context.scene.objects)})
    except Exception as e:
      rows.append({'file':path,'error':str(e)})
print(json.dumps(rows,indent=2))
