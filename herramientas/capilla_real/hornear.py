import sys,time;exec(open('modelo.py').read());QUE=sys.argv[-1]
# mallas separadas: afuera y adentro, con su propio mapa
def sub(o,k,n):
    m=o.data.copy();b=bmesh.new();b.from_mesh(m);bmesh.ops.delete(b,geom=[f for f in b.faces if f.material_index!=k],context='FACES');bmesh.ops.triangulate(b,faces=b.faces);b.to_mesh(m);b.free();q=bpy.data.objects.new(n,m);S.collection.objects.link(q);return q
af,ad=sub(fuera,0,'afuera'),sub(fuera,1,'adentro');bpy.data.objects.remove(fuera)
PE=[0]
for i in range(5):PE.append(PE[-1]+np.linalg.norm(P[(i+1)%5]-P[i]))
uv=af.data.uv_layers.new(name='u').data
for f in af.data.polygons:
    c=np.array([f.center.x,-f.center.y]);d=[]
    for i in range(5):e=P[(i+1)%5]-P[i];n=np.array([e[1],-e[0]])/np.linalg.norm(e);d.append(abs((c-P[i])@n) if f.center.z<HT-.01 else 9)
    i=int(np.argmin(d));e=P[(i+1)%5]-P[i];e/=np.linalg.norm(e)
    for l in f.loop_indices:
        v=af.data.vertices[af.data.loops[l].vertex_index].co;uv[l].uv=(((np.array([v.x,-v.y])-P[i])@e+PE[i])/PE[5],v.z/HT) if d[i]<8 else (.5,.999)
def activa(o):
    for x in S.objects:x.select_set(False)
    o.select_set(True);C.view_layer.objects.active=o
activa(ad);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(50),island_margin=.0015,area_weight=0,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
for o,lado in((dentro,1),(piso,1)):
    u=o.data.uv_layers.new(name='u').data;vs=[v.co for v in o.data.vertices];x0,x1=min(v.x for v in vs),max(v.x for v in vs);y0,y1=min(v.y for v in vs),max(v.y for v in vs)
    if o is dentro:x0,x1,y0,y1=-3.75,3.9,-3.3,2.2
    for l in o.data.loops:v=vs[l.vertex_index];u[l.index].uv=((v.x-x0)/(x1-x0),(v.y-y0)/(y1-y0))
def saca(o,n):
    o.data.calc_loop_triangles();u=o.data.uv_layers.active.data;L=[]
    for t in o.data.loop_triangles:
        for l in t.loops:v=o.data.vertices[o.data.loops[l].vertex_index].co;L+=[v.x,v.z,-v.y,u[l].uv[0],u[l].uv[1]]
    np.array(L,np.float32).tofile(n+'.malla');print(n,len(L)//5)
for o,n in((af,'afuera'),(ad,'adentro'),(dentro,'plomo'),(piso,'piso')):saca(o,n)
def hornea(o,n,w_,h_,sp,luz=True):
    a=time.time();im=bpy.data.images.new(n,w_,h_,float_buffer=True,alpha=False);im.colorspace_settings.name='Non-Color'
    for m in o.data.materials:
        nt=m.node_tree;x=nt.nodes.new('ShaderNodeTexImage');x.image=im;nt.nodes.active=x
    activa(o);S.cycles.samples=sp;S.cycles.use_denoising=False;b=S.render.bake;b.margin=6;b.use_pass_direct=b.use_pass_indirect=luz;b.use_pass_color=not luz
    bpy.ops.object.bake(type='DIFFUSE');q=np.empty(w_*h_*4,np.float32);im.pixels.foreach_get(q);np.save(n+('_luz' if luz else '_col')+'.npy',q.reshape(h_,w_,4)[::-1,:,:3].astype(np.float16));print(n,luz,round(time.time()-a),flush=True)
    for m in o.data.materials:
        for x in [x for x in m.node_tree.nodes if x.type=='TEX_IMAGE']:m.node_tree.nodes.remove(x)
if QUE in('a','t'):hornea(piso,'piso',1024,1024,48);hornea(af,'afuera',4096,2256,2,False);hornea(af,'afuera',4096,2256,24);hornea(dentro,'plomo',1024,768,96);hornea(dentro,'plomo',1024,768,2,False)
if QUE in('i','t'):hornea(ad,'adentro',3072,3072,3,False);hornea(ad,'adentro',2048,2048,64)
if QUE=='p':hornea(piso,'piso',1024,1024,48)
