import numpy as np,oidn,sys
from PIL import Image,ImageFilter
L=lambda n:np.load(n+'.npy').astype(np.float32)
D=oidn.NewDevice() ;oidn.CommitDevice(D)
def limpia(x):
    x=np.nan_to_num(x);K=max(float(x.max()),1e-3);x=np.ascontiguousarray((np.maximum(x,0)/K)**(1/2.2)).astype(np.float32);r=np.zeros_like(x);f=oidn.NewFilter(D,'RT');oidn.SetSharedFilterImage(f,'color',x,oidn.FORMAT_FLOAT3,x.shape[1],x.shape[0]);oidn.SetSharedFilterImage(f,'output',r,oidn.FORMAT_FLOAT3,x.shape[1],x.shape[0])
    oidn.CommitFilter(f);oidn.ExecuteFilter(f);oidn.ReleaseFilter(f);return np.maximum(r,0)**2.2*K
def tam(x,w,h):return np.stack([np.asarray(Image.fromarray(x[:,:,c]).resize((w,h),Image.LANCZOS)) for c in range(3)],2)
aces=lambda x:np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)
def guarda(x,n,ex,q=82):
    y=aces(np.maximum(x,0)*ex);y=np.where(y<.0031308,y*12.92,1.055*y**(1/2.4)-.055);Image.fromarray((np.clip(y,0,1)*255+.5).astype(np.uint8)).save(n+'.jpg',quality=q,subsampling=0 if q>85 else 2);print(n,y.mean().round(3))
for n in sys.argv[1:]:
    l=limpia(L(n+'_luz'));np.save(n+'_limpia.npy',l);print(n,l.shape,np.percentile(l,[5,50,95]).round(3))
    if n=='piso':
        m=np.percentile(l,75,axis=(0,1));y=np.clip(l/m,0,1);Image.fromarray((y**(1/2.2)*255).astype(np.uint8)).save('piso.jpg',quality=88);continue
    c=L(n+'_col')
    if c.shape!=l.shape:l=tam(l,c.shape[1],c.shape[0])
    guarda(c*l,n,.8 if n=='afuera' else (30. if n=='adentro' else 12.),84)
