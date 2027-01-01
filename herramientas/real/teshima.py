from comun import *
import base64
G=json.load(open('/home/claude/MAE/teshima/gota.json'));dec=lambda s,t:np.frombuffer(base64.b64decode(s),t)
O=Obra('teshima',-2.38,(0,0,0));E1,E2=G['huecos'];bx,bz,dx,dz,bw,bh=G['boca']
F=dec(G['f'],'<u2').reshape(G['nz'],G['nx'])/1000-30.
def Fq(x,z):
    u=(np.asarray(x)-G['x0'])/G['g'];v=(np.asarray(z)-G['z0'])/G['g'];i=np.clip(np.floor(u).astype(int),0,G['nx']-2);j=np.clip(np.floor(v).astype(int),0,G['nz']-2);a=u-i;b=v-j;return (F[j,i]*(1-a)+F[j,i+1]*a)*(1-b)+(F[j+1,i]*(1-a)+F[j+1,i+1]*a)*b
def el(E,x,z):c,s=np.cos(E[4]),np.sin(E[4]);X,Z=x-E[0],z-E[1];return np.hypot((X*c+Z*s)/E[2],(-X*s+Z*c)/E[3])
hu=lambda p:np.minimum(el(E1,p[...,0],p[...,2]),el(E2,p[...,0],p[...,2]))
malla=lambda m:(dec(m['v'],'<i2').reshape(-1,3)/500.)[dec(m['i'],'<u2').reshape(-1,3)]
def corta(t):
    for _ in range(6): # cerca del borde del hueco, triangulos chicos
        h=hu(t);e=np.linalg.norm(t-np.roll(t,1,1),axis=2).max(1);b=(h.min(1)<1.05)&(h.max(1)>.95)&(e>.17)
        if not b.any():break
        A,B,C=t[b][:,0],t[b][:,1],t[b][:,2];AB,BC,CA=(A+B)/2,(B+C)/2,(C+A)/2;t=np.concatenate([t[~b]]+[np.stack(v,1) for v in((A,AB,CA),(AB,B,BC),(CA,BC,C),(AB,BC,CA))])
    for E in(E1,E2): # los vertices cercanos se pegan a la elipse
        h=el(E,t[...,0],t[...,2]);m=np.abs(h-1)<.022;f=1/h[m];t[m]=np.stack([E[0]+(t[m][:,0]-E[0])*f,t[m][:,1],E[1]+(t[m][:,2]-E[1])*f],1)
    return t[hu(t.mean(1))>1.0]
fu=corta(malla(G['fuera']));de=corta(malla(G['dentro']))
for t in(fu,de): # altura exacta del campo: superficie lisa
    pass
O.tri('fuera',25,fu,lambda c:np.stack([c[:,0]*0,c[:,1]*0+1,c[:,2]*0],1),1);O.tri('dentro',25,de,(0,-1,0),1)
# el canto: une el borde de la cascara de afuera con la de adentro
def libres(t):
    q=np.round(t*400).astype(int);D={}
    for i in range(len(t)):
        for a,b in((0,1),(1,2),(2,0)):
            A,B=tuple(q[i,a]),tuple(q[i,b])
            if A!=B:D.setdefault((A,B) if A<B else (B,A),[]).append((i,a,b))
    return [(t[v[0][0],v[0][1]],t[v[0][0],v[0][2]]) for v in D.values() if len(v)==1]
bi=np.array([p for e in libres(de) for p in e]);Q=[];from scipy.spatial import cKDTree
kd=cKDTree(bi);n=0
for a,b in libres(fu):
    if max(a[1],b[1])<.06:continue
    da,ia=kd.query(a);db,ib=kd.query(b)
    if max(da,db)>1.2:continue
    M=(a+b)/2;h=hu(M[None])[0];ha,hb_=hu(a[None])[0],hu(b[None])[0]
    if h<1.2 and max(abs(ha-1),abs(hb_-1))>.012:continue
    if h>=1.2 and np.hypot(M[0]-bx,M[2]-bz)>4.6:continue
    if h<1.2:E=E1 if el(E1,M[0],M[2])<el(E2,M[0],M[2]) else E2;nn=np.array([E[0]-M[0],0,E[1]-M[2]])
    else:nn=np.array([-dx,0,-dz])
    O.quad('fuera',25,a,b,bi[ib],bi[ia],nn);n+=1
print('canto',n)
# piso de adentro
def contorno(niv):
    import contourpy
    c=contourpy.contour_generator(G['x0']+np.arange(G['nx'])*G['g'],G['z0']+np.arange(G['nz'])*G['g'],F).lines(niv);return Polygon(max(c,key=len)).buffer(0)
plan=contorno(.0);O.tri('dentro',2,alza(rejilla(plan.buffer(-.1),4),.012),(0,1,0))
# pasto, senderos, cafe
disco=Point(-6,-4).buffer(58,64);cafe=Polygon(G['cafe']).buffer(0);sen=unary_union([LineString(G['sendero']).buffer(.8,8),LineString(G['sendero2']).buffer(.8,8)]).difference(plan.buffer(-1.2)).difference(cafe.buffer(-.3))
O.tri('pasto',1,alza(rejilla(disco.difference(plan.buffer(-.1)).difference(sen),6),.0),(0,1,0));O.tri('pasto',2,alza(rejilla(sen.difference(plan.buffer(-.1)),6),.018),(0,1,0))
c=np.array([-48.5,-27.7]);C=np.array(G['cafe']);RR=[1,.985,.94,.86,.74,.58,.4,.2,0];N=len(C);en=lambda i,r:[c[0]+(C[i%N][0]-c[0])*r,2.6*math.sqrt(max(0,1-r*r)),c[1]+(C[i%N][1]-c[1])*r]
for k in range(8):
    for i in range(N):O.tri('fuera',25,[[en(i,RR[k]),en(i+1,RR[k]),en(i+1,RR[k+1])],[en(i,RR[k]),en(i+1,RR[k+1]),en(i,RR[k+1])]],(0,1,0),2)
# el agua: dos espejos y gotas
rng=np.random.default_rng(4);CH=[[E1[0]+1.1,E1[1]+.6,3.3,2.1,.4],[E2[0]-.5,E2[1]-.7,1.7,1.05,-1]]
def charco(cx,cz,a,b,g,n=72):
    q=np.linspace(0,2*np.pi,n,endpoint=False);r=.92+.05*np.sin(q*2+cx) if n<40 else .84+.1*np.sin(q*3+1)+.06*np.sin(q*5);u,w=a*np.cos(q)*r,b*np.sin(q)*r;return Polygon(np.stack([cx+u*np.cos(g)-w*np.sin(g),cz+u*np.sin(g)+w*np.cos(g)],1))
AG=[charco(*k) for k in CH]
i=0
while i<170:
    k=0 if rng.random()<.68 else 1;Q=CH[k];a=rng.random()*6.2832;d=Q[2]*.8+rng.random()**1.4*(6 if k else 12);x,z=Q[0]+np.cos(a)*d,Q[1]+np.sin(a)*d
    if Fq(x,z)<2.4:continue
    i+=1;r=.05+.16*rng.random()**2.5;al=1+2.2*rng.random()*(rng.random()<.3);P=charco(x,z,r*al,r,np.arctan2(Q[1]-z,Q[0]-x),22)
    if not any(p.distance(P)<.02 for p in AG):AG.append(P)
def domo(P,h): # la gota se abomba en el borde
    e=np.array(P.exterior.coords)[:-1];ce=np.array(P.centroid.coords[0]);w=min(.35,.6*np.sqrt(P.area/np.pi));T=[];RR=[1,.93,.8,.55]
    R0=np.sqrt(P.area/np.pi);fr=[1,1-.12*w/R0/.35*1.,1-.35*w/R0,1-min(.95,w/R0*1.2)];hh=[0,.45*h,.85*h,h];n=len(e)
    for k in range(3):
        for i in range(n):
            f=lambda i,k:[ce[0]+(e[i%n][0]-ce[0])*fr[k],.013+hh[k],ce[1]+(e[i%n][1]-ce[1])*fr[k]];T+=[[f(i,k),f(i+1,k),f(i+1,k+1)],[f(i,k),f(i+1,k+1),f(i,k+1)]]
    for i in range(n):T.append([[ce[0]+(e[i][0]-ce[0])*fr[3],.013+h,ce[1]+(e[i][1]-ce[1])*fr[3]],[ce[0]+(e[(i+1)%n][0]-ce[0])*fr[3],.013+h,ce[1]+(e[(i+1)%n][1]-ce[1])*fr[3]],[ce[0],.013+h,ce[1]]])
    return T
for P in AG:O.tri('finos',3,domo(P,.02 if P.area>1 else .03),(0,1,0),3)
if __name__=='__main__':
    if sys.argv[1:]==['sol']:an=lambda h:math.pi*(.13+.74*h);SO=[(-math.cos(an(h))*.95,math.sin(an(h)),.38) for h in(.15,.5,.85)];hornea(O,{'fuera':(1024,60),'dentro':(1536,60),'pasto':(1024,60)},{'fuera':64,'dentro':190,'pasto':48},agua=('finos',),soles=SO,lamparas=False);sys.exit()
    if sys.argv[1:]==['v']:hornea(O,{},vista=[((48,14,-46),(0,1,-3),28,.3),((30,1.7,-32),(18,1.5,-10),24,.3),((12,1.7,-8),(-14,1.6,0),17,.6),((-2,1.7,6),(22,2,-2),17,.6)])
    else:hornea(O,{'fuera':(1024,60),'dentro':(1536,60),'pasto':(1024,60)},{'fuera':64,'dentro':170,'pasto':48},agua=('finos',))
