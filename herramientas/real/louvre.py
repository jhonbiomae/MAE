from comun import *
D=json.load(open('marly.json'));O=Obra('louvre',-math.pi/2,(0,0,0));PED=D['PED'];AX,AZ,Y1,Y2,Y3,YA,RE=20.5,28.5,.9,2.6,4.5,21.5,2.05
rng=np.random.default_rng(6)
def T(x,z):t=np.clip(np.minimum((AX-np.abs(x))/AX,(AZ-np.abs(z))/AX),0,1);return YA+9.4*t*(1.45-.45*t)
# ---- terrazas y escaleras: se arma la planta por alturas para que no queden caras escondidas
niv=[]
def pon(x0,x1,z0,z1,y):niv.append((box(min(x0,x1),z0,max(x0,x1),z1),y))
pon(-AX,AX,-AZ,-12,Y3);pon(-AX,AX,-12,1,Y2);pon(-4,4,1,4.2,Y1)
for i in range(12):pon(-5,5,-9-(i+1)/4,-9-i/4,Y2+1.9*(i+1)/12)
for i in range(6):pon(-4,4,6-.3*(i+1),6-.3*i,Y1*(i+1)/6)
for s in(-1,1):
    for i in range(11):pon((4+7*i/11)*s,(4+7*(i+1)/11)*s,1,4.2,Y1+1.7*(i+1)/11)
    pon(11*s,14*s,1,4.2,Y2)
for x,z,a,b,y,h in PED:pon(x-a,x+a,z-b,z+b,y+h)
ARB=[[-12,-3.2],[12,-3.2],[-17.5,-10],[17.5,-10],[-13,-24],[13,-24]]
def piso(x,z):
    y=0.
    for p,h in niv:
        if p.contains(Point(x,z)):y=max(y,h)
    return y
jar=[(x,z,piso(x,z)) for x,z in ARB]
for x,z,y in jar:pon(x-.5,x+.5,z-.5,z+.5,y+.72)
niv.sort(key=lambda q:-q[1]);tapado=Polygon();pisos=[]
for p,h in niv:
    q=p.difference(tapado)
    if not q.is_empty and q.area>1e-4:pisos.append((q,h))
    tapado=tapado.union(p).buffer(0)
pisos.append((box(-AX,-AZ,AX,AZ).difference(tapado),0.));al=lambda x,z:max([h for p,h in pisos if p.buffer(1e-6).contains(Point(x,z))] or [0])
VS=np.array([v for p,h in pisos for e in bordes(p) for v in e]);pedh={round(y+h,3) for x,z,a,b,y,h in PED}
for p,h in pisos:
    ped=round(h,3) in pedh and p.area<20
    O.tri('patio',19 if ped else 20,alza(rejilla(p,7),h),(0,1,0))
    if h<=0:continue
    # frentes: hasta el nivel de lo que tiene al lado
    for a,b in bordes(p):
        d=(b-a)/np.hypot(*(b-a));n=np.array([d[1],-d[0]]);M=(a+b)/2
        if p.contains(Point(M+n*1e-3)):n=-n
        L=np.hypot(*(b-a));fs=sorted({0.,1.}|{round(float(f),6) for q in VS for f in[((q-a)@d)/L] if 1e-4<f<1-1e-4 and abs((q-a)@n)<.02})
        for f0,f1 in zip(fs,fs[1:]):
            m_=a+(b-a)*(f0+f1)/2+n*.02
            if np.any(np.abs(m_)>=(AX,AZ)):continue
            y=al(*m_)
            if y<h-.002:q0,q1=a+(b-a)*f0,a+(b-a)*f1;O.quad('patio',19,(q0[0],y,q0[1]),(q1[0],y,q1[1]),(q1[0],h,q1[1]),(q0[0],h,q0[1]),(n[0],0,n[1]))
# ---- fachadas
def fach(L,g,n,gr='muros'):
    n=np.array(n,float);pt=lambda f,y,o=0:np.array([g(f)[0],y,g(f)[1]])+n*o;u=np.array([g(1)[0]-g(0)[0],0,g(1)[1]-g(0)[1]]);nb=round(L/5.8);an=L/nb
    def pared(p,m,o=0,gr=gr):
        t=tria(p)
        if len(t):O.tri(gr,m,np.stack([np.stack([pt(f,y,o) for f,y in q]) for q in t]),n)
    def cantos(p,m,o0,o1,dentro,gr=gr):
        for a,b in bordes(p):
            M=(a+b)/2;d=(b-a)/np.hypot(*(b-a));k=np.array([d[1],-d[0]])
            if p.contains(Point(M+k*1e-3)):k=-k
            if dentro:k=-k
            O.quad(gr,m,pt(*a,o0),pt(*b,o0),pt(*b,o1),pt(*a,o1),u*k[0]+np.array([0,k[1],0]))
    def rel(p,m,o,gr=gr):pared(p,m,o,gr);cantos(p,m,0,o,False,gr)
    arco=lambda c,r,h0,h1:Polygon([(c-r,h0)]+[(c-r*math.cos(q),h1+r*math.sin(q)) for q in np.linspace(0,math.pi,15)]+[(c+r,h0)])
    # la pared baja solo hasta el piso del patio
    f=np.linspace(0,L,int(L*2)+1);pl=[al(*(np.array(g(min(L-.02,max(.02,x))))+n[[0,2]]*.03)) for x in f];base=unary_union([box(a,min(h,h2)-.02,b,Y3+.01) for a,b,h,h2 in zip(f,f[1:],pl,pl[1:]) if min(h,h2)<Y3]);muro=unary_union([box(0,Y3,L,YA),base]).buffer(0)
    for v in range(nb):
        c=(v+.5)*an;hu=[(arco(c,1.6,Y3+.1,Y3+4.2),.55,1),(box(c-.85,Y3+8.3,c+.85,Y3+11.7),.34,2),(box(c-.65,Y3+13.7,c+.65,Y3+15),.28,3)]
        for p,pr,t in hu:
            muro=muro.difference(p);cantos(p,19,0,-pr,True);pared(p,12,-pr,'vidrio')
            x0,y0,x1,y1=p.bounds;b_=[]
            if t==1:b_=[box(c-.06,y0,c+.06,y1),box(c-.92,y0,c-.80,y1-.25),box(c+.80,y0,c+.92,y1-.25),box(x0,Y3+4.1,x1,Y3+4.28),box(x0,Y3+2.,x1,Y3+2.08),box(x0,Y3+3.05,x1,Y3+3.12),box(x0,y0,x1,y0+.5)]
            if t==2:b_=[box(c-.05,y0,c+.05,y1)]+[box(x0,Y3+q-.04,x1,Y3+q+.04) for q in(9.15,10,10.85)]
            if t==3:b_=[box(c-.05,y0,c+.05,y1),box(x0,Y3+14.3,x1,Y3+14.4)]
            ma=unary_union(b_+[p.difference(p.buffer(-.09))]).intersection(p);pared(ma,26,-pr+.07,'vidrio')
        rel(arco(c,2.05,Y3+3.0,Y3+4.2).difference(arco(c,1.6,Y3+.1,Y3+4.2)),19,.10);rel(box(c-.2,Y3+5.72,c+.2,Y3+6.5),19,.2);rel(box(c-2.05,Y3+3.6,c-1.6,Y3+3.85),19,.16);rel(box(c+1.6,Y3+3.6,c+2.05,Y3+3.85),19,.16)
        for a,b in((c-1.18,c-.85),(c+.85,c+1.18)):rel(box(a,Y3+8,b,Y3+12),19,.12)
        rel(box(c-1.3,Y3+7.75,c+1.3,Y3+8.05),19,.26);rel(box(c-1.35,Y3+11.95,c+1.35,Y3+12.12),19,.3);rel(Polygon([(c-1.35,Y3+12.12),(c,Y3+12.85),(c+1.35,Y3+12.12)]).difference(Polygon([(c-1.05,Y3+12.17),(c,Y3+12.72),(c+1.05,Y3+12.17)])),19,.26)
        rel(box(c-.95,Y3+13.4,c+.95,Y3+15.3).difference(box(c-.65,Y3+13.7,c+.65,Y3+15)),19,.1)
        if v<nb-1:
            x=(v+1)*an;rel(box(x-.42,Y3,x+.42,Y3+6.05),19,.16);rel(box(x-.52,Y3+6.05,x+.52,Y3+6.4),19,.28);rel(box(x-.52,Y3,x+.52,Y3+.5),19,.24)
            p=pt(x,Y3+3.9,.42);O.caja('vidrio',11,p[0]-.13,p[1]-.2,p[2]-.13,p[0]+.13,p[1]+.22,p[2]+.13);O.caja('vidrio',26,p[0]-.17,p[1]+.22,p[2]-.17,p[0]+.17,p[1]+.3,p[2]+.17);a_=pt(x-.02,Y3+4.1,.16);c_=pt(x+.02,Y3+4.16,.42);O.caja('vidrio',26,*np.minimum(a_,c_),*np.maximum(a_,c_))
    pared(muro,19)
    for a,b,o in((6.6,6.85,.14),(6.85,7.05,.28),(7.05,7.3,.42),(12.9,13.05,.18),(13.05,13.25,.32),(15.95,16.2,.2),(16.2,16.55,.42)):rel(box(0,Y3+a,L,Y3+b),19,o)
fach(2*AX,lambda f:(-AX+f,-AZ),(0,0,1));fach(2*AX,lambda f:(-AX+f,AZ),(0,0,-1));fach(2*AZ,lambda f:(-AX,-AZ+f),(1,0,0));fach(2*AZ,lambda f:(AX,-AZ+f),(-1,0,0))
# corona del muro, vista desde arriba y desde afuera
O.tri('muros',19,alza(box(-AX-.5,-AZ-.5,AX+.5,AZ+.5).difference(box(-AX,-AZ,AX,AZ)),YA),(0,1,0))
# ---- cielo de vidrio: reticula de acero
def barra(a,b,w,h,g='finos',m=22):
    a,b=np.array(a,float),np.array(b,float);d=b-a;d/=np.linalg.norm(d);s=np.cross(d,(0,1,0));s/=np.linalg.norm(s);u=np.cross(s,d)
    A=[a+s*w,a-s*w,a-s*w-u*h,a+s*w-u*h];B=[b+s*w,b-s*w,b-s*w-u*h,b+s*w-u*h]
    for i,n in((0,u),(1,-s),(2,-u),(3,s)):j=(i+1)%4;O.quad(g,m,A[i],A[j],B[j],B[i],n)
xs=np.arange(-9,10)*AX/10;zs=np.arange(-13,14)*RE
for x in xs:
    q=sorted({-AZ,AZ}|{float(z) for z in zs}|{AZ-AX+abs(x),-(AZ-AX+abs(x))})
    for a,b in zip(q,q[1:]):
        if b-a>.02:barra((x,T(x,a),a),(x,T(x,b),b),.035,.16)
for z in zs:
    q=sorted({-AX,AX}|{float(x) for x in xs}|({AX-(AZ-abs(z)),-(AX-(AZ-abs(z)))} if AZ-abs(z)<AX else {0.}))
    for a,b in zip(q,q[1:]):
        if b-a>.02:barra((a,T(a,z),z),(b,T(b,z),z),.035,.16)
barra((0,T(0,0),-AZ+AX),(0,T(0,0),AZ-AX),.12,.4)
for s in(-1,1):
    for c in(-1,1):
        for i in range(10):a,b=AX*i/10,AX*(i+1)/10;barra((s*a,T(a,AZ-AX+a),c*(AZ-AX+a)),(s*b,T(b,AZ-AX+b),c*(AZ-AX+b)),.12,.4)
for z in zs[::4]: # tirantes
    if abs(z)<16:
        for i in range(16):a,b=-AX+2*AX*i/16,-AX+2*AX*(i+1)/16;f=lambda x:float(T(x,z))-1.7*(1-(x/AX)**2);barra((a,f(a),z),(b,f(b),z),.03,.06)
# ---- marmoles: cada estatua, una sola pieza
G={}
for M,a,b,ra,rb,t in D['CC']:
    if not t:G.setdefault(tuple(round(v,3) for v in M),[]).append((a,b,ra,rb))
for i,(M,c) in enumerate(sorted(G.items())):
    base=M[1]-.02;t=solido_capsulas(c,.042 if len(c)>8 else .03,7,3800 if len(c)>14 else 2200);O.tri('finos',21,t,None,1);e=np.concatenate([np.array(q[:2]) for q in c]);x0,x1,z0,z1=e[:,0].min(),e[:,0].max(),e[:,2].min(),e[:,2].max()
    p=[q for q in PED if abs(q[0]-M[0])<.01 and abs(q[1]-M[2])<.01][0];O.caja('patio',21,p[0]-p[2]*.86,M[1],p[1]-p[3]*.86,p[0]+p[2]*.86,M[1]+.14,p[1]+p[3]*.86,'b')
# ---- naranjos en sus cajas
for x,z,y in jar:
    t,n=follaje(rng,(x,y+3.0,z),(1.15,1.2,1.15),1100,.17);O.tri('finos',13,t,n);O.caja('finos',26,x-.05,y+.7,z-.05,x+.05,y+2.4,z+.05,'ab')
print({k:sum(len(x[0]) for x in v) for k,v in O.T.items()},len(G),'estatuas')
if __name__=='__main__':
    if sys.argv[1:]==['sol']:an=lambda h:math.pi*min(1,.06+h*1.04);SO=[(math.cos(an(h))*.92,max(.05,math.sin(an(h))),.42) for h in(.10,.40,.70)];hornea(O,{'patio':(2048,40),'muros':(2048,40),'vidrio':(512,40)},{'patio':110,'muros':90,'vidrio':48},emite=10,finos=80,soles=SO);sys.exit()
    if sys.argv[1:]==['v']:hornea(O,{},emite=10,vista=[((0,1.7,25),(0,8,-10),15,.0),((-9,1.7,12),(7,4,-6),20,.0),((-5,1.7,11),(-6,3.4,5.8),32,.0),((40,22,60),(0,9,0),24,.2)])
    else:hornea(O,{'patio':(2048,40),'muros':(2048,40),'vidrio':(512,40)},{'patio':120,'muros':100,'vidrio':32},piso=(64,512),emite=10,finos=80)
