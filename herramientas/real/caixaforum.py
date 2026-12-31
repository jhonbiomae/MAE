from comun import *
D=json.load(open('caixa.json'));O=Obra('caixaforum',math.pi/2,(8,0,0));P2=Polygon
EDI,INT,BOCA,MED=[np.array(D[k]) for k in('EDI','INT','BOCA','MED')];NUC=[np.array(n) for n in D['NUC']];TV=np.array(D['TV']);ZF=EDI[2][1]
def H(x,z):
    x,z=np.asarray(x,float),np.asarray(z,float);u=np.clip((x+18.5)/37,0,1);h=np.where(u<.316,22.1+5.2*u/.316,27.3-2.1*(u-.316)/.684);d=ZF-z;h=np.where((u>.8)&(d>8.9)&(d<11.8),21.6,h);return np.where((u>.8)&(d>=11.8)&(d<15),21.6+(h-21.6)*(d-11.8)/3.2,h)
hb=lambda x:float(H(x,ZF)) # altura sin el corte
X1=-18.5+.316*37;X2=-18.5+.8*37;ZA,ZB,ZC=ZF-8.9,ZF-11.8,ZF-15
rng=np.random.default_rng(8);edi=P2(EDI);boca=P2(BOCA).buffer(0);nuc=unary_union([P2(n) for n in NUC])
# ---- cubierta de hierro: planos exactos
def losa(zona,f,m=6):
    p=edi.intersection(zona)
    if not p.is_empty:O.tri('fuera',m,alza(rejilla(p,9),f),(0,1,0))
nor=lambda x,z:np.where(np.asarray(x)<X1,22.1+5.2*(x+18.5)/11.692,27.3-2.1*((x+18.5)/37-.316)/.684)
losa(box(-40,-40,X1,40),nor);losa(box(X1,-40,X2,40),nor);losa(box(X2,-40,40,ZC),nor);losa(box(X2,ZA,40,40),nor);losa(box(X2,ZB,40,ZA),lambda x,z:x*0+21.6);losa(box(X2,ZC,40,ZB),lambda x,z:21.6+(nor(x,z)-21.6)*(ZF-z-11.8)/3.2)
# paredes del corte de la cubierta
xe=lambda z:float(np.interp(z,[EDI[1][1],EDI[2][1]],[EDI[1][0],EDI[2][0]]))
O.quad('fuera',7,(X2,21.6,ZA),(xe(ZA),21.6,ZA),(xe(ZA),hb(xe(ZA)),ZA),(X2,hb(X2),ZA),(0,0,-1));O.tri('fuera',7,[[(X2,21.6,ZA),(X2,hb(X2),ZA),(X2,hb(X2),ZB)],[(X2,21.6,ZA),(X2,hb(X2),ZB),(X2,21.6,ZB)],[(X2,21.6,ZB),(X2,hb(X2),ZB),(X2,hb(X2),ZC)]],(1,0,0))
# ---- fachadas
YM=13.2
for i in range(4):
    A,B=EDI[i],EDI[(i+1)%4];L=np.hypot(*(B-A));U=(B-A)/L;N=np.array([U[1],-U[0]])
    if edi.contains(Point((A+B)/2+N*.01)):N=-N
    pt=lambda f,y,o=0:np.array([A[0]+U[0]*f+N[0]*o,y,A[1]+U[1]*f+N[1]*o]);n3=(N[0],0,N[1]);u3=np.array([U[0],0,U[1]])
    def pared(p,m,o=0,g='fuera'):
        t=tria(p);
        if len(t):O.tri(g,m,np.stack([np.stack([pt(f,y,o) for f,y in q]) for q in t]),n3)
    def relieve(p,m,o0,o1,g='fuera'): # algo que sale de la pared
        pared(p,m,o1,g)
        for a,b in bordes(p):
            M=(a+b)/2;d=(b-a)/np.hypot(*(b-a));k=np.array([d[1],-d[0]])
            if p.contains(Point(M+k*1e-3)):k=-k
            if o1<o0:k=-k
            O.quad(g,m,pt(*a,o0),pt(*b,o0),pt(*b,o1),pt(*a,o1),u3*k[0]+np.array([0,k[1],0]))
    va=round(L/4.7);an=L/va;arco=lambda o,w,y0,y1,f=.45:P2([(o-w,y0)]+[(o+w*q,y1+f*math.sqrt(max(0,1-q*q))) for q in np.linspace(-1,1,13)]+[(o+w,y0)])
    pano=box(0,3,L,YM);vent=[]
    if i==1: # dos ventanas nuevas, cortadas en el ladrillo
        vent=[(P2([(L-15.6,4.9),(L-12,4.9),(L-12,7.4),(L-15.6,7.4)])),box(L-5.7,9,L-4,11.6)]
    huecos=unary_union(vent) if vent else P2()
    for v in range(va):
        o=(v+.5)*an
        for y0,y1,w in((4.6,7.3,1.25),(9.3,11.4,1.05)):
            a=arco(o,w,y0,y1)
            if a.intersects(huecos.buffer(.35)):continue
            pano=pano.difference(a);pared(a,4,-.13)
            for q0,q1 in bordes(a):
                M=(q0+q1)/2;d=(q1-q0)/np.hypot(*(q1-q0));k=np.array([d[1],-d[0]]);k=k if a.contains(Point(M+k*1e-3)) else -k
                O.quad('fuera',4,pt(*q0,0),pt(*q1,0),pt(*q1,-.13),pt(*q0,-.13),u3*k[0]+np.array([0,k[1],0]))
            arc=arco(o,w+.34,y1-.12,y1,.45+.32).difference(arco(o,w,y0,y1));relieve(arc,5,0,.10);relieve(box(o-w-.3,y0-.30,o+w+.3,y0),5,0,.13)
    for q in vent:
        pano=pano.difference(q);pared(q,12,-.45)
        for q0,q1 in bordes(q):
            M=(q0+q1)/2;d=(q1-q0)/np.hypot(*(q1-q0));k=np.array([d[1],-d[0]]);k=k if q.contains(Point(M+k*1e-3)) else -k
            O.quad('fuera',8,pt(*q0,.05),pt(*q1,.05),pt(*q1,-.45),pt(*q0,-.45),u3*k[0]+np.array([0,k[1],0]))
        x0,y0,x1,y1=q.bounds
        for j in range(5):
            y=y0+(y1-y0)*(j+.5)/5;s=.25*(-1)**j;relieve(P2([(x0,y-s-.07),(x1,y+s-.07),(x1,y+s+.07),(x0,y-s+.07)]).intersection(q),6,-.3,-.2)
    pared(pano,4)
    relieve(box(-.0,12.5,L,12.72),5,0,.12);relieve(box(-.0,12.72,L,12.95),5,0,.24);relieve(box(-.0,12.95,L,YM),5,0,.36);relieve(box(0,3,L,3.16),8,0,.05);relieve(box(0,8.35,L,8.5),5,0,.08)
    # hierro: hasta el perfil quebrado de la cubierta
    fs=sorted({0,L}|{float(f) for f in np.concatenate([[ (x-A[0])/U[0] for x in(X1,X2)] if abs(U[0])>.1 else [], [(z-A[1])/U[1] for z in(ZA-1e-4,ZA+1e-4,ZB,ZC)] if abs(U[1])>.5 else []]) if 0<f<L})
    top=[(f,float(H(*(A+U*f)))) for f in fs];pp=P2([(0,YM)]+top+[(L,YM)]);cala=P2([(0,YM-9)]+[(f,h-5.0) for f,h in top]+[(L,YM-9)]) if len(top)>1 else P2()
    cala=cala.buffer(0);pared(pp.intersection(cala),6);pared(pp.difference(cala),7)
# ---- techo de la plaza: triangulos plegados de acero, con lamparas
fuera_=unary_union([boca,nuc]);C2=[]
for t in D['TT']:
    v=TV[t];p=P2(v[:,[0,2]]).difference(fuera_);K=np.linalg.solve(np.stack([v[:,0],v[:,2],np.ones(3)],1),v[:,1]);O.tri('plaza',8,alza(p,lambda x,z:K[0]*x+K[1]*z+K[2]),(0,-1,0))
    c=v.mean(0)
    if p.contains(Point(c[0],c[2]).buffer(.3)) and rng.random()<.34:C2.append((c,K))
for c,K in C2: # focos redondos
    q=np.linspace(0,2*np.pi,11)[:-1];y=c[1]-.03;O.tri('plaza',11,[[(c[0],y,c[2]),(c[0]+.16*np.cos(a),y,c[2]+.16*np.sin(a)),(c[0]+.16*np.cos(b),y,c[2]+.16*np.sin(b))] for a,b in zip(q,np.roll(q,-1))],(0,-1,0))
muros(O,'plaza',10,nuc,0,4.6)
for x0,x1,z in((11.65,16.67,-3.9),): # puertas
    for x in np.arange(x0,x1,1.67):O.quad('plaza',8,(x+.05,0,z+.02),(x+1.6,0,z+.02),(x+1.6,2.4,z+.02),(x+.05,2.4,z+.02),(0,0,1))
# boca de la escalera y vestibulo
int_=P2(INT);muros(O,'plaza',10,boca,3.0,5.7,True);O.tri('plaza',9,alza(int_.difference(boca).difference(nuc).intersection(boca.buffer(7)),4.72),(0,1,0));O.tri('plaza',8,alza(boca.buffer(7).intersection(int_),8.),(0,-1,0));muros(O,'plaza',10,boca.buffer(7).intersection(int_).simplify(.3),4.7,8,True)
for a,b in D['ARI']:
    l=LineString([(a[0],a[2]),(b[0],b[2])]).intersection(boca.buffer(5).intersection(int_))
    if l.length>1.2 and rng.random()<.6 and l.geom_type=='LineString':O.tri('plaza',11,alza(l.buffer(.05,cap_style=2),7.6),(0,-1,0))
# escalera de acero, peldano por peldano
E=np.array(D['esc']);AN=1.4;lado=lambda e,w,y:np.array([e[0]-e[3]*w,y,e[1]+e[2]*w])
for a,b in zip(E,E[1:]):
    y0,y1=a[4],b[4];O.quad('plaza',10,lado(a,-AN,y1),lado(b,-AN,y1),lado(b,AN,y1),lado(a,AN,y1),(0,1,0));O.quad('plaza',10,lado(a,-AN,y0),lado(a,AN,y0),lado(a,AN,y1),lado(a,-AN,y1),(-a[2],0,-a[3]));O.quad('plaza',10,lado(a,-AN,y0-.8),lado(b,-AN,y1-.8),lado(b,AN,y1-.8),lado(a,AN,y0-.8),(0,-1,0))
    for w in(-AN,AN):
        for s in(-1,1):o=w+s*.04;O.quad('plaza',10,lado(a,o,max(0,y0-.8)),lado(b,o,max(0,y1-.8)),lado(b,o,y1+1),lado(a,o,y0+1),(-a[3]*s,0,a[2]*s))
        O.quad('plaza',26,lado(a,w-.06,y0+1.02),lado(b,w-.06,y1+1.02),lado(b,w+.06,y1+1.02),lado(a,w+.06,y0+1.02),(0,1,0))
# ---- medianera: jardin vertical
for i in range(4):
    A,B=MED[i],MED[(i+1)%4];L=np.hypot(*(B-A));U=(B-A)/L;N=np.array([U[1],-U[0]]);N=-N if P2(MED).contains(Point((A+B)/2+N*.01)) else N
    if i!=2 and i!=3:O.quad('fuera',14,(A[0],0,A[1]),(B[0],0,B[1]),(B[0],24,B[1]),(A[0],24,A[1]),(N[0],0,N[1]));continue
    # las dos caras hacia la plaza llevan plantas
    nx,ny=int(L/.32),75;f=np.linspace(0,L,nx+1);y=np.linspace(0,24,ny+1);FF,YY=np.meshgrid(f,y);bu=.28*(1+np.sin(FF*.9+np.sin(YY*.5)*2)*np.sin(YY*.62+np.sin(FF*.6)*1.7))+.14*rng.random(FF.shape)**2;bu*=np.minimum(1,np.minimum(FF,L-FF)/.4)*np.minimum(1,(24.2-YY)/.4);PP=np.stack([A[0]+U[0]*FF+N[0]*bu,YY,A[1]+U[1]*FF+N[1]*bu],2)
    a,b,c,d=PP[:-1,:-1],PP[:-1,1:],PP[1:,1:],PP[1:,:-1];O.tri('jardin',13,np.concatenate([np.stack([a,b,c],2).reshape(-1,3,3),np.stack([a,c,d],2).reshape(-1,3,3)]),(N[0],0,N[1]),1)
    n=int(L*24*4.2);f_,y_=rng.random(n)*L,.15+rng.random(n)*23.9;b_=.12+.28*(1+np.sin(f_*.9+np.sin(y_*.5)*2)*np.sin(y_*.62+np.sin(f_*.6)*1.7))+.12*rng.random(n);p=np.stack([A[0]+U[0]*f_+N[0]*b_,y_,A[1]+U[1]*f_+N[1]*b_],1);v=np.array([N[0],0,N[1]]);ca=np.array([0,-1.,0])+.75*rng.normal(size=(n,3))+v*.5;ca/=np.linalg.norm(ca,axis=1)[:,None];la=np.cross(ca,v+.5*rng.normal(size=(n,3)));la/=np.linalg.norm(la,axis=1)[:,None];l=.13+.17*rng.random((n,1));O.tri('finos',13,np.stack([p-la*l*.45,p+la*l*.45,p+ca*l*1.5],1),np.repeat(v[None],n,0)+np.array([0,.4,0]))
O.tri('fuera',9,alza(P2(MED),24.),(0,1,0))
# ---- suelo: la plaza y la calle de atras, mas alta
q=np.linspace(0,2*np.pi,97)[:-1];zona=P2(np.stack([8+37*np.sign(np.cos(q))*np.abs(np.cos(q))**.5,32*np.sign(np.sin(q))*np.abs(np.sin(q))**.5],1));med=P2(MED)
pl=zona.intersection(box(-15,-50,60,50)).difference(nuc).difference(med);O.tri('suelo',9,alza(rejilla(pl,8),.012),(0,1,0))
for i in range(6):
    x1,x0=-15-.55*i,-15-.55*(i+1);y=1.9*(i+1)/6;p=zona.intersection(box(x0,-50,x1,50));O.tri('suelo',9,alza(p,y),(0,1,0));a=zona.intersection(LineString([(x1,-50),(x1,50)]));z0,z1=a.bounds[1],a.bounds[3];O.quad('suelo',9,(x1,y-1.9/6,z0),(x1,y-1.9/6,z1),(x1,y,z1),(x1,y,z0),(1,0,0));muros(O,'suelo',9,p,0,y,filtro=lambda M:x0+.01<M[0]<x1-.01)
ca=zona.intersection(box(-60,-50,-18.3,50));O.tri('suelo',9,alza(rejilla(ca,8),1.9),(0,1,0));muros(O,'suelo',9,ca,0,1.9,filtro=lambda M:M[0]<-18.31)
if __name__=='__main__':
    if sys.argv[1:]==['v']:hornea(O,{},emite=14,vista=[((52,9,46),(6,11,4),24,.4),((26,1.7,38),(8,8,10),20,.4),((22,1.7,16),(-6,2.6,-4),16,2.2),((3,1.7,7.3),(-6,3.4,2),16,2.4)])
    else:hornea(O,{'fuera':(2048,40),'plaza':(1536,40),'jardin':(512,89),'suelo':(1024,40)},{'fuera':40,'plaza':160,'jardin':40,'suelo':96},piso=(72,768),emite=14)
