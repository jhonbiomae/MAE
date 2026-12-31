#!/usr/bin/env python3
"""Hace las maquetas de puntos del salon blanco (live/salon/*.bin y maquetas.json) (1:1, en metros) a partir de las paginas de los edificios.
1) sirve el repo en http://localhost:8411  2) python3 herramientas/maquetas.py captura  3) python3 herramientas/maquetas.py
Necesita playwright, numpy y Chrome. Los datos intermedios quedan en /tmp/maquetas, fuera del repo.
Formato: puntos (3 int16 + tamano + muro que solo se ve desde adentro), vertices (4 int16), indices uint16 y los planos por donde se camina (uint8, 255 es muro)."""
import re, sys, os, time, json, base64, numpy as np
REPO=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.makedirs("/tmp/maquetas",exist_ok=True);os.chdir("/tmp/maquetas")
def captura():
    from playwright.sync_api import sync_playwright
    H="""(()=>{const o=WebGLRenderingContext.prototype.bufferData;window.__b=[];WebGLRenderingContext.prototype.bufferData=function(t,d,u){if(d&&d.length)window.__b.push(new Float32Array(d));return o.apply(this,arguments)}})()"""
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
        for k in("bruderklaus","caixaforum","louvre","vals","teshima"):
            q=b.new_page(viewport={"width":1200,"height":900});q.add_init_script(H);q.goto(f"http://localhost:8411/{k}/")
            q.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,250))}}");q.wait_for_function("__b.length>=4",timeout=90000);q.wait_for_timeout(500)
            L=q.evaluate("__b.map(a=>a.length)");print(k,L)
            for nom,i in zip(("puntos","malla"),sorted(range(len(L)),key=lambda i:-L[i])): # los puntos son lo mas largo y despues la malla
                t=q.evaluate("i=>{const u=new Uint8Array(__b[i].buffer);let s='';for(let k=0;k<u.length;k+=32768)s+=String.fromCharCode(...u.subarray(k,k+32768));return btoa(s)}",i);np.save(f"{k}_{nom}.npy",np.frombuffer(base64.b64decode(t),np.float32))
            q.close()
        # por donde se camina: pisos y muros, preguntados a las funciones de cada pagina. Cada plano es una cuadricula de alturas; -99 es muro
        for k,f,ini,exp,grids in(
            ("bruderklaus","capilla.js","  const inDoor =","pent:G.pent,zd,cav:G.cav,oc",[("p",-4.5,-3.6,.08,113,113,"(x,z)=>dentro(x,z)&&!inCav(x,1.2,z)&&!inDoor(x,.7,z)?-99:0")]),
            ("caixaforum","caixa.js","const start = () => {","TW,TH,BX,BZ,K,EDI,NUC,MED,ZF",[("p",-30,-33,.25,304,264,"(x,z)=>{if(NUC.some(n=>dentroP(n,x,z))||dentroP(MED,x,z))return -99;for(let s=0;s<=LE;s+=.15){const[a,b]=enE(s);if(hE(s)>.4&&hE(s)<2.9&&Math.hypot(x-a,z-b)<AN+.1)return -99}return suelo(x)}")]),
            ("louvre","marly.js","const start = () => {","AX",[("p",-20.5,-28.5,.15,274,380,"(x,z)=>PED.some(([a,b,c,d])=>Math.abs(x-a)<c+.1&&Math.abs(z-b)<d+.1)?-99:piso(x,z)")]),
            ("vals","termas.js","const start = () => {","X0",[("a",-47,-43,.25,376,360,"(x,z)=>{if((x/47)**2+((z-2)/45)**2>1)return -15.1;const d=den(x,z);return d===2||muro(x,z)?5.55:d?-99:terr(x,z)}"),("p",-30,-17.5,.12,540,290,"(x,z)=>muro(x,z)||!den(x,z)?-99:piso(x,z)")]),
            ("teshima","gota.js","  const FIN = suave(1)","E1,E2,cafe:G.cafe,boca:G.boca",[("p",-54,-34,.25,350,216,"(x,z)=>libre(x,z)||Math.hypot(x+2,z+3)>=45&&!enCafe(x,z,1.08)?0:-99"),("t",-32,-25,.25,256,178,"(x,z)=>Fq(x,z)>0&&!tras(x,z)?Math.sqrt(Fq(x,z)):0")])):
            q=b.new_page(viewport={"width":1200,"height":900});src=open(f"{REPO}/{k}/{f}").read();assert src.count(ini)==1
            pon="window.__g={%s,planos:[%s]};"%(exp,",".join("{n:'%s',x0:%s,z0:%s,d:%s,w:%s,h:%s,f:%s}"%g for g in grids))
            if k=="bruderklaus":ini="  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());"
            if k=="caixaforum":pon="{const m=mapas()[0];"+pon.replace("window.__g={","window.__g={m1:Array.from(m.filter((v,i)=>i%4===0)),")+"}"
            src=src.replace(ini,pon+ini,1);q.route(re.compile(re.escape(f)+r"(\?|$)"),lambda r:r.fulfill(body=src,content_type="text/javascript"));q.on("pageerror",lambda e:print("JS",e));q.goto(f"http://localhost:8411/{k}/")
            q.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,200))}}");q.wait_for_function("window.__g",timeout=60000)
            d=q.evaluate("()=>{const {planos,...r}=__g;r.planos=planos.map(g=>{const v=[];for(let j=0;j<g.h;j++)for(let i=0;i<g.w;i++)v.push(g.f(g.x0+(i+.5)*g.d,g.z0+(j+.5)*g.d));return {...g,f:0,v}});return r}");json.dump(d,open(k+"_plano.json","w"));print(k,[(g["n"],min(g["v"]),max(g["v"])) for g in d["planos"]]);q.close()
        b.close()
if sys.argv[1:]==["captura"]:captura();sys.exit()
rng=np.random.default_rng(5); OUT=REPO+"/live/salon/"; META={}
L=np.array([.38,.82,.42]);L/=np.linalg.norm(L)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mix=lambda a,b,t:a+(b-a)*t
def dentro(x,z,P):
    P=np.array(P);r=np.zeros(len(x),bool)
    for i in range(len(P)):
        a,b=P[i],P[(i+1)%len(P)];c=(a[1]>z)!=(b[1]>z)
        with np.errstate(all='ignore'):r^=c&(x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])
    return r
def borde(x,z,P): # distancia al contorno
    d=np.full(len(x),1e9);P=np.array(P)
    for i in range(len(P)):
        a,b=P[i],P[(i+1)%len(P)];e=b-a;t=np.clip(((x-a[0])*e[0]+(z-a[1])*e[1])/(e@e),0,1);d=np.minimum(d,np.hypot(x-a[0]-t*e[0],z-a[1]-t*e[1]))
    return d
def orden(p): # de lo grueso a lo fino: cualquier principio de la lista cubre el edificio parejo, sin manchas
    N=len(p);libre=np.ones(N,bool);base=rng.permutation(N);sal=[];h=np.ptp(p,axis=0).max()/12
    while libre.any() and h>1e-3:
        q=np.floor(p/h+.37).astype(np.int64);q-=q.min(0);K=q.max(0)+1;c=q[:,0]*K[1]*K[2]+q[:,1]*K[2]+q[:,2];oc=np.unique(c[~libre]) if len(sal) else np.array([],int)
        j=base[libre[base]];j=j[~np.isin(c[j],oc)];_,f=np.unique(c[j],return_index=True);e=j[f];e=rng.permutation(e);sal.append(e);libre[e]=False;h/=1.26
    sal.append(base[libre[base]]);return np.concatenate(sal)
def aristas(t,ang=28): # las lineas que definen la forma: donde cambia el plano o donde termina una cara
    from collections import defaultdict
    n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);l=np.linalg.norm(n,axis=1);t=t[l>1e-6];n=n[l>1e-6]/l[l>1e-6][:,None]
    g=np.where(np.abs(n).max(1)[:,None]==np.abs(n),np.sign(n),0).sum(1);n=n*np.where(g<0,-1,1)[:,None];off=(n*t[:,0]).sum(1)
    q=np.round(t*50).astype(int);E=defaultdict(list);PL_=defaultdict(list)
    for i in range(len(t)):
        PL_[(*np.round(n[i]*40).astype(int),round(off[i]*8))].append(i)
        for a,b in((0,1),(1,2),(2,0)):
            A,B=tuple(q[i,a]),tuple(q[i,b])
            if A!=B:E[(A,B) if A<B else (B,A)].append((i,a,b))
    PL_={k:np.array(v) for k,v in PL_.items()};co=np.cos(np.radians(ang));S=[]
    for k,v in E.items():
        i,a,b=v[0];N=n[[x[0] for x in v]];D=np.abs(N@N.T)
        if len(v)>1 and D.min()>co:continue
        A,B=t[i,a],t[i,b];L=np.linalg.norm(B-A)
        if L<.09:continue
        fuera=len(v)==1 or None
        for (j,a1,b1) in v[:3]:
            nn=n[j];w=np.cross(nn,B-A);w/=np.linalg.norm(w);C=t[j].mean(0);M=(A+B)/2;w*=-np.sign(w@(C-M)) or 1;O=M+w*.03;kk=np.round(nn*40).astype(int);tap=False
            for d in(-1,0,1):
                I=PL_.get((*kk,round(off[j]*8)+d))
                if I is None:continue
                T=t[I];s=[np.cross(T[:,(e+1)%3]-T[:,e],O-T[:,e])@nn for e in range(3)]
                if (((s[0]>-1e-4)&(s[1]>-1e-4)&(s[2]>-1e-4))|((s[0]<1e-4)&(s[1]<1e-4)&(s[2]<1e-4))).any():tap=True;break
            if not tap:S.append([A,B]);break
    return np.array(S)
def guarda(slug,p,s,cul,tri,una,n,c,D,det=(),base=None): # base: malla para sacar las aristas, si no es la misma; # det: lineas de detalle (a, b, muro)
    """p puntos, s tamano, cul 0..4 muro que solo se ve desde adentro, tri triangulos (k,3,3), una triangulos de una sola cara"""
    c=np.array(c,float);i=orden(p)
    if len(i)>n: s=s*np.minimum(1.6,np.sqrt(len(i)/n))**.75;i=i[:n]
    p=p[i]-c;s=s[i];cul=cul[i];V=np.concatenate([tri,una]).reshape(-1,3)-c;m=max(np.abs(p).max(),np.abs(V).max());k=m/32760
    a=np.zeros(len(p),np.dtype([('p','<i2',3),('s','u1'),('c','u1')]));a['p']=np.round(p/k);sm=s.max();a['s']=np.clip(np.round(s/sm*255),1,255);a['c']=cul
    q=np.round(V/k).astype(np.int16);u,inv=np.unique(q,axis=0,return_inverse=True);inv=inv.reshape(-1,3);nd=len(tri)
    ok=(inv[:,0]!=inv[:,1])&(inv[:,1]!=inv[:,2])&(inv[:,0]!=inv[:,2]);n2=ok[:nd].sum();inv=inv[ok];assert len(u)<65536,len(u)
    v=np.zeros((len(u),4),np.int16);v[:,:3]=u
    b=a.tobytes()+v.tobytes()+inv.astype(np.uint16).tobytes();G=[]
    ar=aristas(np.concatenate([tri,una]) if base is None else base);ln=np.zeros((len(ar)*2,4),np.int16);ln[:,:3]=np.round((ar.reshape(-1,3)-c)/k);ln[:,3]=10
    if len(det):
        dl=np.zeros((len(det)*2,4),np.int16);dl[:,:3]=np.round((np.array([[a,b] for a,b,_ in det],float).reshape(-1,3)-c)/k);dl[:,3]=np.repeat([q for _,_,q in det],2);ln=np.concatenate([ln,dl])
    lo_=len(b);b+=b"\0"*(-len(b)%4);lo_=len(b);b+=ln.tobytes()
    for g in D["planos"]:
        h=np.array(g["v"],float);mu=h<-90;y0=h[~mu].min();q0=max((h[~mu].max()-y0)/250,.002);G.append(dict(n=g["n"],o=len(b),x=round(g["x0"]-c[0],3),z=round(g["z0"]-c[2],3),d=g["d"],w=g["w"],h=g["h"],y=round(float(y0-c[1]),3),q=round(float(q0),5)));b+=np.where(mu,255,np.round((h-y0)/q0)).astype(np.uint8).tobytes()
    open(OUT+slug+".bin","wb").write(b)
    META[slug]=dict(n=len(a),v=len(u),i=int(n2*3),u=int((len(inv)-n2)*3),k=float(f"{k:.6g}"),s=float(f"{sm:.4g}"),lo=[round(float(x),2) for x in p.min(0)],hi=[round(float(x),2) for x in p.max(0)],g=G,l=[lo_,len(ln)]);print(slug,len(b),META[slug])
def quad(a,b,c,d):return [[a,b,c],[a,c,d]]
def malla(f):t=np.load(f).reshape(-1,3,4).astype(float);return t[:,:,:3],np.floor(t[:,0,3]+.5)
NO=np.zeros((0,3,3))
PL={k:json.load(open(k+"_plano.json")) for k in("bruderklaus","caixaforum","louvre","vals","teshima")}
area=lambda t:np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1)/2
# ---- Bruder Klaus: por fuera, la puerta triangular y el vacio
D=PL['bruderklaus'];a=np.load('bruderklaus_puntos.npy').reshape(-1,6).astype(float);k=np.floor(a[:,5]+.001);m=(k<3)|((k==3)&(np.hypot(a[:,0],a[:,2])<13));p=a[m,:3];s=a[m,3].copy();kk=k[m]
t,w=malla('bruderklaus_malla.npy');zd=D['zd'];ce=t.mean(1);pu=(ce[:,0]>1.3)&(np.abs(ce[:,2]-zd)<.55*(1-ce[:,1]/3.4));T=[t[(w==1)&~pu]];cav=lambda x,z:dentro(x,z,D['cav'])
tu=t[w==2];N=14;Q=[]
for A,B,C in tu[::2]: # el pasillo, en tiras, sin lo que cae dentro del vacio
    DD=A+C-B
    for i in range(N):
        a0,b0,c0,d0=A+(B-A)*i/N,A+(B-A)*(i+1)/N,DD+(C-DD)*(i+1)/N,DD+(C-DD)*i/N
        if a0[0]>1.5:Q+=quad(a0,b0,c0,d0)
P5=D['pent'];HT=12.
for i in range(5):
    A,B=np.array(P5[i]),np.array(P5[(i+1)%5])
    if min(A[0],B[0])>3.5 and (A[1]-zd)*(B[1]-zd)<0:
        sg=1 if B[1]>A[1] else -1;X3=(A[0]+B[0])/2;a0,a1=[A[0],0,A[1]],[B[0],0,B[1]];u0,u1=[A[0],HT,A[1]],[B[0],HT,B[1]];l,tp,r=[X3,0,zd-.55*sg],[X3,3.4,zd],[X3,0,zd+.55*sg];Q+=[[a0,l,tp],[a0,tp,u0],[u0,tp,u1],[tp,r,a1],[tp,a1,u1]];print('puerta',i)
    else:Q+=quad([A[0],0,A[1]],[B[0],0,B[1]],[B[0],HT,B[1]],[A[0],HT,A[1]])
T.append(np.array(Q));DET=[]
for j in range(1,24):
    for i in range(5):
        A,B=np.array(P5[i]),np.array(P5[(i+1)%5]);y=j*.5
        if min(A[0],B[0])>3.5 and (A[1]-zd)*(B[1]-zd)<0 and y<3.4:
            m_=.55*(1-y/3.4);sg=1 if B[1]>A[1] else -1;X3=(A[0]+B[0])/2;DET+=[([A[0],y,A[1]],[X3,y,zd-m_*sg],0),([X3,y,zd+m_*sg],[B[0],y,B[1]],0)]
        else:DET.append(([A[0],y,A[1]],[B[0],y,B[1]],0))
guarda('bruderklaus',p,s,np.where(kk<3,8,0),np.concatenate(T),NO,95000,[0,0,.5],D,DET)
# ---- CaixaForum
d=PL['caixaforum'];M=np.array(d['m1']).reshape(d['TH'],d['TW'])
def H(x,z):
    u=np.clip((x+18.5)/37,0,1);h=np.where(u<.316,22.1+5.2*u/.316,27.3-2.1*(u-.316)/.684);D=d['ZF']-z;h=np.where((u>.8)&(D>8.9)&(D<11.8),21.6,h);return np.where((u>.8)&(D>=11.8)&(D<15),21.6+(h-21.6)*(D-11.8)/3.2,h)
a=np.load('caixaforum_puntos.npy').reshape(-1,6).astype(float);k=np.floor(a[:,5]+.001);x,y,z=a[:,0],a[:,1],a[:,2];de=dentro(x,z,d['EDI']);bo=borde(x,z,d['EDI'])
ve=~de|(bo<.95)|(y>H(x,z)-1.6)|((y>-.1)&(y<4.8)&(rng.random(len(a))<.8));en=((x-8)/38)**4+(z/33)**4<1
m=en&(y>-.05)&((k==0)&ve|(k==3)&(rng.random(len(a))<.7)|(k==4)&(rng.random(len(a))<.5));p=a[m,:3];s=a[m,3].copy()
t,w=malla('caixaforum_malla.npy');T=[t[(w==0)&(t[:,:,1].min(1)>=-.01)],t[(w==2)|(w==6)|(w==7)]]
r=t[w==5];c=r.mean(1);T.append(r[dentro(c[:,0],c[:,2],d['EDI'])&(borde(c[:,0],c[:,2],d['EDI'])>.3)]-[0,.12,0]) # la cubierta, solo sobre el edificio
Q=[]
for P,y0 in((d['EDI'],4.7),(d['NUC'][0],0),(d['NUC'][1],0),(d['NUC'][2],0)):
    for i in range(4):
        A,B=np.array(P[i]),np.array(P[(i+1)%4]);N=max(1,int(np.hypot(*(B-A))/1.2)) if y0 else 1
        for j in range(N):
            q0,q1=A+(B-A)*j/N,A+(B-A)*(j+1)/N;h0,h1=(float(min(H(np.array(q[0]),np.array(q[1])),24 if not y0 else 99)) for q in(q0,q1));Q+=quad([q0[0],y0,q0[1]],[q1[0],y0,q1[1]],[q1[0],h1-.15,q1[1]],[q0[0],h0-.15,q0[1]])
DET=[]
for i in range(4): # ventanas ciegas, cornisa y laminas de hierro
    A,B=np.array(d['EDI'][i]),np.array(d['EDI'][(i+1)%4]);Lf=np.hypot(*(B-A));U=(B-A)/Lf;va=round(Lf/4.7);an=Lf/va;pt=lambda f,y:[A[0]+U[0]*f,y,A[1]+U[1]*f];ho=lambda f:float(H(np.array(A[0]+U[0]*f),np.array(A[1]+U[1]*f)))
    for v in range(va):
        o=(v+.5)*an
        for y0,y1,w_ in((4.75,7.5,1.25),(9.3,11.6,1.05)):
            for g in(0,.28):
                W_=w_+g;arc=[(o+W_*q,y1+(.45+g*.9)*np.sqrt(max(0,1-q*q))) for q in np.linspace(-1,1,9)];pl=[(o-W_,y0-g*(y0>5))]+arc+[(o+W_,y0-g*(y0>5))]
                DET+=[(pt(*a),pt(*b),0) for a,b in zip(pl,pl[1:]+pl[:1])]
    for y in(12.55,12.9,13.2):DET.append((pt(0,y),pt(Lf,y),0))
    for f in np.arange(1.8,Lf,1.8):DET.append((pt(f,13.2),pt(f,ho(f)),0))
    for y in np.arange(13.2+1.62,27.4,1.62):
        ini=None
        for f in np.arange(0,Lf+.01,.3):
            ok=ho(min(f,Lf))>y
            if ok and ini is None:ini=f
            if ini is not None and (not ok or f+.3>Lf+.01):DET.append((pt(ini,y),pt(min(f,Lf),y),0));ini=None
T.append(np.array(Q));guarda('caixaforum',p,s,np.where((k[m]==0)&(p[:,0]<18.6)|(k[m]>=3),8,0),np.concatenate(T),NO,125000,[8,0,0],d,DET)
# ---- Cour Marly: la luz de la cubierta dibuja las sombras, como en la pagina
a=np.load('louvre_puntos.npy').reshape(-1,9).astype(float);k=np.floor(a[:,5]+.001);n=a[:,6:9];m=np.isin(k,[0,1,3,5,6,7,8]);a,k,n=a[m],k[m],n[m];p=a[:,:3];s=a[:,3].copy()
q=p+L*((26-p[:,1])/max(L[1],.12))[:,None];ent=(np.abs(q[:,0])<20.5)&(np.abs(q[:,2])<28.5);g=np.abs((q[:,[0,2]]/2.05+.5)%1-.5)*2.05;li=ent*ss(.1,.24,g.min(1))*np.maximum(0,n@L)
f=np.where(k==3,mix(1.75,.5,np.minimum(1,li*1.5)),mix(np.where(k<.5,1.75,1.5),np.where(k<.5,.45,.75),np.minimum(1,li*1.25)));f=np.where(k==8,mix(1.15,.45,np.minimum(1,li*1.4+.45*n[:,1])),f);s*=np.where(np.isin(k,[0,1,3,8]),f,1)
cu=np.zeros(len(p));wall=((k==1)|(k==7))&(p[:,1]<21.4)
for v,(e,sg) in enumerate(((0,1),(0,-1),(2,1),(2,-1)),1):
    lim=20.45 if e==0 else 28.4;cu[wall&(p[:,e]*-sg>lim)]=v  # normal hacia adentro
t,w=malla('louvre_malla.npy');ar=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1)/2;gr=t[(w==0)&(ar>.02)]
u=t[w>0].copy();cn=np.cross(u[:,1]-u[:,0],u[:,2]-u[:,0]);ce=u.mean(1);mal=(cn*-ce).sum(1)<0;u[mal]=u[mal][:,[0,2,1]]
DET=[];AX,AZ,Y3=20.5,28.5,4.5
for Lf,g,c_ in((41,lambda f:(-AX+f,-AZ),3),(41,lambda f:(-AX+f,AZ),4),(57,lambda f:(-AX,-AZ+f),1),(57,lambda f:(AX,-AZ+f),2)): # arcos, ventanas, frontones y cornisas
    nb=round(Lf/5.8);an=Lf/nb;P_=lambda f,h:[g(f)[0],Y3+h,g(f)[1]]
    for v in range(nb):
        o=(v+.5)*an;F=[]
        for R_ in(1.6,2.05):F.append([(o-R_,0)]+[(o-R_*np.cos(q),4.2+R_*np.sin(q)) for q in np.linspace(0,np.pi,13)]+[(o+R_,0)])
        F+=[[(o-1.6,4.2),(o+1.6,4.2)],[(o-.85,0),(o-.85,4.2)],[(o+.85,0),(o+.85,4.2)],[(o,0),(o,5.8)]]
        for a_ in(.85,1.15):F.append([(o-a_,8),(o-a_,12),(o+a_,12),(o+a_,8),(o-a_,8)])
        F+=[[(o,8),(o,12)],[(o-.85,9.4),(o+.85,9.4)],[(o-.85,10.6),(o+.85,10.6)],[(o-1.35,12),(o,12.8),(o+1.35,12)]]
        for a_,b_ in((.62,.0),(.95,.25)):F.append([(o-a_,13.6-b_),(o-a_,15.05+b_),(o+a_,15.05+b_),(o+a_,13.6-b_),(o-a_,13.6-b_)])
        F.append([(o,13.6),(o,15.05)]);x_=(v+1)*an
        if v<nb-1:F+=[[(x_-.42,0),(x_-.42,6.4)],[(x_+.42,0),(x_+.42,6.4)]]
        for l_ in F:DET+=[(P_(*a),P_(*b),c_) for a,b in zip(l_,l_[1:])]
    for h in(6.6,7.3,12.9,13.2,16,16.5):DET.append((P_(0,h),P_(Lf,h),c_))
guarda('louvre',p,s,cu+np.where((k==1)|(k==3)|(k==7),8,0),gr,u,160000,[0,0,0],PL["louvre"],DET)
# ---- Vals: la ladera, el techo de pasto y, adentro, los banos con su luz
a=np.load('vals_puntos.npy').reshape(-1,9).astype(float);kf=a[:,5];k=np.floor(kf+.001);gw=kf-k;n=a[:,6:9];p=a[:,:3];x,y,z=p.T;el=(x/47)**2+((z-2)/45)**2<1
m=el&~np.isin(k,[2,4,9,11]);s=a[:,3].copy();li=np.maximum(0,n@L)
s=np.where(np.isin(k,[0,1,3]),s*mix(np.where(k==3,1.5,1.35),.42,np.minimum(1,gw*1.1)),s);s=np.where(k==7,s*mix(1.5,.6,np.minimum(1,li*1.3+.15)),s);s=np.where(k==10,s*.7,s);p,s=p[m],s[m]
t,w=malla('vals_malla.npy');ce=t.mean(1);t=t[(w!=7)&(area(t)>.012)&((ce[:,0]/47.5)**2+((ce[:,2]-2)/45.5)**2<1)]
VX=lambda i:(i-180)*.0954-29.86;VZ=lambda j:(j-105)*.0954-17.55;DET=[]
for a_,b_,c_,d_,n_ in((515,454.6,581,454.6,3),(638,454.6,703,454.6,3),(449,391,449,424,2),(367,244,404,244,2),(251,454,309,454,4),(366,454,435,454,4)): # vidrios hacia el valle
    for q in range(n_+1):x_,z_=VX(a_+(c_-a_)*q/n_),VZ(b_+(d_-b_)*q/n_);DET.append(([x_,0,z_],[x_,4.96,z_],0))
    for y_ in(.02,1.,4.94):DET.append(([VX(a_),y_,VZ(b_)],[VX(c_),y_,VZ(d_)],0))
for x_ in np.arange(-17.4,29,5.8):
    q=[(x_+1.7,-2.9),(x_+2.5,-2.9),(x_+2.5,-1),(x_+1.7,-1)];DET+=[([a[0],a[1],16.72],[b[0],b[1],16.72],0) for a,b in zip(q,q[1:]+q[:1]) if q[1][0]<29]
for y_ in np.arange(-3.6,0,.6):DET+=[([-29,y_,16.71],[29,y_,16.71],0)]
guarda('vals',p,s,np.where(np.isin(k[m],[0,1,3,7,10]),8,0),t,NO,215000,[0,-15.1,2],PL['vals'],DET)
# ---- Teshima: la gota, sus dos huecos, el agua, el pasto y el cafe
D=PL['teshima'];a=np.load('teshima_puntos.npy').reshape(-1,9).astype(float);kf=a[:,5];k=np.floor(kf+.001);gw=kf-k;n=a[:,6:9];p=a[:,:3];x,y,z=p.T
def el(E,x,z):c,s=np.cos(E[4]),np.sin(E[4]);X,Z=x-E[0],z-E[1];return np.hypot((X*c+Z*s)/E[2],(-X*s+Z*c)/E[3])
m=np.isin(k,[0,1,3,5,6,8,10])&(np.hypot(x+6,z+4)<58);s=a[:,3].copy();q=p+L*(3.75/L[1]);sol=1-ss(.93,1.04,np.minimum(el(D['E1'],q[:,0],q[:,2]),el(D['E2'],q[:,0],q[:,2])))
s=np.where(k==0,s*mix(1.22,.36,ss(0,1,np.maximum(0,n@L)*1.15)),s);s=np.where(k==1,s*mix(1.28,.42,gw),s);s=np.where(k==3,s*mix(mix(1.1,.55,gw),.16,sol),s);s=np.where(k==10,s*.8,s)
t,w=malla('teshima_malla.npy');t=t[np.isin(w,[0,1,5])];ent=t.copy();DET=[]
hu=lambda t:np.minimum(el(D['E1'],t[...,0],t[...,2]),el(D['E2'],t[...,0],t[...,2]))
for _ in range(3): # el borde de los huecos se parte en triangulos mas chicos
    h=hu(t);b=(h.min(1)<1.02)&(h.max(1)>.98);A,B,C=t[b][:,0],t[b][:,1],t[b][:,2];AB,BC,CA=(A+B)/2,(B+C)/2,(C+A)/2;t=np.concatenate([t[~b]]+[np.stack(v,1) for v in((A,AB,CA),(AB,B,BC),(CA,BC,C),(AB,BC,CA))])
rim=t[(np.abs(hu(t)-1)<.03)].reshape(-1,3);t=t[(hu(t.mean(1)[:,None])[:,0]>1)]
for E_ in(D['E1'],D['E2']): # el borde de cada hueco, arriba y abajo del concreto
    q=np.linspace(0,2*np.pi,73);X_=E_[0]+E_[2]*np.cos(q)*np.cos(E_[4])-E_[3]*np.sin(q)*np.sin(E_[4]);Z_=E_[1]+E_[2]*np.cos(q)*np.sin(E_[4])+E_[3]*np.sin(q)*np.cos(E_[4]);al=[]
    for a_,b_ in zip(X_,Z_):
        v_=rim[np.hypot(rim[:,0]-a_,rim[:,2]-b_)<.9][:,1];v_=v_[v_>1.5];al.append((v_.min(),v_.max()) if len(v_) else (np.nan,np.nan))
    al=np.array(al);al=np.array([np.nanmedian(al[max(0,i-3):i+4],0) for i in range(73)])
    for g_ in(0,1):DET+=[([X_[i],al[i,g_],Z_[i]],[X_[i+1],al[i+1,g_],Z_[i+1]],10) for i in range(72)]
guarda('teshima',p[m],s[m],np.where(np.isin(k[m],[0,1,3]),8,0),t,NO,170000,[0,0,0],D,DET,ent)
json.dump(META,open(OUT+'maquetas.json','w'),separators=(',',':'))
