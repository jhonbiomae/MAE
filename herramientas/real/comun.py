"""Base comun para pasar un edificio del salon blanco a su version real: junta caras con su material, calcula la luz en Blender y la guarda.
Cada cara tiene un grupo: los grupos con mapa guardan la luz en una imagen; el grupo 'finos' la guarda en sus vertices."""
import bpy,bmesh,numpy as np,math,json,sys,time,os
from mathutils import Vector
from shapely.geometry import Polygon,MultiPolygon,box,LineString,Point
from shapely.ops import unary_union,triangulate
import mapbox_earcut as ec
SOLM=np.array([.42,.80,.43]);SOLM/=np.linalg.norm(SOLM)
# numero de material: color medio para el rebote de la luz
MAT={1:(.10,.17,.04),2:(.62,.61,.58),3:(.05,.06,.07),4:(.36,.235,.17),5:(.40,.17,.10),6:(.16,.065,.04),7:(.13,.055,.038),8:(.06,.06,.062),9:(.40,.39,.37),10:(.55,.55,.56),11:(1,1,1),12:(.04,.045,.05),13:(.07,.13,.035),14:(.58,.50,.40),15:(.20,.23,.22),16:(.30,.31,.31),17:(.22,.25,.245),18:(.22,.16,.10),19:(.62,.49,.33),20:(.60,.50,.38),21:(.80,.77,.71),22:(.55,.57,.58),23:(.10,.22,.24),24:(.1,.2,.2),25:(.74,.735,.72),26:(.20,.12,.06),27:(.25,.18,.10)}
class Obra:
    def __init__(s,k,h,c):s.k=k;s.h=h;s.c=np.array(c,float);s.T={};s.fuera=[]
    def tri(s,g,m,t,n=None,suave=0):
        """t: (k,3,3); n: hacia donde mira (3,) o (k,3) o funcion del centro"""
        t=np.asarray(t,float).reshape(-1,3,3)
        if not len(t):return
        nn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);ok=np.linalg.norm(nn,axis=1)>1e-9;t=t[ok];nn=nn[ok]
        if n is not None:
            q=n(t.mean(1)) if callable(n) else np.broadcast_to(np.asarray(n,float),nn.shape) if np.ndim(n)==1 else np.asarray(n)[ok]
            f=(nn*q).sum(1)<0;t[f]=t[f][:,[0,2,1]]
        s.T.setdefault(g,[]).append((t,np.full(len(t),m),np.full(len(t),suave)))
    def quad(s,g,m,a,b,c,d,n=None):a,b,c,d=map(lambda v:np.array(v,float),(a,b,c,d));s.tri(g,m,[[a,b,c],[a,c,d]],n)
    def caja(s,g,m,x0,y0,z0,x1,y1,z1,sin=''):
        if 'a' not in sin:s.quad(g,m,(x0,y1,z0),(x1,y1,z0),(x1,y1,z1),(x0,y1,z1),(0,1,0))
        if 'b' not in sin:s.quad(g,m,(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1),(0,-1,0))
        for ax,q,n,l in((0,x0,(-1,0,0),'w'),(0,x1,(1,0,0),'e'),(2,z0,(0,0,-1),'n'),(2,z1,(0,0,1),'s')):
            if l in sin:continue
            if ax==0:s.quad(g,m,(q,y0,z0),(q,y0,z1),(q,y1,z1),(q,y1,z0),n)
            else:s.quad(g,m,(x0,y0,q),(x1,y0,q),(x1,y1,q),(x0,y1,q),n)
def partes(p):return [q for q in (p.geoms if hasattr(p,'geoms') else [p]) if q.geom_type=='Polygon' and q.area>1e-5]
def tria(p):
    """triangula un poligono de shapely con huecos: (k,3,2)"""
    S=[]
    for q in partes(p):
        r=[np.array(q.exterior.coords)[:-1]]+[np.array(i.coords)[:-1] for i in q.interiors];v=np.concatenate(r);S.append(v[ec.triangulate_float64(v,np.cumsum([len(x) for x in r]).astype(np.uint32)).reshape(-1,3)])
    return np.concatenate(S) if S else np.zeros((0,3,2))
def bordes(p):
    S=[]
    for q in partes(p):
        for r in [q.exterior]+list(q.interiors):
            c=np.array(r.coords);S+=[(c[i],c[i+1]) for i in range(len(c)-1) if np.hypot(*(c[i+1]-c[i]))>1e-6]
    return S
def alza(p,y):
    t=tria(p);o=np.zeros((len(t),3,3));o[...,0]=t[...,0];o[...,2]=t[...,1];o[...,1]=y(t[...,0],t[...,1]) if callable(y) else y;return o
def muros(O,g,m,p,y0,y1,adentro=False,filtro=None):
    """paredes verticales en el borde de un poligono de planta; miran hacia afuera del poligono"""
    for a,b in bordes(p):
        if filtro and not filtro((a+b)/2):continue
        d=(b-a)/np.hypot(*(b-a));n=np.array([d[1],-d[0]]);M=(a+b)/2
        if p.contains(Point(M+n*1e-3)):n=-n
        if adentro:n=-n
        f0=(lambda q:y0(*q)) if callable(y0) else (lambda q:y0);f1=(lambda q:y1(*q)) if callable(y1) else (lambda q:y1)
        O.quad(g,m,(a[0],f0(a),a[1]),(b[0],f0(b),b[1]),(b[0],f1(b),b[1]),(a[0],f1(a),a[1]),(n[0],0,n[1]))
def rejilla(p,paso):
    """parte un poligono en cuadros, para que la luz por vertice o la curvatura tengan donde vivir"""
    x0,z0,x1,z1=p.bounds;S=[]
    for i in range(int((x1-x0)/paso)+1):
        for j in range(int((z1-z0)/paso)+1):
            q=p.intersection(box(x0+i*paso,z0+j*paso,x0+(i+1)*paso,z0+(j+1)*paso))
            if not q.is_empty:S+=partes(q)
    return MultiPolygon(S)
def solido_capsulas(caps,vox=.045,suave=6,caras=7000):
    """une capsulas en una sola figura de marmol"""
    bpy.ops.object.select_all(action='DESELECT');b=bmesh.new()
    for a,c,ra,rb in caps:
        a,c=np.array(a,float),np.array(c,float);L=np.linalg.norm(c-a);n=max(1,int(L/(min(ra,rb)*.45)))
        for i in range(n+1):
            f=i/n;p=a+(c-a)*f;r=ra+(rb-ra)*f;x=bmesh.ops.create_icosphere(b,subdivisions=2,radius=r);bmesh.ops.translate(b,verts=x['verts'],vec=(p[0],-p[2],p[1]))
    me=bpy.data.meshes.new('e');b.to_mesh(me);b.free();o=bpy.data.objects.new('e',me);bpy.context.scene.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True)
    m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=vox;m=o.modifiers.new('s','SMOOTH');m.factor=.6;m.iterations=suave
    tx=bpy.data.textures.new('p','CLOUDS');tx.noise_scale=.16;tx.noise_depth=2;m=o.modifiers.new('d','DISPLACE');m.texture=tx;m.strength=.055;m.mid_level=.5;m.texture_coords='GLOBAL'
    n=len(o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.polygons);m=o.modifiers.new('k','DECIMATE');m.ratio=min(1,caras/max(1,2*n))
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();v=np.array([(q.co.x,q.co.z,-q.co.y) for q in e.vertices]);t=v[np.array([q.vertices[:] for q in e.loop_triangles])];bpy.data.objects.remove(o);return t
def follaje(rng,c,r,n,s):
    """hojas sueltas alrededor de un centro"""
    d=rng.normal(size=(n,3));d/=np.linalg.norm(d,axis=1)[:,None];p=np.array(c)+d*(np.array(r)*rng.random((n,1))**.33);a=rng.normal(size=(n,3));a/=np.linalg.norm(a,axis=1)[:,None];b=np.cross(a,d+.3*rng.normal(size=(n,3)));b/=np.linalg.norm(b,axis=1)[:,None]+1e-9;l=s*(.7+.6*rng.random((n,1)))
    t=np.concatenate([np.stack([p-a*l,p+b*l*.5,p+a*l],1),np.stack([p-a*l,p+a*l,p-b*l*.5],1)]);return t,np.concatenate([d,d])
PINV=lambda b:(b.x,b.z,-b.y)
def hornea(O,mapas,muestras=96,piso=None,sol=3.4,cielo=.75,ang=1.6,emite=6,agua=(),color=(1,.93,.82),vista=None,finos=64,soles=None,lamparas=True):
    """mapas: {grupo:(tamano, angulo)}; piso: (medio lado, px) para la sombra sobre el blanco"""
    for o in list(bpy.data.objects):bpy.data.objects.remove(o)
    S=bpy.context.scene;C=bpy.context;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.use_denoising=False;S.cycles.max_bounces=8;S.cycles.diffuse_bounces=6
    bm={}
    for i,c in MAT.items():
        m=bpy.data.materials.new(str(i));m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=.9;p.inputs['Specular IOR Level'].default_value=.1
        if i==11:p.inputs['Emission Color'].default_value=(1,.80,.55,1);p.inputs['Emission Strength'].default_value=emite
        bm[i]=m
    obj={}
    for g,L in O.T.items():
        t=np.concatenate([x[0] for x in L]);ma=np.concatenate([x[1] for x in L]);su=np.concatenate([x[2] for x in L]);v=t.reshape(-1,3)
        q=np.round(v*2000).astype(np.int64)
        if g=='finos':key=np.where(np.repeat(su,3)>0,-1,np.arange(len(q)));_,u,inv=np.unique(np.concatenate([q,key[:,None]],1),axis=0,return_index=True,return_inverse=True)
        else:
            # las caras suaves comparten vertices solo entre ellas
            _,u,inv=np.unique(np.concatenate([q,np.repeat(su,3)[:,None]],1),axis=0,return_index=True,return_inverse=True)
        f=inv.reshape(-1,3);ok=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2]);f=f[ok];ma=ma[ok];su=su[ok];V=v[u]
        me=bpy.data.meshes.new(g);me.from_pydata([(a,-c,b) for a,b,c in V],[],f.tolist());o=bpy.data.objects.new(g,me);S.collection.objects.link(o);ids=sorted(set(ma.tolist()))
        for i in ids:me.materials.append(bm[i])
        me.polygons.foreach_set('material_index',np.array([ids.index(i) for i in ma],np.int32));me.polygons.foreach_set('use_smooth',(su>0));me.update();o['ids']=ids;obj[g]=o;assert len(me.polygons)==len(f)
    for g in agua:
        o=obj[g];o.visible_diffuse=o.visible_shadow=o.visible_glossy=o.visible_transmission=False
    W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;b=W.node_tree.nodes['Background'];b.inputs[0].default_value=(.90,.95,1,1);b.inputs[1].default_value=cielo
    c,s=math.cos(O.h),math.sin(O.h);L=(SOLM[0]*c-SOLM[2]*s,SOLM[1],SOLM[0]*s+SOLM[2]*c);l=bpy.data.lights.new('sol','SUN');l.energy=sol;l.color=color;l.angle=math.radians(ang);so=bpy.data.objects.new('sol',l);so.rotation_euler=Vector((L[0],-L[2],L[1])).to_track_quat('Z','Y').to_euler();S.collection.objects.link(so)
    if vista:
        for i,(ojo,mira,lente,ex) in enumerate(vista):
            ca=bpy.data.cameras.new('c');ca.lens=lente;ca.clip_start=.05;o=bpy.data.objects.new('c',ca);S.collection.objects.link(o);A=Vector((ojo[0],-ojo[2],ojo[1]));B=Vector((mira[0],-mira[2],mira[1]));o.location=A;o.rotation_euler=(B-A).to_track_quat('-Z','Y').to_euler();S.camera=o
            S.render.resolution_x,S.render.resolution_y=640,400;S.cycles.samples=12;S.view_settings.view_transform='AgX';S.view_settings.exposure=ex;S.render.filepath=f'{os.getcwd()}/v_{O.k}_{i}.png';bpy.ops.render.render(write_still=True)
        return
    def activa(o):
        for x in S.objects:x.select_set(False)
        o.select_set(True);C.view_layer.objects.active=o
    b=S.render.bake;b.use_pass_direct=b.use_pass_indirect=True;b.use_pass_color=False;b.margin=8;sal={}
    if piso:
        R,px=piso;me=bpy.data.meshes.new('piso');cx,cz=O.c[0],O.c[2];y=O.c[1]-.002;me.from_pydata([(cx-R,-cz-R,y),(cx+R,-cz-R,y),(cx+R,-cz+R,y),(cx-R,-cz+R,y)],[],[(0,1,2,3)]);o=bpy.data.objects.new('piso',me);S.collection.objects.link(o);m=bpy.data.materials.new('blanco');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.86,.86,.86,1);me.materials.append(m);u=me.uv_layers.new(name='u').data
        for i,q in enumerate(((0,0),(1,0),(1,1),(0,1))):u[i].uv=q
        obj['piso']=o;mapas={**mapas,'piso':(px,0)}
    def imagen(o,n,w):
        im=bpy.data.images.new(n,w,w,float_buffer=True,alpha=False);im.colorspace_settings.name='Non-Color'
        for m in o.data.materials:
            nt=m.node_tree;x=nt.nodes.new('ShaderNodeTexImage');x.image=im;nt.nodes.active=x
        return im
    info={}
    if soles:
        # luz por partes, para las paginas donde el sol se mueve: cielo, lamparas y el rebote del sol en tres horas (sin la luz directa, que va en vivo)
        bg=W.node_tree.nodes['Background'];em=bm[11].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
        for g,(w,an) in mapas.items():
            activa(obj[g]);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(an),island_margin=3.2/w,area_weight=0,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
        def rumbo(L):so.rotation_euler=Vector((L[0],-L[2],L[1])).to_track_quat('Z','Y').to_euler()
        PA=[('cielo',cielo,0,0,True,.75)]+([('lamp',0,0,emite,True,.5)] if lamparas else [])+[(f'ind{i}',0,sol,0,False,.375) for i in range(3)]
        for n,ci,su_,e_,di,f in PA:
            bg.inputs[1].default_value=ci;l.energy=su_;em.default_value=e_;b.use_pass_direct=di
            if n[:3]=='ind':rumbo(soles[int(n[3])])
            for g,(w,an) in mapas.items():
                if g in('piso','finos'):continue
                fn=f'{O.k}_{g}_{n}.npy'
                if os.path.exists(fn):continue
                o=obj[g];a=time.time();activa(o);w2=max(192,int(w*f));im=imagen(o,g+n,w2);b.margin=max(3,int(8*f));S.cycles.samples=max(24,int(muestras.get(g,96)*(.5 if n[:3]=='ind' else 1)));bpy.ops.object.bake(type='DIFFUSE');q=np.empty(w2*w2*4,np.float32);im.pixels.foreach_get(q);np.save(fn,q.reshape(w2,w2,4)[::-1,:,:3].astype(np.float16));bpy.data.images.remove(im);print(O.k,g,n,w2,round(time.time()-a),'s',flush=True)
                for m in o.data.materials:
                    for x in [x for x in m.node_tree.nodes if x.type=='TEX_IMAGE']:m.node_tree.nodes.remove(x)
            if 'finos' in obj and n in('cielo','lamp'):
                o=obj['finos'];activa(o);ca=o.data.color_attributes.new('l'+n,'FLOAT_COLOR','POINT');o.data.color_attributes.active_color=ca;S.cycles.samples=finos;b.target='VERTEX_COLORS';bpy.ops.object.bake(type='DIFFUSE');q=np.empty(len(o.data.vertices)*4,np.float32);ca.data.foreach_get('color',q);b.target='IMAGE_TEXTURES';lf=q.reshape(-1,4)[:,:3].max(1)
                me=o.data;me.calc_loop_triangles();nn=len(me.loop_triangles);li=np.empty(nn*3,np.int32);me.loop_triangles.foreach_get('loops',li);vi=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',vi);np.save(f'{O.k}_finos_{n}.npy',lf[vi[li]]);print(O.k,'finos',n,flush=True)
        print(O.k,'SOL listo',flush=True);return
    for g,(w,an) in mapas.items():
        o=obj[g];a=time.time();activa(o)
        if g!='piso':
            bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(an),island_margin=3.2/w,area_weight=0,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
        if os.environ.get('SOLO') and g not in os.environ['SOLO'].split(','):continue
        im=imagen(o,g,w);S.cycles.samples=muestras if not isinstance(muestras,dict) else muestras.get(g,96);bpy.ops.object.bake(type='DIFFUSE');q=np.empty(w*w*4,np.float32);im.pixels.foreach_get(q);np.save(f'{O.k}_{g}_luz.npy',q.reshape(w,w,4)[::-1,:,:3].astype(np.float16));print(O.k,g,'mapa',w,round(time.time()-a),'s',flush=True)
        for m in o.data.materials:
            for x in [x for x in m.node_tree.nodes if x.type=='TEX_IMAGE']:m.node_tree.nodes.remove(x)
    if 'finos' in obj:
        o=obj['finos'];a=time.time();activa(o);ca=o.data.color_attributes.new('luz','FLOAT_COLOR','POINT');o.data.color_attributes.active_color=ca;S.cycles.samples=finos;S.render.bake.target='VERTEX_COLORS';bpy.ops.object.bake(type='DIFFUSE');q=np.empty(len(o.data.vertices)*4,np.float32);ca.data.foreach_get('color',q);lf=q.reshape(-1,4)[:,:3].max(1);S.render.bake.target='IMAGE_TEXTURES';print(O.k,'finos',len(lf),round(time.time()-a),'s',flush=True)
    # se guarda: 16 bytes por vertice
    B=b'';G=[];mx=max(np.abs(np.concatenate([np.concatenate([x[0].reshape(-1,3) for x in L]) for L in O.T.values()])-O.c).max(),1);k=mx/32700
    for g,o in obj.items():
        if g=='piso' or g!='finos' and g not in mapas:continue
        me=o.data;me.calc_loop_triangles();n=len(me.loop_triangles);li=np.empty(n*3,np.int32);me.loop_triangles.foreach_get('loops',li);vi=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',vi);co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)[vi[li]];co=np.stack([co[:,0],co[:,2],-co[:,1]],1)-O.c
        no=np.empty(len(me.loops)*3,np.float32);me.corner_normals.foreach_get('vector',no);no=no.reshape(-1,3)[li];no=np.stack([no[:,0],no[:,2],-no[:,1]],1);pi=np.empty(n,np.int32);me.loop_triangles.foreach_get('polygon_index',pi);mi=np.empty(len(me.polygons),np.int32);me.polygons.foreach_get('material_index',mi);ids=np.array(o['ids']);mt=ids[mi[pi]]
        a=np.zeros(n*3,np.dtype([('p','<i2',3),('m','u1'),('l','u1'),('u','<u2',2),('n','i1',3),('r','u1')]));a['p']=np.round(co/k);a['m']=np.repeat(mt,3);a['n']=np.round(no*127);a['r']=np.repeat(np.random.default_rng(3).integers(0,256,n),3)
        if g=='finos':a['l']=np.round((np.clip(lf[vi[li]]/4,0,1))**(1/2.2)*255)
        else:u=np.empty(len(me.loops)*2,np.float32);me.uv_layers.active.data.foreach_get('uv',u);a['u']=np.round(np.clip(u.reshape(-1,2)[li],0,1)*65535)
        # los vidrios y el agua se dibujan aparte: van al final
        G.append(dict(g=g,o=len(B),n=n*3));B+=a.tobytes()
    open(O.k+'.malla','wb').write(B);json.dump(dict(k=k,g=G,piso=piso[0] if piso else 0),open(O.k+'_info.json','w'));print(O.k,'listo',len(B),G,flush=True)
