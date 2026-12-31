"""Quita el ruido de la luz y arma lo que se sube: real/<k>.malla, real/<k>_<grupo>.jpg y real.json"""
import numpy as np,oidn,json,sys,os
from PIL import Image
from scipy.ndimage import distance_transform_edt,binary_erosion
SAL=sys.argv[1];os.makedirs(SAL,exist_ok=True);D=oidn.NewDevice();oidn.CommitDevice(D);p_=SAL+'/real.json';J=json.load(open(p_)) if os.path.exists(p_) else {}
TOPE={'vals':1.9};MEZ={('vals','agua'),('vals','vidrio')}
def limpia(x):
    x=np.nan_to_num(x);va=x.max(2)>0
    if va.any() and not va.all():i=distance_transform_edt(~va,return_distances=False,return_indices=True);x=x[i[0],i[1]]
    K=max(min(float(np.percentile(x,99.9)),TOPE.get(k,3.)),1e-3);x=np.ascontiguousarray((np.clip(x,0,None)/K)**(1/2.2)).astype(np.float32);r=np.zeros_like(x);f=oidn.NewFilter(D,'RT');oidn.SetSharedFilterImage(f,'color',np.minimum(x,1),oidn.FORMAT_FLOAT3,x.shape[1],x.shape[0]) if False else None
    x=np.ascontiguousarray(np.minimum(x,1));oidn.SetSharedFilterImage(f,'color',x,oidn.FORMAT_FLOAT3,x.shape[1],x.shape[0]);oidn.SetSharedFilterImage(f,'output',r,oidn.FORMAT_FLOAT3,x.shape[1],x.shape[0]);oidn.CommitFilter(f);oidn.ExecuteFilter(f);oidn.ReleaseFilter(f);return np.clip(r,0,1),K
T=np.dtype([('p','<i2',3),('m','u1'),('l','u1'),('u','<u2',2),('n','i1',3),('r','u1')])
for k in sys.argv[2:]:
    I=json.load(open(k+'_info.json'));b=open(k+'.malla','rb').read();V=[];X=[];G=[];nv=ni=0
    for g in sorted(I['g'],key=lambda g:((k,g['g']) in MEZ,g['g']=='vidrio')):
        a=np.frombuffer(b,T,g['n'],g['o']).copy();a['r'][a['m']!=13]=0;a['r']=a['r'].astype(int)//2
        q,inv=np.unique(a.view('V16'),return_inverse=True);V.append(q.tobytes());X.append((inv.astype(np.uint32)+nv).tobytes());e=dict(g=g['g'],i=ni,n=g['n']);nv+=len(q);ni+=g['n']
        if (k,g['g']) in MEZ:e['mez']=1
        f=f'{k}_{g["g"]}_luz.npy'
        if g['g']!='finos':
            y,K=limpia(np.load(f).astype(np.float32));e['lm']=round(K,3);n=f'{SAL}/{k}_{g["g"]}.jpg';Image.fromarray((y*255+.5).astype(np.uint8)).save(n,quality=84,subsampling=0);print(k,g['g'],y.shape,'max',round(K,2),'med',y.mean().round(2),os.path.getsize(n)//1024,'KB')
        G.append(e)
    open(f'{SAL}/{k}.malla','wb').write(b''.join(V+X));J[k]=dict(k=float(f"{I['k']:.7g}"),v=nv,i=ni,g=G)
    if I['piso']:
        y,K=limpia(np.load(k+'_piso_luz.npy').astype(np.float32));l=(y**2.2)*K;m=np.percentile(l,75,axis=(0,1));va=binary_erosion((l/m).max(2)>.22,iterations=3,border_value=1);i=distance_transform_edt(~va,return_distances=False,return_indices=True);l=l[i[0],i[1]];Image.fromarray((np.clip(l/m,0,1)**(1/2.2)*255+.5).astype(np.uint8)).save(f'{SAL}/{k}_piso.jpg',quality=86);J[k]['piso']=I['piso']
    print(k,'malla',os.path.getsize(f'{SAL}/{k}.malla')//1024,'KB',nv,ni)
json.dump(J,open(p_,'w'),separators=(',',':'))
