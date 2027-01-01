"""Lo que se ve al cortar CaixaForum en su pagina: vestibulo, dos salas, el cafe de arriba y el sotano con el auditorio."""
from caixaforum import *
import os
MAT.update({28:(.30,.20,.13),29:(.05,.045,.045),30:(.45,.45,.44)})
hueco=P2([((a-316)*.0728,(b-455)*.0728) for a,b in((280,683),(346,683),(346,655),(379,655),(379,803),(280,783))]);int_=P2(INT);nucS=nuc.difference(hueco);pl=int_.difference(nucS).buffer(0)
bz=boca.buffer(.12)
def vest(t): # el vestibulo corto del salon blanco: aqui lo reemplaza el completo
    c=t.mean(1);return np.array([q[1]>4.69 and (q[1]>6.05 or not bz.contains(Point(q[0],q[2]))) for q in c])
def sala(y0,y1,piso,techo,hoyo=None,mu=25):
    p=pl if hoyo is None else pl.difference(hoyo);O.tri('interior',piso,alza(rejilla(p,9),y0+.004),(0,1,0));O.tri('interior',techo,alza(rejilla(pl,9),y1),(0,-1,0)) if not callable(y1) else None
    muros(O,'interior',mu,pl,y0,y1,True)
def tiras(y,paso,a=.07,cada=1,lar=5.):
    for i,x in enumerate(np.arange(-17,18,paso)):
        for z in np.arange(-28,28,lar+1.2):
            q=box(x-a,z,x+a,z+lar)
            if pl.buffer(-.4).contains(q):O.caja('interior',11,x-a,y-.05,z,x+a,y-.005,z+lar,'a')
def panel(x0,z0,x1,z1,y0,h): # muro suelto de exposicion, con cuadros por las dos caras
    g=box(min(x0,x1)-.12,min(z0,z1)-.12,max(x0,x1)+.12,max(z0,z1)+.12)
    if not pl.buffer(-.8).contains(g):return
    a,b,c,d=g.bounds;O.caja('interior',25,a,y0,b,c,y0+h,d,'b');L=max(c-a,d-b);eje=c-a>d-b;n=int(L/2.6)
    for s in(-1,1):
        for i in range(n):
            m=(i+.5)*L/n;w,k=.55+.5*rng.random(),.7+.8*rng.random();y=y0+1.6
            if eje:z=(b if s<0 else d)+s*.05;O.caja('interior',30,a+m-w,y-k/2,min(z,z-s*.05),a+m+w,y+k/2,max(z,z-s*.05))
            else:x=(a if s<0 else c)+s*.05;O.caja('interior',30,min(x,x-s*.05),y-k/2,b+m-w,max(x,x-s*.05),y+k/2,b+m+w)
def cuadros(y0): # cuadros en los muros de afuera
    for i in range(4):
        A,B=INT[i],INT[(i+1)%4];L=np.hypot(*(B-A));U=(B-A)/L;N=np.array([-U[1],U[0]]);N=N if int_.contains(Point((A+B)/2+N*.3)) else -N
        for f in np.arange(2.5,L-2,3.9):
            w,h=.6+.9*rng.random(),.8+1.1*rng.random();c=A+U*f
            if nuc.distance(Point(*(c+N*.3)))<w+.3:continue
            P=lambda u,y,o:(c[0]+U[0]*u+N[0]*o,y,c[1]+U[1]*u+N[1]*o);y=y0+1.65;O.quad('interior',30,P(-w,y-h/2,.05),P(w,y-h/2,.05),P(w,y+h/2,.05),P(-w,y+h/2,.05),(N[0],0,N[1]))
            for a,b,nn in((-w,-w,-1),(w,w,1)):O.quad('interior',29,P(a,y-h/2,0),P(a,y-h/2,.05),P(a,y+h/2,.05),P(a,y+h/2,0),(U[0]*nn,0,U[1]*nn))
            O.quad('interior',29,P(-w,y+h/2,0),P(w,y+h/2,0),P(w,y+h/2,.05),P(-w,y+h/2,.05),(0,1,0))
# vestibulo: piso de acero, techo oscuro con la red de tubos
sala(4.7,8.,10,8,boca,10)
for a,b in D['ARI']:
    l=LineString([(a[0],a[2]),(b[0],b[2])]).intersection(pl.buffer(-.5))
    if l.geom_type=='LineString' and l.length>1. and rng.random()<.62:
        q=np.array(l.coords);d=(q[1]-q[0])/l.length;n=np.array([-d[1],d[0]])*.035;v=[q[0]-n,q[1]-n,q[1]+n,q[0]+n];O.quad('interior',11,*[(x,7.55,z) for x,z in v],(0,-1,0))
for x,z in((11,4),(-13,10)):O.caja('interior',8,x-2.2,4.7,z-.45,x+2.2,5.75,z+.45,'b') if pl.contains(box(x-2.3,z-.5,x+2.3,z+.5)) else None
# dos salas blancas
for y0,y1 in((8.9,14.2),(15.1,20.5)):
    sala(y0,y1,28,25);tiras(y1,3.4);cuadros(y0)
    for x0,z0,x1,z1 in((-9,8,-9,18),(4,10,12,10),(-4,-3,4,-3),(-12,-6,-12,0),(6,-22,6,-14),(-10,-20,-2,-20),(13,12,13,22)) if y0<10 else ((-6,10,4,10),(-10,-4,-10,4),(10,4,10,12),(-3,-22,-3,-14),(4,-18,12,-18),(-12,16,-12,24)):panel(x0,z0,x1,z1,y0,3.4)
# arriba: cafe y oficinas, bajo la cubierta inclinada
H5=lambda x,z:float(H(x,z))-.5
for zo,f in((box(-40,-40,X1,40),nor),(box(X1,-40,X2,40),nor),(box(X2,-40,40,ZC),nor),(box(X2,ZA,40,40),nor),(box(X2,ZB,40,ZA),lambda x,z:x*0+21.6),(box(X2,ZC,40,ZB),lambda x,z:21.6+(nor(x,z)-21.6)*(ZF-z-11.8)/3.2)):
    p=pl.intersection(zo)
    if not p.is_empty:O.tri('interior',25,alza(rejilla(p,8),lambda x,z,f=f:np.maximum(f(x,z)-.5,21.42)),(0,-1,0))
O.tri('interior',28,alza(rejilla(pl,9),21.404),(0,1,0));muros(O,'interior',25,pl,21.4,lambda x,z:max(21.42,H5(x,z)),True)
for x in np.arange(-15,15,2.6):
    for z in np.arange(-26,26,2.9):
        if not pl.buffer(-.9).contains(Point(x,z)) or H5(x,z)<24:continue
        if rng.random()<.5:O.caja('interior',29,x-.4,22.1,z-.4,x+.4,22.15,z+.4);O.caja('interior',29,x-.04,21.4,z-.04,x+.04,22.1,z+.04,'ab');[O.caja('interior',28,x+dx-.2,21.83,z+dz-.2,x+dx+.2,21.88,z+dz+.2) for dx,dz in((.75,0),(-.75,0))]
        b=23.1;O.caja('interior',29,x-.008,b+.2,z-.008,x+.008,H5(x,z),z+.008,'ab');O.caja('interior',11,x-.11,b,z-.11,x+.11,b+.2,z+.11)
# sotano: auditorio, gradas y sala de abajo
SOT=P2([((a-316)*.0728,(b-455)*.0728) for a,b in((72,70),(642,100),(642,856),(72,748))]);ns=SOT.difference(nucS).buffer(0)
Z=lambda a,b:ns.intersection(box(a,-60,b,60))
aud,foy,baj=Z(-60,-6.3),Z(-5.9,1.5),Z(7,60)
for p,y,m,t in((aud,-5.2,28,8),(foy,-5.2,2,25),(baj,-8.,2,25)):O.tri('interior',m,alza(rejilla(p,9),y+.004),(0,1,0));O.tri('interior',t,alza(rejilla(p,9),-1.3),(0,-1,0));muros(O,'interior',28 if p is aud else 25,p,y,-1.3,True,filtro=(lambda M:abs(M[0]-1.5)>.02) if p is foy else (lambda M:abs(M[0]-7)>.02) if p is baj else None)
g=Z(1.5,7);O.tri('interior',25,alza(rejilla(g,9),-1.3),(0,-1,0));muros(O,'interior',25,g,-8,-1.3,True,filtro=lambda M:1.52<M[0]<6.98)
for i in range(16):
    a,b=1.5+5.5*i/16,1.5+5.5*(i+1)/16;y=-5.2-2.8*(i+1)/16;q=Z(a,b);O.tri('interior',2,alza(q,y),(0,1,0))
    for w in partes(Z(a-.001,a+.001)):x0,z0,x1,z1=w.bounds;O.quad('interior',2,(a,y,z0),(a,y,z1),(a,y+.175,z1),(a,y+.175,z0),(1,0,0))
for x in np.arange(-17,-8.6,.95):
    for z0 in np.arange(-22,16,.62):
        if aud.buffer(-.5).contains(Point(x,z0)) and not -3.2<z0<-1.8:O.caja('interior',29,x-.26,-5.2,z0-.25,x+.2,-4.78,z0+.25,'b');O.caja('interior',29,x-.34,-4.95,z0-.25,x-.24,-4.25,z0+.25,'b')
def tb(p,y,paso):
    a,b,c,d=p.bounds
    for x in np.arange(a+1.5,c-1,paso):
        for z in np.arange(b+1.5,d-3,4.6):
            if p.buffer(-.4).contains(box(x-.06,z,x+.06,z+3.4)):O.caja('interior',11,x-.06,y-.05,z,x+.06,y-.005,z+3.4,'a')
tb(foy,-1.3,2.6);tb(baj,-1.3,3.4);tb(aud,-1.3,4.2)
if __name__=='__main__':
    O.T['plaza']=[(t[~v],m[~v],s[~v]) for t,m,s in O.T['plaza'] for v in [vest(t)]];print({k:sum(len(x[0]) for x in v) for k,v in O.T.items()})
    if sys.argv[1:]==['v']:hornea(O,{},emite=5,vista=[((-3,6.3,6),(8,6,-8),17,1.2),((-13,10.5,22),(6,10.6,-10),17,1.),((-15,22.9,0),(8,22.6,-6),17,1.3),((-8,-3.2,10),(-16,-4,-4),16,1.6)])
    else:
        O.k='caixa_int'
        if os.environ.get('SOLO'):O.T={'interior':O.T['interior']} # solo la malla, con la luz ya guardada
        hornea(O,{'interior':(2048,40)},{'interior':120},emite=5)
