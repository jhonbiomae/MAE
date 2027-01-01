// El material de los edificios reales, compartido: lo usan el salon blanco (REAL, aqui abajo) y las paginas de cada proyecto (pagina.js, con PAG: corte, planta y sol en vivo).
window.REAL_SH = (fina, pag) => {
  const VS = (pag ? "#define PAG\n" : "") + `attribute vec3 a;attribute vec2 b,c;attribute vec4 d;uniform mat4 M;uniform vec4 mo;uniform float k;varying vec3 w,l,n;varying vec2 t;varying vec3 ex;
#ifdef PAG
attribute vec2 e;varying vec2 ve;varying vec4 so;uniform mat4 Ms;
#endif
void main(){l=a*k;float co=cos(mo.w),si=sin(mo.w);w=vec3(l.x*co+l.z*si,l.y,-l.x*si+l.z*co)+mo.xyz;n=d.xyz;t=c;ex=vec3(b.x,b.y/255.,d.w);gl_Position=M*vec4(w,1.);
#ifdef PAG
ve=e;so=Ms*vec4(l+normalize(d.xyz)*.05,1.);
#endif
}`;
  const FS = (fina ? "#extension GL_OES_standard_derivatives:enable\n" : "") + (pag ? "#define PAG\n" : "") + `precision highp float;varying vec3 w,l,n,ex;varying vec2 t;
#ifdef PAG
varying vec2 ve;varying vec4 so;uniform vec4 cor,toq;uniform vec3 cT,lT,iT,sT,sL,wi,lms;uniform sampler2D tl,ti,ts;uniform float vivo,bas,niebla,px;
float som(){vec3 c=so.xyz*.5+.5;if(c.x<.002||c.y<.002||c.x>.998||c.y>.998||c.z>1.)return 1.;vec2 g=c.xy*px-.5,f=fract(g);g=floor(g);float s=0.;for(int j=-1;j<3;j++)for(int i=-1;i<3;i++){float z=dot(texture2D(ts,(g+vec2(i,j)+.5)/px),vec4(1.,1./255.,1./65025.,1./16581375.));float a=step(c.z-.0006,z),u=i==-1?1.-f.x:i==2?f.x:1.,v=j==-1?1.-f.y:j==2?f.y:1.;s+=a*u*v;}return s/9.;}
#endif
uniform sampler2D tx;uniform vec3 ojoL,tin;uniform vec4 borde,e1,e2;uniform float cu,mapa,lm,ee,re,al,mez,redon,tt;
float az(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float ru(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(az(i),az(i+vec3(1,0,0)),f.x),mix(az(i+vec3(0,1,0)),az(i+vec3(1,1,0)),f.x),f.y),mix(mix(az(i+vec3(0,0,1)),az(i+vec3(1,0,1)),f.x),mix(az(i+vec3(0,1,1)),az(i+vec3(1,1,1)),f.x),f.y),f.z);}
float F;float gr(vec3 p,float e){float a=1.-smoothstep(.3,.8,F*e);return a<=0.?0.:(ru(p*e)-.5)*2.*a;}
float ver(float e){return 1.-smoothstep(.25,.75,F*e);} // cuanto se alcanza a ver un dibujo de e lineas por metro
float lin(float x,float g,float e){float f=F*e,a=abs(fract(x-.5)-.5);return (1.-smoothstep(max(0.,g-f),g+f,a))*min(1.,1.6*g/max(f,1e-5));} // linea fina en cada entero
vec3 cie(vec3 r){return mix(vec3(.20,.20,.19),vec3(1.,1.02,1.05),smoothstep(-.15,.35,r.y));}
float hue(vec4 e,float g,vec2 p){vec2 q=p-e.xy;float c=cos(g),s=sin(g);return length(vec2(q.x*c+q.y*s,-q.x*s+q.y*c)/e.zw);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){float m=floor(ex.x+.5);if(cu>.5&&(abs(l.x)>19.6&&l.x*ojoL.x>0.&&abs(ojoL.x)>20.5||abs(l.z)>27.6&&l.z*ojoL.z>0.&&abs(ojoL.z)>28.5))discard;
#ifdef PAG
if((cor.y<1.?w.x:w.z)>cor.x||w.y>cor.z)discard;if(re<1.){float ca=floor((w.y-bas)*2.+.02);if(ca*.5+((w.y-bas)*2.-ca)*.12+az(floor(vec3(w.x,ca*.11,w.z)*9.))*.32>re*(al-bas+1.2)-.6)discard;}
#else

 if(re<1.){float ca=floor(w.y*2.+.02);if(ca*.5+(w.y*2.-ca)*.12+az(floor(vec3(w.x,ca*.11,w.z)*9.))*.32>re*(al+1.2)-.6)discard;}
#endif
 vec3 p=l,N=normalize(n),V=ojoL-l;float d=length(V);V/=d;bool h=abs(N.y)>.7;vec2 q=h?p.xz:vec2(dot(p.xz,normalize(vec2(-N.z,N.x))),p.y);
 F=${fina ? "max(max(length(dFdx(q)),length(dFdy(q))),1e-5)" : "d*.0016"};
 vec3 L;if(mapa>.5){vec3 c=texture2D(tx,t).rgb;L=pow(c,vec3(2.2))*lm;}else L=tin*(pow(ex.y,2.2)*4.);
#ifdef PAG
if(vivo>.5){vec3 K;if(mapa>.5)K=cT*pow(texture2D(tx,t).rgb,vec3(2.2))*lms.x+lT*pow(texture2D(tl,t).r,2.2)*lms.y+iT*dot(pow(texture2D(ti,t).rgb,vec3(2.2)),wi)*lms.z;else K=cT*(pow(ve.x,2.2)*2.)+lT*(pow(ve.y,2.2)*2.)+iT*.45*ve.x*(wi.x+wi.y+wi.z);float nl=dot(normalize(n),sL);if(m==13.&&mapa<.5)nl=.25+.6*abs(nl);if(nl>0.&&sT.x>.001)K+=sT*nl*som();L=K;}
#endif

 float lu=dot(L,vec3(.3,.55,.15)),nv=abs(dot(N,V)),fr=pow(1.-nv,5.),bri=0.,alfa=1.;vec3 c=vec3(.5),R=reflect(-V,N),em=vec3(0.);
 if(m==25.)c=vec3(.80,.795,.78)*(1.+.05*gr(p,.4)+.05*gr(p,2.3)+.05*gr(p,17.)+.05*gr(p,70.));
 else if(m==2.){c=vec3(.66,.655,.64)*(1.+.06*gr(p,.5)+.05*gr(p,3.)+.07*gr(p,60.));bri=.015+.26*fr;}
 else if(m==1.){float a=ru(p*.33),b=ru(p*1.7+9.);c=mix(vec3(.050,.105,.022),vec3(.135,.19,.045),a*.65+b*.35);c*=1.+.45*gr(p,5.)+.5*gr(p*vec3(1.,.3,1.),23.)+.75*gr(p*vec3(1.,.2,1.),80.);c+=vec3(.10,.09,.02)*max(0.,gr(p+3.,11.)-.45);}
 else if(m==4.){float f=floor(q.y/.066),x=q.x/.262+.5*mod(f,2.),i=az(vec3(floor(x),f,3.)),s=ver(9.);c=mix(vec3(.36,.225,.155),vec3(.47,.315,.225),mix(.5,i,s));c=mix(c,vec3(.25,.12,.085),step(.88,i)*.6*s);c*=1.+.16*gr(p,.6)+.12*gr(p,3.1)+.16*gr(p,45.);float j=max(lin(q.y/.066,.085,15.2),lin(x,.022,3.8));c=mix(c,vec3(.50,.42,.34),j*.75);}
 else if(m==5.){float x=h?q.x:q.x;c=vec3(.42,.17,.105)*(1.+.2*gr(p,1.3)+.2*gr(p,30.));c*=1.-.45*lin(q.x/.075,.06,13.3);}
 else if(m==6.||m==7.){vec2 g=vec2(q.x/1.8,(q.y-13.2)/1.62);if(h)g=q/2.1;float i=az(vec3(floor(g),7.));c=mix(vec3(.115,.047,.030),vec3(.215,.085,.045),i*.6+.4*ru(p*.55));c*=1.+.3*gr(p,2.2)+.3*gr(p*vec3(1.,.35,1.),9.)+.25*gr(p,60.);c+=vec3(.12,.045,.01)*max(0.,gr(p+5.,4.)-.2);
  if(m==7.&&!h){vec2 z=q/.115,y=floor(z);float o=az(vec3(y,1.)),r=.16+.30*o;float de=smoothstep(.25,.75,ru(vec3(q*.55,2.))+.35*sin(q.x*3.4));float hu=(1.-smoothstep(r-.08,r+.08,length(fract(z)-.5)))*step(o,.35+.6*de);c*=1.-.86*mix(.28*de+.1,hu,ver(6.));}
  c*=1.-.72*max(lin(g.x,.006,.55),lin(g.y,.007,.62));bri=.03;}
 else if(m==8.){c=vec3(.055,.055,.057)*(1.+.25*gr(p,1.1)+.2*gr(p,20.));bri=.07+.3*fr;}
 else if(m==9.){c=vec3(.43,.42,.40)*(1.+.12*gr(p,.35)+.1*gr(p,1.9)+.12*gr(p,14.)+.14*gr(p,90.));if(h){float a=lin(q.x/4.3+q.y/7.9,.0035,.25),b=lin(q.x/4.3-q.y/7.9+.5,.0035,.25),e=lin(q.y/3.95,.0035,.25);c*=1.-.6*max(a,max(b,e));}bri=.03*(h?1.:0.)+.10*fr;}
 else if(m==10.){c=vec3(.40,.405,.41)*(1.+.10*gr(p*vec3(1.,6.,1.),7.)+.06*gr(p,.9));bri=.34+.4*fr;R=normalize(R+.12*vec3(gr(p,1.7),gr(p+4.,1.3),gr(p+8.,1.5)));}
 else if(m==12.){c=vec3(.018,.021,.026);bri=.13+.8*fr;R=normalize(R+.02*vec3(gr(p,.8),gr(p+4.,.7),0.));alfa=mez>.5?.18+.75*fr:1.;}
 else if(m==13.){float a=ru(p*.55),b=ru(p*2.1+5.);c=mix(vec3(.035,.085,.018),vec3(.13,.21,.045),(mapa>.5?ru(p*5.):ex.z)*.6+b*.4);c=mix(c,vec3(.15,.16,.05),smoothstep(.55,.8,a)*.6);if(mapa>.5){c*=1.+.6*gr(p,7.)+.75*gr(p,24.)+.5*gr(p,70.);c=mix(c,vec3(.16,.055,.05),smoothstep(.72,.86,ru(p*.8+20.))*.5);}}
 else if(m==14.)c=vec3(.60,.50,.385)*(1.+.08*gr(p,.4)+.06*gr(p,4.)+.06*gr(p,50.));
 else if(m==15.){if(h){c=vec3(.21,.235,.225)*(1.+.2*gr(p,2.)+.2*gr(p,30.));}else{float z=q.y/.141,P=floor(z),y=fract(z)*.141,k=y<.031?0.:y<.078?1.:2.,f=P*3.+k,o=az(vec3(f,1.,2.)),la=.7+1.5*o,x=q.x/la+o*7.,i=az(vec3(floor(x),f,5.)),s=ver(11.);
   c=mix(vec3(.115,.145,.140),vec3(.245,.275,.262),mix(.5,i,s));c*=1.+.22*gr(vec3(q.x*.7,q.y*7.,1.),1.)+.24*gr(vec3(q.x*5.,q.y*60.,2.),1.)+.22*gr(p,55.)+.2*gr(p,170.);float yy=min(y,min(abs(y-.031),min(abs(y-.078),.141-y)));float j=(1.-smoothstep(.0012,.0012+max(.0016,F),yy))*min(1.,.004/max(F,1e-5));c*=1.-.62*max(j,lin(x,.0016,1./la));c+=vec3(.05,.055,.053)*step(.93,i)*s;bri=.03+.12*fr;}}
 else if(m==16.)c=vec3(.33,.34,.335)*(1.+.12*gr(p,.6)+.1*gr(p,3.)+.1*gr(p,40.));
 else if(m==17.){float f=floor(q.y/.92),x=q.x/2.3+az(vec3(f,1.,1.)),i=az(vec3(floor(x),f,9.));c=mix(vec3(.185,.215,.208),vec3(.265,.295,.283),i)*(1.+.14*gr(p,1.)+.16*gr(p*vec3(1.,1.,4.),9.)+.15*gr(p,60.));c*=1.-.5*max(lin(q.y/.92,.004,1.09),lin(x,.002,.43));bri=.05+.4*fr;}
 else if(m==18.||m==27.){float s=ru(vec3(q.x*.12,p.y*1.3+ru(vec3(q.x*.2,1.,2.))*2.,4.));c=m==27.?vec3(.16,.105,.055):mix(vec3(.20,.165,.125),vec3(.36,.33,.28),s);c*=1.+.35*gr(p,.9)+.35*gr(p,4.)+.3*gr(p,22.);}
 else if(m==19.){float f=floor(q.y/.46),x=q.x/1.05+.5*mod(f,2.)+.2*az(vec3(f,3.,1.)),i=az(vec3(floor(x),f,2.));if(h){f=floor(q.y/1.1);x=q.x/1.4;i=.5;}c=mix(vec3(.55,.425,.275),vec3(.70,.565,.395),mix(.5,i,ver(1.5)));c*=1.+.10*gr(p,.7)+.10*gr(p,3.7)+.08*gr(p*vec3(1.,3.,1.),19.)+.09*gr(p,80.);c*=1.-.26*(h?lin(x,.003,.7):max(lin(q.y/.46,.008,2.2),lin(x,.0035,.95)));}
 else if(m==20.){vec2 g=vec2(q.x/1.25,q.y/.85);g.x+=.5*mod(floor(g.y),2.);float i=az(vec3(floor(g),6.));if(h){c=mix(vec3(.60,.515,.40),vec3(.72,.635,.51),i);c*=1.-.3*max(lin(g.x,.003,.8),lin(g.y,.004,1.2));}else c=vec3(.62,.51,.365);c*=1.+.09*gr(p,.8)+.09*gr(p*vec3(1.,1.,2.5),4.)+.08*gr(p,50.);bri=h?.035+.35*fr:0.;}
 else if(m==21.)c=vec3(.86,.835,.78)*(1.+.07*gr(p,2.)+.07*gr(p,11.)+.05*gr(p,70.));
 else if(m==22.){c=vec3(.52,.54,.55);bri=.06;}
 else if(m==23.){c=vec3(.16,.27,.262)*(1.+.2*gr(p,1.4)+.15*gr(p,20.));if(h)c*=1.-.35*max(lin(q.x/.9,.004,1.1),lin(q.y/.9,.004,1.1));}
 else if(m==26.)c=vec3(.16,.095,.055)*(1.+.25*gr(p*vec3(1.,.15,1.),30.));
 else if(m==11.){em=vec3(1.,.90,.70)*1.6;c=vec3(0.);}
 if(m==3.||m==24.){vec3 o=vec3(gr(p*vec3(1.)+vec3(tt*.18,0.,tt*.11),2.6)+.5*gr(p-vec3(tt*.13,0.,0.),6.3),0.,gr(p+vec3(7.,tt*.1,tt*.16),2.9)+.5*gr(p+vec3(3.,0.,tt*.2),5.7));N=normalize(N+o*(m==3.?.006:.05));nv=max(.02,dot(N,V));fr=pow(1.-nv,5.);R=reflect(-V,N);
  if(m==24.){c=vec3(.085,.245,.265);alfa=.42+.5*fr;bri=.08+.75*fr;float ca=pow(1.-abs(ru(vec3(p.xz*2.2+o.xz*.4,tt*.35))-.5)*2.,9.);c+=vec3(.10,.16,.15)*ca;}else{c=vec3(.40,.42,.42);bri=.16+.84*fr;}}
 vec3 E=cie(R)*lu*1.05;
 if(redon>0.&&(m==3.||m==2.)&&R.y>.01&&p.y<.2){vec2 g=p.xz+R.xz*(4.1/R.y);float s=min(hue(e1,borde.w,g),hue(e2,redon,g));float b=m==3.?.03:.20;E=mix(vec3(1.6/max(1.,ee*.6)),L*.6+.01,smoothstep(1.-b,1.+b,s));}

#ifdef PAG
 if(toq.w>0.){float dt=length(l-toq.xyz),an=exp(-pow((dt-toq.w*2.6)*2.4,2.))*exp(-dt*.3)*smoothstep(3.6,2.4,toq.w)+exp(-dt*dt*9.)*smoothstep(3.6,1.,toq.w);if(m!=24.)em+=vec3(.95,.02,.5)*an*.9;}
#endif
 if(m==28.){vec2 g=vec2(q.y/2.4,q.x/.14);g.x+=az(vec3(floor(g.y),1.,4.))*3.;c=mix(vec3(.30,.19,.115),vec3(.43,.29,.18),az(vec3(floor(g),2.))*.8*ver(4.)+.1)*(1.+.2*gr(vec3(q.x*6.,q.y*.5,1.),3.));c*=1.-.4*max(lin(g.y,.02,7.),lin(g.x,.002,.4));bri=.03+.25*fr;}
 else if(m==29.)c=vec3(.045,.042,.042);
 else if(m==30.){vec3 k=floor(p*vec3(.27,.19,.27));float a=az(k+3.),b=az(k+9.);c=mix(vec3(.03),vec3(.78,.76,.72),step(.5,a));c=mix(c,vec3(.45,.43,.40),step(.55,fract(dot(p,vec3(.9+b,1.6*a,.8))))*.8);}
 vec3 s=c*L*.8*ee*(1.-min(.9,bri)*.6)+E*bri*.8*ee+em;s=aces(s);s=pow(s,vec3(1./2.2));
 if(borde.z>0.&&(m==1.||m==2.||m==9.)&&h){vec2 g=abs(redon>0.?(p.xz-vec2(-6.,-4.))/58.:p.xz/borde.xy);float e=redon>0.?length(g):pow(pow(g.x,4.)+pow(g.y,4.),.25);float z=redon>0.?smoothstep(.80,.985,e+(ru(p*.5)-.5)*.13+(ru(p*3.)-.5)*.07):smoothstep(.80,.97,e);
#ifdef PAG
  float kb=redon>0.?.45:.75;
#else
  float kb=.45;
#endif
  s=mix(s,vec3(min(1.,pow(lu/borde.z,kb)))*(kb>.5?vec3(.99,.985,.98):vec3(1.)),z);}
 gl_FragColor=vec4(mix(s,vec3(1.),(1.-exp(-d*.0014))${pag ? "*niebla" : ""}),alfa);}`;
  return [VS, FS];
};
// Los edificios del salon blanco en version real. La luz viene ya calculada (Blender, trazado de rayos) en una imagen por grupo o en cada vertice;
// el material (ladrillo, piedra, hierro, pasto, agua...) se dibuja aqui mismo, asi se ve nitido de cerca y pesa poco. Se hace con herramientas/real/.
// real/real.json dice que hay en cada .malla. 16 bytes por vertice: posicion (3 int16), material, luz, sitio en la imagen (2 uint16), normal (3 int8) y azar.
window.REAL = (gl, prog, buf, bajar, v) => {
  const nada = () => {}; if (!gl.getExtension("OES_element_index_uint")) return { traer: nada, soltar: nada, pinta: nada, listo: () => false, ojo: () => 0 }; // sin esto se quedan en dibujo
  const fina = !!gl.getExtension("OES_standard_derivatives");
  const [VS, FS] = window.REAL_SH(fina);
  const P = prog(VS, FS, ["a", "b", "c", "d"]), S = prog(`attribute vec2 a;uniform mat4 M;uniform vec4 mo;uniform float R;varying vec2 t,q;void main(){q=a*R;t=vec2(a.x,-a.y)*.5+.5;vec2 l=a*R;float c=cos(mo.w),s=sin(mo.w);gl_Position=M*vec4(vec3(l.x*c+l.y*s,.022,-l.x*s+l.y*c)+mo.xyz,1.);}`, `precision highp float;varying vec2 t,q;uniform sampler2D tx;uniform float re;uniform vec3 hu;void main(){vec2 g=abs(q)/hu.xy;if((hu.z>8.?max(g.x,g.y):pow(pow(g.x,hu.z)+pow(g.y,hu.z),1./hu.z))<1.)discard;vec2 q=abs(t-.5)*2.;float e=smoothstep(.75,1.,max(q.x,q.y));gl_FragColor=vec4(mix(texture2D(tx,t).rgb,vec3(1.),max(e,1.-re)),1.);}`, ["a"]);
  const cua = buf(new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1])), foto = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); ok(t); }; i.onerror = no; i.src = u; });
  // ee: apertura del ojo afuera y adentro; tin: color de la luz en lo que la guarda por vertice
  const AJ = { teshima: { ee: [1, 4.9], tin: [1, .98, .94] }, caixaforum: { ee: [1.05, 4], tin: [1, 1, 1], hu: [37, 32, 4] }, vals: { ee: [1, 4.8], tin: [1, .97, .9], hu: [46.6, 44.6, 2] }, louvre: { ee: [1.25, 1.25], tin: [1, .94, .84], cull: 1, hu: [20.5, 28.5, 9] } };
  let J = null; const R = {}, E1 = [[-16.478, 0, 6.182, 5.726], .3496], E2 = [[22.864, 0, 5.133, 3.492], -1.2748];
  const traer = o => { const k = o.k; if (R[k]) return; R[k] = { listo: 0, ojo: 0 }; (async () => { J = J || await bajar("real/real.json?v=" + v); const j = J[k], r = R[k]; if (!j) return; const d = await bajar("real/" + k + ".malla?v=" + v, 1), T = await Promise.all(j.g.map(g => g.lm ? foto("real/" + k + "_" + g.g + ".jpg?v=" + v) : null)), pi = j.piso ? await foto("real/" + k + "_piso.jpg?v=" + v) : null; Object.assign(r, { j, T, pi, b: buf(new Uint8Array(d, 0, j.v * 16)), i: buf(new Uint8Array(d, j.v * 16, j.i * 4), gl.ELEMENT_ARRAY_BUFFER), listo: 1 }); })().catch(e => { console.warn("real", k, e); setTimeout(() => { delete R[k]; }, 8000); }); };
  const soltar = o => { const r = R[o.k]; if (!r || !r.listo) return; r.T.concat(r.pi).forEach(t => t && gl.deleteTexture(t)); gl.deleteBuffer(r.b); gl.deleteBuffer(r.i); delete R[o.k]; };
  const pinta = (o, usa, O, OL, den, alto, reloj, agua) => { const r = R[o.k]; if (!r || !r.listo || !(o.re > 0)) return; const j = r.j, A = AJ[o.k]; if (agua && !j.g.some(g => g.mez)) return; if (!agua) r.ojo += ((den ? 1 : 0) - r.ojo) * .06; let u = usa(P); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(u.tx, 0); gl.uniform4f(u.mo, o.x, 0, o.z + o.v0, o.h); gl.uniform1f(u.k, j.k); gl.uniform3f(u.ojoL, ...OL); gl.uniform3f(u.tin, ...A.tin); gl.uniform1f(u.re, o.re); gl.uniform1f(u.al, alto); gl.uniform1f(u.ee, A.ee[0] + (A.ee[1] - A.ee[0]) * r.ojo); gl.uniform1f(u.tt, reloj);
    const te = o.k === "teshima"; gl.uniform1f(u.redon, te ? 9.42478 + E2[1] : 0); gl.uniform4f(u.e1, ...E1[0]); gl.uniform4f(u.e2, ...E2[0]); gl.uniform4f(u.borde, 37, 32, te || o.k === "caixaforum" ? 1.32 : 0, E1[1]);
    for (let i = 1; i < 4; i++) gl.enableVertexAttribArray(i); gl.bindBuffer(gl.ARRAY_BUFFER, r.b); gl.vertexAttribPointer(0, 3, gl.SHORT, false, 16, 0); gl.vertexAttribPointer(1, 2, gl.UNSIGNED_BYTE, false, 16, 6); gl.vertexAttribPointer(2, 2, gl.UNSIGNED_SHORT, true, 16, 8); gl.vertexAttribPointer(3, 4, gl.BYTE, true, 16, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, r.i);
    j.g.forEach((g, n) => { if (!g.mez === !!agua) return; if (g.mez) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); } const cu = A.cull && (g.g === "muros" || g.g === "vidrio"); gl.uniform1f(u.cu, cu ? 1 : 0); if (cu) gl.enable(gl.CULL_FACE); gl.uniform1f(u.mez, g.mez || 0); gl.uniform1f(u.mapa, g.lm ? 1 : 0); gl.uniform1f(u.lm, g.lm || 0); if (g.lm) gl.bindTexture(gl.TEXTURE_2D, r.T[n]); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_INT, g.i * 4); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); });
    for (let i = 1; i < 4; i++) gl.disableVertexAttribArray(i); gl.disable(gl.POLYGON_OFFSET_FILL);
    if (r.pi && !agua) { u = usa(S); gl.uniform1i(u.tx, 0); gl.uniform4f(u.mo, o.x, 0, o.z + o.v0, o.h); gl.uniform1f(u.R, j.piso); gl.uniform3f(u.hu, ...A.hu); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2); const e = Math.max(0, Math.min(1, o.re * 1.6 - .5)); gl.uniform1f(u.re, e * e * (3 - 2 * e)); gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.SRC_COLOR); gl.depthMask(false); gl.bindTexture(gl.TEXTURE_2D, r.pi); gl.bindBuffer(gl.ARRAY_BUFFER, cua); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.disable(gl.POLYGON_OFFSET_FILL); gl.disable(gl.BLEND); gl.depthMask(true); } };
  return { traer, soltar, pinta, listo: o => !!(R[o.k] && R[o.k].listo), ojo: o => R[o.k] ? R[o.k].ojo : 0 };
};
