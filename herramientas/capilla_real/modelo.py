import bpy,bmesh,json,numpy as np,math,random
from mathutils import Vector
G=json.load(open('/home/claude/MAE/bruderklaus/capilla.json'));t=np.load('/tmp/maquetas/bruderklaus_malla.npy').reshape(-1,3,4).astype(float);w=np.floor(t[:,0,3]+.5)
zd=json.load(open('/tmp/maquetas/bruderklaus_plano.json'))['zd'];HT=12.
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=bpy.context
# web (x,y arriba,z) -> blender (x,-z,y)
B=lambda p:(p[0],-p[2],p[1])
def solido(n,vs,fs):
    m=bpy.data.meshes.new(n);m.from_pydata([B(v) for v in vs],[],fs);m.validate();o=bpy.data.objects.new(n,m);S.collection.objects.link(o);b=bmesh.new();b.from_mesh(m);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-4);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(m);b.free();return o
def prisma(n,P,y0,y1):
    k=len(P);return solido(n,[(x,y0,z) for x,z in P]+[(x,y1,z) for x,z in P],[tuple(range(k)),tuple(range(k,2*k))]+[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)])
fuera=prisma('capilla',G['pent'],0,HT)
q=t[w==1][:,:,:3].reshape(-1,6,3);ns=len(q)//24;print('segmentos',ns)
an=[q[j*ns:(j+1)*ns,0] for j in range(24)]+[q[23*ns:24*ns,5]]
vs=[];fs=[]
for j,a in enumerate(an):
    for p in a:vs.append((p[0],p[1] if 0<j<24 else (-.3 if j==0 else HT+.3),p[2]))
for j in range(24):
    for i in range(ns):fs.append((j*ns+i,j*ns+(i+1)%ns,(j+1)*ns+(i+1)%ns,(j+1)*ns+i))
fs+=[tuple(range(ns)),tuple(range(24*ns,25*ns))];vacio=solido('vacio',vs,fs)
def tri(x):return [(x,-.3,zd-.55*(1+.3/3.4)),(x,-.3,zd+.55*(1+.3/3.4)),(x,3.4,zd)]
puerta=solido('puerta',tri(1.2)+tri(4.6),[(0,1,2),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)])
# el pasillo deja 20 cm de muro del lado norte
_a,_b=np.array(G['pent'][1]),np.array(G['pent'][2]);_n=np.array([-( _b-_a)[1],(_b-_a)[0]]);_n/=np.linalg.norm(_n);_n*=np.sign(_n@(np.array(G['pent']).mean(0)-_a));_p=_a+_n*.2
b=bmesh.new();b.from_mesh(puerta.data);r_=bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=B((_p[0],0,_p[1])),plane_no=B((_n[0],0,_n[1])),clear_inner=True);bmesh.ops.holes_fill(b,edges=[e for e in b.edges if e.is_boundary]);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(puerta.data);b.free()
for o in(vacio,puerta):
    m=fuera.modifiers.new('b','BOOLEAN');m.operation='DIFFERENCE';m.solver='EXACT';m.object=o
C.view_layer.objects.active=fuera;dg=C.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(fuera.evaluated_get(dg));fuera.modifiers.clear();fuera.data=me
for o in(vacio,puerta):bpy.data.objects.remove(o)
P=np.array(G['pent'])
def borde(x,z):
    d=9
    for i in range(5):
        a,b=P[i],P[(i+1)%5];e=b-a;u=max(0,min(1,((x-a[0])*e[0]+(z-a[1])*e[1])/(e@e)));d=min(d,math.hypot(x-a[0]-u*e[0],z-a[1]-u*e[1]))
    return d
ext=[f.index for f in me.polygons if all(borde(me.vertices[v].co.x,-me.vertices[v].co.y)<.01 for v in f.vertices) or f.center.z>HT-.01]
print('caras',len(me.polygons),'afuera',len(ext))
# materiales
def mat(n):
    m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;return m,nt,nt.nodes,nt.links,nt.nodes['Principled BSDF']
def nodo(N,t,**k):
    n=N.new(t)
    for a,b in k.items():
        if a in('i',):
            for x,y in b.items():n.inputs[x].default_value=y
        else:setattr(n,a,b)
    return n
def rampa(N,pts):
    r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements
    while len(e)<len(pts):e.new(.5)
    for q,(p,c) in zip(e,pts):q.position=p;q.color=(*c,1)
    return r
m1,nt,N,L,P1=mat('concreto apisonado')
g=N.new('ShaderNodeNewGeometry');s=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Position'],s.inputs[0])
on=nodo(N,'ShaderNodeTexNoise',i={'Scale':.55,'Detail':5,'Roughness':.6});L.new(g.outputs['Position'],on.inputs['Vector'])
def M(op,a,b=None):
    n=N.new('ShaderNodeMath');n.operation=op
    for i,v in enumerate((a,b)):
        if v is None:continue
        if hasattr(v,'links') or hasattr(v,'is_output'):L.new(v,n.inputs[i])
        else:n.inputs[i].default_value=v
    return n.outputs[0]
alto=M('ADD',M('MULTIPLY',s.outputs['Z'],2.),M('MULTIPLY',M('SUBTRACT',on.outputs['Fac'],.5),.42)) # 24 capas de 50 cm con la junta ondulada
capa=M('FLOOR',alto);fr=M('FRACT',alto)
wn=N.new('ShaderNodeTexWhiteNoise');wn.noise_dimensions='1D';L.new(capa,wn.inputs['W'])
tono=rampa(N,[(0,(.31,.235,.15)),(.35,(.385,.295,.195)),(.7,(.45,.36,.25)),(1,(.35,.28,.195))]);L.new(wn.outputs['Value'],tono.inputs[0])
gr=nodo(N,'ShaderNodeTexNoise',i={'Scale':3.2,'Detail':9,'Roughness':.68});L.new(g.outputs['Position'],gr.inputs['Vector']);rg=rampa(N,[(.28,(.66,.64,.62)),(.52,(1,1,1)),(.75,(1.22,1.2,1.16))]);L.new(gr.outputs['Fac'],rg.inputs[0])
def mul(a,b,f=1):
    n=N.new('ShaderNodeMix');n.data_type='RGBA';n.blend_type='MULTIPLY';n.inputs['Factor'].default_value=f;L.new(a,n.inputs['A']);L.new(b,n.inputs['B']);return n.outputs['Result']
col=mul(tono.outputs['Color'],rg.outputs['Color'])
pie=nodo(N,'ShaderNodeTexVoronoi',i={'Scale':21.,'Randomness':1});L.new(g.outputs['Position'],pie.inputs['Vector']);rp=rampa(N,[(.0,(1.35,1.32,1.28)),(.16,(1.12,1.1,1.08)),(.24,(.86,.85,.84)),(.36,(1,1,1))]);L.new(pie.outputs['Distance'],rp.inputs[0])
ab=nodo(N,'ShaderNodeTexNoise',i={'Scale':1.3,'Detail':3});L.new(g.outputs['Position'],ab.inputs['Vector']);col=mul(col,rp.outputs['Color'],.65)
ju=rampa(N,[(0,(.42,.40,.38)),(.035,(.62,.60,.58)),(.10,(1,1,1)),(.86,(1,1,1)),(1,(.84,.82,.80))]);L.new(fr,ju.inputs[0]);col=mul(col,ju.outputs['Color'],.85);L.new(col,P1.inputs['Base Color']);P1.inputs['Roughness'].default_value=.93
h=M('ADD',M('MULTIPLY',gr.outputs['Fac'],.05),M('ADD',M('MULTIPLY',M('MINIMUM',fr,.10),.16),M('MULTIPLY',M('MINIMUM',pie.outputs['Distance'],.3),-.012)))
bu=nodo(N,'ShaderNodeBump',i={'Strength':.9,'Distance':1.});L.new(h,bu.inputs['Height']);L.new(bu.outputs[0],P1.inputs['Normal'])
m2,nt,N,L,P2=mat('concreto quemado')
g=N.new('ShaderNodeNewGeometry');mp=nodo(N,'ShaderNodeMapping');mp.inputs['Scale'].default_value=(9,9,.55);L.new(g.outputs['Position'],mp.inputs[0])
fi=nodo(N,'ShaderNodeTexNoise',i={'Scale':2.4,'Detail':10,'Roughness':.7});L.new(mp.outputs[0],fi.inputs['Vector']);r2=rampa(N,[(.25,(.022,.017,.014)),(.5,(.075,.058,.046)),(.68,(.17,.135,.105)),(.82,(.30,.25,.20))]);L.new(fi.outputs['Fac'],r2.inputs[0]);L.new(r2.outputs['Color'],P2.inputs['Base Color']);P2.inputs['Roughness'].default_value=.62
bu=nodo(N,'ShaderNodeBump',i={'Strength':.8,'Distance':.05});L.new(fi.outputs['Fac'],bu.inputs['Height']);L.new(bu.outputs[0],P2.inputs['Normal'])
me.materials.clear();me.materials.append(m1);me.materials.append(m2);es=set(ext)
for f in me.polygons:f.material_index=0 if f.index in es else 1;f.use_smooth=False
# suelo de plomo adentro y piso blanco afuera
m3,nt,N,L,P3=mat('plomo');no=nodo(N,'ShaderNodeTexNoise',i={'Scale':2.2,'Detail':8,'Roughness':.62});r3=rampa(N,[(.3,(.05,.05,.052)),(.55,(.11,.11,.115)),(.8,(.2,.2,.205))]);g=N.new('ShaderNodeNewGeometry');L.new(g.outputs['Position'],no.inputs['Vector']);L.new(no.outputs['Fac'],r3.inputs[0]);L.new(r3.outputs['Color'],P3.inputs['Base Color']);P3.inputs['Metallic'].default_value=.35;P3.inputs['Roughness'].default_value=.38
m4,nt,N,L,P4=mat('blanco');P4.inputs['Base Color'].default_value=(.86,.86,.86,1);P4.inputs['Roughness'].default_value=1
def plano(n,x0,z0,x1,z1,y,m):
    o=solido(n,[(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)],[(0,1,2,3)]);b=o.data
    if b.polygons[0].normal.z<0:b.flip_normals()
    b.materials.append(m);return o
dentro=solido('plomo',[(x*.985-.02,.012,z*.985+.005) for x,z in G['pent']],[(0,1,2,3,4)]);dentro.data.materials.append(m3)
if dentro.data.polygons[0].normal.z<0:dentro.data.flip_normals()
piso=plano('piso',-20,-20,20,20,0,m4)
# las bolitas de vidrio por donde entra la luz
random.seed(4);BO=[]
for _ in range(900):
    j=random.randint(2,19);i=random.randrange(ns);a=an[j];p=np.array(a[i]);c=a.mean(0);d=c-p;d[1]=0;d/=np.linalg.norm(d)+1e-9;p=p+d*.012
    if all(np.linalg.norm(p-k)>.42 for k in BO) and not(p[0]>1.2 and p[1]<3.6):BO.append(p)
    if len(BO)>=170:break
m5=bpy.data.materials.new('vidrio');m5.use_nodes=True;nt=m5.node_tree;nt.nodes.clear();e=nt.nodes.new('ShaderNodeEmission');ou=nt.nodes.new('ShaderNodeOutputMaterial');e.inputs[0].default_value=(1,.95,.86,1);e.inputs[1].default_value=9;nt.links.new(e.outputs[0],ou.inputs[0])
im=bpy.data.meshes.new('bola');b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=1,radius=.02);b.to_mesh(im);b.free();im.materials.append(m5);bolas=[]
for p in BO:o=bpy.data.objects.new('bola',im);o.location=B(p);S.collection.objects.link(o);bolas.append(o)
json.dump([[round(float(v),3) for v in p] for p in BO],open('bolas.json','w'))
# luz: cielo blanco y sol
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.90,.95,1,1);W.node_tree.nodes['Background'].inputs[1].default_value=.75
SOL=np.array([-.42,.80,-.43]);SOL/=np.linalg.norm(SOL);l=bpy.data.lights.new('sol','SUN');l.energy=3.4;l.color=(1,.93,.82);l.angle=math.radians(1.6);so=bpy.data.objects.new('sol',l);so.rotation_euler=Vector(B(SOL)).to_track_quat('Z','Y').to_euler();S.collection.objects.link(so)
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.use_denoising=True;S.render.threads_mode='AUTO'
def camara(ojo,mira,lente):
    c=bpy.data.cameras.new('c');c.lens=lente;c.clip_start=.02;o=bpy.data.objects.new('c',c);S.collection.objects.link(o);o.location=B(ojo);o.rotation_euler=(Vector(B(mira))-Vector(B(ojo))).to_track_quat('-Z','Y').to_euler();S.camera=o;return o
