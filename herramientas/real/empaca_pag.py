"""Arma la luz por partes de las paginas (pag.json, _c cielo, _l lamparas, _i rebote del sol en 3 horas, _f.bin por vertice) y el interior de CaixaForum."""
import re,sys,json,os,numpy as np
exec(open('empaca.py').read().split("T=np.dtype")[0].replace("SAL=sys.argv[1]","SAL='/home/claude/MAE/live/salon/real'"))
T=np.dtype([('p','<i2',3),('m','u1'),('l','u1'),('u','<u2',2),('n','i1',3),('r','u1')]);pj=SAL+'/pag.json';Q=json.load(open(pj)) if os.path.exists(pj) else {}
for k in sys.argv[1:]:
    TOPE[k]=4.;I=json.load(open(k+'_info.json'));b=open(k+'.malla','rb').read()
    orden=sorted(I['g'],key=lambda g:((k,g['g']) in MEZ,g['g']=='vidrio'))
    if k=='caixa_int':
        V=[];X=[];G=[];nv=ni=0
        for g in [g for g in orden if g['g']=='interior']:
            a=np.frombuffer(b,T,g['n'],g['o']).copy();a['r']=0;q,inv=np.unique(a.view('V16'),return_inverse=True);V.append(q.tobytes());X.append((inv.astype(np.uint32)+nv).tobytes());y,K=limpia(np.load(f'{k}_{g["g"]}_luz.npy').astype(np.float32));n=f'{SAL}/{k}_{g["g"]}.jpg';Image.fromarray((y*255+.5).astype(np.uint8)).save(n,quality=84,subsampling=0);G.append(dict(g=g['g'],i=ni,n=g['n'],lm=round(K,3)));nv+=len(q);ni+=g['n']
        open(f'{SAL}/{k}.malla','wb').write(b''.join(V+X));Q[k]=dict(k=float(f"{I['k']:.7g}"),v=nv,i=ni,g=G);print(k,os.path.getsize(f'{SAL}/{k}.malla')//1024,os.path.getsize(n)//1024,'KB',G);continue
    Q[k]={};J_=J[k];E=np.zeros((J_['v'],2),np.uint8);nv=0
    for g in orden:
        a=np.frombuffer(b,T,g['n'],g['o']).copy();a['r'][a['m']!=13]=0;a['r']=a['r'].astype(int)//2;q,ix=np.unique(a.view('V16'),return_index=True);h=g['g']
        if h=='finos':
            for c,n in enumerate(('cielo','lamp')):
                f=f'{k}_finos_{n}.npy'
                if os.path.exists(f):
                    lz=np.load(f)[ix].copy();mm=a['m'][ix]==21
                    if mm.any(): # el marmol, sin ruido: promedio de los vecinos
                        from scipy.spatial import cKDTree
                        pp=a['p'][ix][mm]*I['k'];nn=a['n'][ix][mm]/127.;d,i=cKDTree(np.concatenate([pp,nn*.25],1)).query(np.concatenate([pp,nn*.25],1),k=24);lz[mm]=np.median(lz[mm][i],1)
                    E[nv:nv+len(q),c]=np.round(np.clip(lz/2,0,1)**(1/2.2)*255)
            Q[k]['f']=1
        else:
            e={}
            y,K=limpia(np.load(f'{k}_{h}_cielo.npy').astype(np.float32));e['c']=round(K,3);Image.fromarray((y*255+.5).astype(np.uint8)).save(f'{SAL}/{k}_{h}_c.jpg',quality=84,subsampling=0)
            f=f'{k}_{h}_lamp.npy'
            if os.path.exists(f):
                TOPE[k]=2.5;y,K=limpia(np.load(f).astype(np.float32));TOPE[k]=4.;e['l']=round(K,3);Image.fromarray((y[...,0]*255+.5).astype(np.uint8)).save(f'{SAL}/{k}_{h}_l.jpg',quality=84)
            x=np.stack([np.load(f'{k}_{h}_ind{i}.npy').astype(np.float32)@np.array([.3,.55,.15],np.float32) for i in range(3)],2);L=[]
            for i in range(3):y,K=limpia(np.repeat(x[...,i:i+1],3,2));L.append((y[...,0]**2.2)*K)
            y=np.stack(L,2);K=max(float(np.percentile(y,99.9)),1e-3);e['i']=round(K,3);Image.fromarray((np.clip(y/K,0,1)**(1/2.2)*255+.5).astype(np.uint8)).save(f'{SAL}/{k}_{h}_i.jpg',quality=86,subsampling=0);Q[k][h]=e
            print(k,h,e,sum(os.path.getsize(f'{SAL}/{k}_{h}_{z}.jpg') for z in 'cli' if os.path.exists(f'{SAL}/{k}_{h}_{z}.jpg'))//1024,'KB')
        nv+=len(q)
    assert nv==J_['v'],(nv,J_['v'])
    if 'f' in Q[k]:open(f'{SAL}/{k}_f.bin','wb').write(E.tobytes())
json.dump(Q,open(pj,'w'),separators=(',',':'))
