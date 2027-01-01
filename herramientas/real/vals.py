from comun import *
D=json.load(open('vals.json'));O=Obra('vals',math.pi/2,(0,-15.1,2));K,GW,GH=D['K'],D['GW'],D['GH'];g=lambda k,t=float:np.array(D[k],t).reshape(GH,GW)
SO,NI,DE,AG=g('SO',int)>0,np.round(g('NI'),3),g('DE',int),g('AG',int)>0;X=lambda i:D['x0']+i*K;Z=lambda j:D['z0']+j*K;YT,YR,YW=5.,5.55,-.12
terr=lambda x,z:np.where(z>16.7,-3.9-.37*(z-16.7),np.where(z>-11.5,-3.9+9.45*(16.7-z)/28.2,5.55+.1*(-11.5-z)))
def tesela(A,pon): # rectangulos grandes de igual valor; -999 no cuenta
    ya=A==-999
    for j in range(GH):
        for i in range(GW):
            if ya[j,i]:continue
            v=A[j,i];a=i
            while a<GW and not ya[j,a] and A[j,a]==v:a+=1
            b=j+1
            while b<GH and (~ya[b,i:a]&(A[b,i:a]==v)).all():b+=1
            ya[j:b,i:a]=True;pon(X(i),Z(j),X(a),Z(b),float(v))
def corridas(F,pon):
    """bordes entre celdas: F(c,e) da (clave) o None para la pared vista desde la celda c mirando a su vecina e"""
    for eje in(0,1):
        for s in(1,-1):
            for q in range(1,(GW if eje==0 else GH)-1):
                ini=None;kv=None
                for r in range(1,(GH if eje==0 else GW)):
                    c=(r,q) if eje==0 else (q,r);e=(r,q+s) if eje==0 else (q+s,r);k=F(c,e) if r<(GH if eje==0 else GW)-1 else None
                    if k!=kv:
                        if kv is not None:pon(eje,s,q+(1 if s>0 else 0),ini,r,kv)
                        ini,kv=r,k
def cara(gr,m,eje,s,q,a,b,y0,y1):
    if y1-y0<.004:return
    if eje==0:x=X(q);O.quad(gr,m,(x,y0,Z(a)),(x,y0,Z(b)),(x,y1,Z(b)),(x,y1,Z(a)),(s,0,0)) # normal hacia la vecina: se invierte antes
    else:z=Z(q);O.quad(gr,m,(X(a),y0,z),(X(b),y0,z),(X(b),y1,z),(X(a),y1,z),(0,0,s))
ni=lambda c:float(NI[c])
# piso y fondo de las piscinas
adentro=(DE==2);A=np.where((DE>0)&~SO,NI,-999.)
tesela(np.where(adentro,A,-999),lambda a,b,c,d,v:O.quad('banos',23 if v<-.13 else 17,(a,v,b),(c,v,b),(c,v,d),(a,v,d),(0,1,0)))
tesela(np.where(DE==1,A,-999),lambda a,b,c,d,v:O.quad('fuera',23 if v<-.13 else 17,(a,v,b),(c,v,b),(c,v,d),(a,v,d),(0,1,0)))
# muros vistos desde cada celda libre: miran hacia la celda
afuera=lambda e:DE[e]==0 and not SO[e]
def fm(c,e):
    if SO[c] or not SO[e]:return None
    if DE[c]:return ('i' if DE[c]==2 else 'o',ni(c),0)
    # celda de afuera pegada a un muro: la fachada
    if afuera(c):
        x,z=X(c[1]+.5),Z(c[0]+.5);return ('e',0,0)
    return None
def pm(eje,s,q,a,b,k):
    t,y,_=k
    if t=='e':
        n=max(1,int((b-a)*K/2.5));P=np.linspace(a,b,n+1)
        for p0,p1 in zip(P,P[1:]):
            f=(lambda p:(X(q)-s*.05,Z(p)) if eje==0 else (X(p),Z(q)-s*.05));A0,A1=f(p0),f(p1);h0,h1=float(terr(*A0))-.4,float(terr(*A1))-.4
            if (eje==1 and abs(Z(q)-16.7)<.12) or (eje==0 and abs(abs(X(q))-29)<.12):h0,h1=max(h0,-.02),max(h1,-.02)
            if min(h0,h1)>=YR:continue
            O.quad('fuera',15,(A0[0]+(s*.05 if eje==0 else 0),h0,A0[1]+(s*.05 if eje else 0)),(A1[0]+(s*.05 if eje==0 else 0),h1,A1[1]+(s*.05 if eje else 0)),(A1[0]+(s*.05 if eje==0 else 0),YR,A1[1]+(s*.05 if eje else 0)),(A0[0]+(s*.05 if eje==0 else 0),YR,A0[1]+(s*.05 if eje else 0)),(-s,0,0) if eje==0 else (0,0,-s))
        return
    y1=YT if t=='i' else YR;gr='banos' if t=='i' else 'fuera'
    if y1-y<.01:return
    if eje==0:x=X(q);O.quad(gr,15,(x,y,Z(a)),(x,y,Z(b)),(x,y1,Z(b)),(x,y1,Z(a)),(-s,0,0))
    else:z=Z(q);O.quad(gr,15,(X(a),y,z),(X(b),y,z),(X(b),y1,z),(X(a),y1,z),(0,0,-s))
corridas(fm,pm)
# escalones y bordes: la celda alta c da su frente hacia la baja e
def fe(c,e):
    if SO[c] or SO[e] or not DE[c] or not DE[e] or ni(c)-ni(e)<.004:return None
    return (ni(e),ni(c),int(DE[e]))
corridas(fe,lambda eje,s,q,a,b,k:cara('banos' if k[2]==2 else 'fuera',17 if k[0]>-.13 else 23,eje,s,q,a,b,k[0],k[1]))
# aberturas: hacia afuera, con vidrio, dintel y base
vidrios=[]
def fa(c,e):
    if SO[c] or SO[e] or DE[c]==0:return None
    if DE[e]==0:return ('v' if DE[c]==2 else 'b',ni(c))
    if DE[c]==2 and DE[e]==1:return ('p',min(ni(c),ni(e)))
    return None
def pa(eje,s,q,a,b,k):
    t,y=k;M=(X(q),Z((a+b)/2)) if eje==0 else (X((a+b)/2),Z(q));h=float(terr(M[0]+s*.1*(eje==0),M[1]+s*.1*(eje==1)))
    if t in'vp':
        cara('fuera',16,eje,s,q,a,b,YT,YR)
        if t=='v' and M[1]>10:vidrios.append((eje,s,q,a,b,max(y,-.12),YT))
    bj=(eje==1 and abs(M[1]-16.7)<.12) or (eje==0 and abs(abs(M[0])-29)<.12)
    if t in'vb' and h<y:cara('fuera',15,eje,s,q,a,b,max(-.02,min(h,y)-.4) if bj else min(h,y)-.4,y)
    if t=='v' and h>y:cara('banos',16,eje,-s,q,a,b,y,min(YT,h+.3))
corridas(fa,pa)
# techo de concreto con sus grietas
GR=[box(*g) for g in D['GR']];LU=[box(x-.17,z-.17,x+.17,z+.17) for x,z in D['LU']];gri=unary_union(GR+LU)
R=[];tesela(np.where(adentro,1.,-999),lambda a,b,c,d,v:R.append(box(a-1e-4,b-1e-4,c+1e-4,d+1e-4)));T=unary_union(R).buffer(0);libre=T.difference(gri)
cielo=[];O.tri('banos',16,alza(rejilla(libre,6),YT),(0,-1,0));O.tri('fuera',1,alza(rejilla(libre,6),YR),(0,1,0));muros(O,'fuera',16,T,YT,YR,filtro=lambda M:not SO[min(GH-1,max(0,int((M[1]-D['z0'])/K))),min(GW-1,max(0,int((M[0]-D['x0'])/K)))] and False)
gi=gri.intersection(T);muros(O,'banos',16,gi,YT,YR,True)
def rib(p): # marquito de vidrio sobre cada grieta
    r=p.buffer(.05,join_style=2).difference(p);O.tri('fuera',22,alza(r,YR+.07),(0,1,0));muros(O,'fuera',22,p.buffer(.05,join_style=2),YR,YR+.07)
for p in partes(gi):rib(p)
bor=T.buffer(.0).difference(T.buffer(-.28,join_style=2));O.tri('fuera',15,alza(bor,YR+.012),(0,1,0))
# tapa de los muros que quedan al aire (piscina de afuera)
def fs(v):
    a,b,c,d=v
S1=[];tesela(np.where(SO&~adentro,1.,-999),lambda a,b,c,d,v:S1.append(box(a,b,c,d)));ma=unary_union(S1).buffer(0).difference(T);O.tri('fuera',15,alza(ma,YR),(0,1,0))
# base que mira al valle, con sus ventanas
zf=16.7
sup=unary_union([T,ma]+[box(X(0),Z(0),X(0),Z(0))]);fach=box(-29,-3.95,29,-.02);ve=[box(x+1.7,-2.9,x+2.5,-1) for x in np.arange(-17.4,27,5.8)]
fach=fach.difference(unary_union(ve));t=tria(fach);O.tri('fuera',15,np.stack([t[...,0],t[...,1],np.full(t.shape[:2],zf)],2),(0,0,1))
for w in ve:
    x0,y0,x1,y1=w.bounds;O.quad('fuera',12,(x0,y0,zf-.4),(x1,y0,zf-.4),(x1,y1,zf-.4),(x0,y1,zf-.4),(0,0,1))
    O.quad('fuera',15,(x0,y0,zf),(x1,y0,zf),(x1,y0,zf-.4),(x0,y0,zf-.4),(0,1,0));O.quad('fuera',15,(x0,y1,zf),(x1,y1,zf),(x1,y1,zf-.4),(x0,y1,zf-.4),(0,-1,0));O.quad('fuera',15,(x0,y0,zf),(x0,y1,zf),(x0,y1,zf-.4),(x0,y0,zf-.4),(1,0,0));O.quad('fuera',15,(x1,y0,zf),(x1,y1,zf),(x1,y1,zf-.4),(x1,y0,zf-.4),(-1,0,0))
for sx in(-1,1):
    zz=np.linspace(-3 if sx<0 else -7,zf,9)
    for a,b in zip(zz,zz[1:]):
        ya,yb=[min(-.02,float(terr(29*sx,q)))-.4 for q in(a,b)];O.quad('fuera',15,(29*sx,ya,a),(29*sx,yb,b),(29*sx,0,b),(29*sx,0,a),(sx,0,0))
# la ladera: terreno fino, con un corte de tierra en el borde
q=np.linspace(0,2*np.pi,129)[:-1];isla=Polygon(np.stack([46.8*np.cos(q),2+44.8*np.sin(q)],1));PR=[];tesela(np.where((DE>0)|SO,1.,-999),lambda a,b,c,d,v:PR.append(box(a-1e-3,b-1e-3,c+1e-3,d+1e-3)));planta=unary_union(PR+[box(-28.98,-3,28.98,zf-.01)]).buffer(0)
rng=np.random.default_rng(2);ond=lambda x,z:terr(x,z)+.22*np.sin(x*.31+1)*np.sin(z*.27)*np.clip((np.abs(x)-29)/6+np.clip((z-17)/6,0,1),0,1)
O.tri('ladera',1,alza(rejilla(isla.difference(planta),2.2),ond),(0,1,0),1)
muros(O,'ladera',15,planta,5.5,lambda x,z:max(5.5,float(ond(x,z))),True,filtro=lambda M:float(ond(*M))>5.56)
c=np.array(isla.exterior.coords)
for a,b in zip(c,c[1:]):
    y=[-15.1]+[None]*3;f=[0,.55,.9,1]
    n=((a+b)/2-np.array([0,2]));n=(n[0],0,n[1]);ha,hb=float(ond(*a)),float(ond(*b))
    for k,(f0,f1) in enumerate(zip(f,f[1:])):
        L0=lambda p,h,f:(p[0],-15.1+(h+15.1)*f if f<.9 else (h-.55 if f<1 else h),p[1])
        O.quad('ladera',18 if k<2 else 27,L0(a,ha,f0),L0(b,hb,f0),L0(b,hb,f1),L0(a,ha,f1),n)
# alerces
for x,z in[[-35,9],[-39,-4],[38,6],[35,15],[-33,24],[-10,30],[18,27],[40,-14],[-41,15],[6,37]]:
    y=float(terr(x,z));h=4.5+rng.random()*3
    for m in range(9):
        f=m/9;r=(1-f)*h*.26+.15;t,n=follaje(rng,(x,y+.9+f*h,z),(r,h*.055,r),int(60*(1-f)+14),.30);O.tri('finos',13,t,n)
    O.caja('finos',26,x-.09,y-.3,z-.09,x+.09,y+h*.8,z+.09,'ab')
# agua
W=[];tesela(np.where(AG&~SO&(NI<YW),np.where(DE==1,1.,2.),-999),lambda a,b,c,d,v:W.append((box(a-1e-4,b-1e-4,c+1e-4,d+1e-4),v)))
for v in(1,2):
    u=unary_union([w for w,k in W if k==v]).buffer(0);O.tri('agua',24,alza(rejilla(u,5),YW),(0,1,0))
for eje,s,q,a,b,y0,y1 in vidrios:cara('vidrio',12,eje,s,q,a,b,y0,y1);cara('vidrio',12,eje,-s,q,a,b,y0,y1)
# marcos de bronce y lamparas colgantes
for eje,s,q,a,b,y0,y1 in vidrios:
    n=max(1,round((b-a)*K/2.1))
    for k in range(n+1):
        p=a+(b-a)*k/n;x,z=(X(q),Z(p)) if eje==0 else (X(p),Z(q));O.caja('banos',26,x-.035,y0,z-.035,x+.035,y1,z+.035,'ab')
i=0
for x in np.arange(-28,33,3.7):
    for z in np.arange(-16,16.5,3.3):
        c=(int((z-D['z0'])/K),int((x-D['x0'])/K))
        if not(0<=c[0]<GH and 0<=c[1]<GW) or DE[c]!=2 or SO[c] or SO[max(0,c[0]-5):c[0]+6,max(0,c[1]-5):c[1]+6].any():continue
        b=2.35+max(0,NI[c]);O.caja('banos',26,x-.012,b+.2,z-.012,x+.012,YT,z+.012,'ab');O.caja('banos',26,x-.035,b+.1,z-.035,x+.035,b+.22,z+.035);O.caja('banos',11,x-.045,b,z-.045,x+.045,b+.1,z+.045);i+=1
print('lamparas',i,'vidrios',len(vidrios),{k:sum(len(x[0]) for x in v) for k,v in O.T.items()})
if __name__=='__main__':
    if sys.argv[1:]==['sol']:an=lambda h:math.pi*min(1,.06+h*1.04);SO=[(math.cos(an(h))*.92,max(.05,math.sin(an(h))),.42) for h in(.10,.40,.70)];hornea(O,{'fuera':(1536,40),'banos':(2048,40),'ladera':(1024,60),'agua':(512,40),'vidrio':(256,40)},{'fuera':64,'banos':200,'ladera':40,'agua':160,'vidrio':8},emite=60,agua=('agua','vidrio'),soles=SO);sys.exit()
    if sys.argv[1:]==['v']:hornea(O,{},emite=60,vista=[((48,22,62),(0,-2,4),26,.3),((0,1.0,34),(2,1.5,16),20,.3),((0,1.7,8.7),(-4,1.6,-8),16,3.2),((-20,1.4,3),(6,2,3),17,.5)])
    else:hornea(O,{'fuera':(1536,40),'banos':(2048,40),'ladera':(1024,60),'agua':(512,40),'vidrio':(256,40)},{'fuera':40,'banos':260,'ladera':32,'agua':160,'vidrio':8},piso=(90,512),emite=60,agua=('agua','vidrio'))
