// El cuerpo de Mae en 3D, compartido por la ciudad (ciudad.js) y el estadio (estadio/estadio.js): puntos, matrices para moverlo y sombreadores.
const CUERPO = (() => {
const FS = `precision mediump float;varying vec3 vc;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(vc*(1.-r*r*.85),1.);}`;
const VM = `attribute vec4 a,b;uniform mat4 M,B[12];uniform vec3 ojo,cA,cB;uniform float foc,esp,pass,kick,t,gra,ropa;varying vec3 vc; // ropa 0: chaqueta violeta; 1: leopardo, camiseta blanca, jean y tenis negros
vec3 az3(vec3 p){return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5453);}
vec3 leopardo(vec3 p){p*=vec3(15.,13.,15.);vec3 i=floor(p-.5);float d=9.;vec3 q=vec3(0.);for(int k=0;k<8;k++){float f=float(k);vec3 o=i+vec3(mod(f,2.),mod(floor(f/2.),2.),floor(f/4.)),h=az3(o),e=p-o-.25-.5*h;float l=length(e);if(l<d){d=l;q=vec3(e.xy,h.x);}}float a=sin(atan(q.y,q.x)*2.+q.z*9.);return d<.24?vec3(.36,.19,.09):d<.46&&a>-.72?vec3(.035,.025,.02):vec3(.60,.445,.30);}
void main(){mat4 m=B[int(b.w+.5)];vec3 p=(m*vec4(a.xyz,1.)).xyz,n=normalize((m*vec4(b.xyz,0.)).xyz);float G=floor(a.w*.5+.01),al=a.w-2.*G;if(gra>.5&&G!=1.)p+=n*kick*.35*(.5+.5*sin(p.y*1.3-t*9.));float R=fract(sin(dot(a.xyz,vec3(127.1,311.7,74.7)))*43758.5);
 if(esp<0.){p.y=-p.y;n.y=-n.y;}vec3 V=normalize(ojo-p);float nv=dot(n,V);gl_Position=M*vec4(p,1.);float d=gl_Position.w,u=gra>.5?.17*length(m[0].xyz):.0145;
 if(gra<.5){ // Mae de cerca: cuerpo solido, cada punto tapa lo que tiene detras
  if(nv<0.||(G==10.&&esp<0.)){gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=1.;vc=vec3(0.);return;}
  vec3 L=normalize(V+vec3(0.,.9,0.)+.7*vec3(-V.z,0.,V.x)),h=normalize(L+V);float k=max(0.,dot(n,L)),f=pow(1.-nv,2.5),q=pow(max(0.,dot(n,h)),26.);vec3 o=mix(cA,cB,.5+.5*n.x),c;
  if(G==1.)c=vec3(1.9,1.6,.75)*(1.+.6*kick);else if(G==2.)c=vec3(.95,.12,.5)*(.25+.8*k);else if(G==4.)c=vec3(1.1,1.02,.9)*(.2+.8*k);
  else if(G==3.)c=(al>.5?vec3(.8,.04,.45):vec3(.10,.2,1.))*(.25+.8*k)+.5*f*o;
  else if(ropa>.5&&(G==6.||G==9.&&b.w!=2.)){bool cam=b.w>.5&&b.w<1.5&&abs(a.x)<.045+.05*smoothstep(0.,.45,a.y)&&b.z>.25;c=cam?vec3(.92,.90,.95)*(.14+.8*k*k)+.4*f*o:leopardo(a.xyz+b.w*3.)*(.16+.95*k)*(.75+.5*R)+.35*f*o;}
  else if(ropa>.5&&G==7.&&b.w!=2.)c=vec3(.10,.17,.34)*(.2+1.*k)*(.8+.4*R)+.45*f*o;else if(ropa>.5&&G==8.)c=a.y<-.468||abs(a.y+.425)<.007&&abs(b.x)>.4?vec3(.95)*(.25+.75*k):vec3(.05)+.35*f*o;
  else if(G==6.)c=vec3(.50,.13,1.)*(.14+.86*k*k)+.7*f*o;else if(G==7.)c=vec3(.95,.93,1.)*(.12+.74*k*k)+.6*f*o;else if(G==8.)c=vec3(1.1)*(.2+.8*k);else if(G==9.)c=mix(cA,vec3(1.2),.3)*(.9+1.4*kick);
  else if(G==10.)c=mix(vec3(1.,.9,.75),cA,.25)*1.1*pow(max(0.,1.-length(a.xz)/1.9),1.4)*(1.+.8*kick);
  else c=vec3(.035,.02,.045)+.10*k*vec3(.8,.6,1.)+2.1*pow(1.-nv,1.7)*mix(o,vec3(1.),.35)+1.1*q*vec3(1.,.95,1.); // piel negra brillante: borde de luz y reflejo
  c*=(.9+.2*R)*(G==10.?1.:2.05)*(esp<0.?.35:1.);float x=(G==10.?.013:G==1.?.034:.024)*foc/d;gl_PointSize=clamp(x,1.6,34.);vc=c;return;}
 if(pass<.5){float z=u*2.6*foc/d;if(nv<0.||z<1.)gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=min(z,40.);gl_Position.z+=(gra>.5?.0006:.00012)*gl_Position.w;vc=vec3(0.);return;}
 float fre=pow(1.-min(1.,abs(nv)),2.2),key=clamp(dot(n,gra>.5?normalize(vec3(-.4,.7,.5)):normalize(V+vec3(0.,.55,0.)+.5*vec3(-V.z,0.,V.x))),0.,1.)*(gra>.5?1.:1.35),lf=.5+.5*n.x;vec3 s;
 if(G==1.)s=(gra>.5?.085:1.)*vec3(1.7,1.2,.5)*(1.+.8*kick);else if(G==2.)s=vec3(1.,.3,.65)*(.3+key);else if(G==4.)s=vec3(1.6,1.45,1.2)*(.25+key);
 else if(G==3.)s=(al>.5?vec3(.75,.05,.45):vec3(.10,.22,1.1))*(.2+key+.6*fre);
 else if(G==7.)s=vec3(.85,.8,1.)*(.12+.8*key)+fre*cB*.8;else if(G==8.)s=vec3(1.3,1.2,1.3)*(.25+key);else if(G==9.)s=mix(cA,vec3(1.2),.25)*(.7+1.6*kick);
 else s=vec3(.06,.02,.07)+key*vec3(.17,.07,.18)+fre*1.9*mix(cA,cB,lf)+(gra>.5?vec3(0.):.2*mix(cA,cB,lf)*(.6+key));
 float l=nv<0.?.0:.75+.5*R;if(esp<0.)l*=.35;l*=exp(-d*.0085);float px=u*(G==1.?1.9:1.)*foc/d;if(px<1.3){l*=max(.35,px/1.3);px=1.3;}gl_PointSize=min(px,30.);vc=s*l;}`;
const cuerpo = (cab) => {
  const Q = []; const cap = (A, B, ra, rb, g, h, den = 1, ap = 1) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]) || 1e-3, e = [0, 1, 2].map(i => (B[i] - A[i]) / L), w = Math.abs(e[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let u = [e[1] * w[2] - e[2] * w[1], e[2] * w[0] - e[0] * w[2], e[0] * w[1] - e[1] * w[0]]; const l = Math.hypot(...u); u = u.map(v => v / l); const v = [e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0]], T = L + ra + rb, n = Math.round(6.283 * (ra + rb) / 2 * T / .00011 * den);
    for (let i = 0; i < n; i++) { const s = T * (i + .5) / n, a = i * 2.39996; let t, r, m = 0; if (s < ra) { m = (s - ra) / ra; t = m * ra; r = ra * Math.sqrt(1 - m * m); } else if (s > ra + L) { m = (s - ra - L) / rb; t = L + m * rb; r = rb * Math.sqrt(Math.max(0, 1 - m * m)); } else { t = s - ra; r = ra + (rb - ra) * t / L; } const c = Math.cos(a), d = Math.sin(a), H = Math.sqrt(Math.max(0, 1 - m * m)); const p = [0, 1, 2].map(i => A[i] + e[i] * t + (u[i] * c + v[i] * d) * r), q = [0, 1, 2].map(i => e[i] * m + (u[i] * c + v[i] * d) * H); p[2] *= ap; let G = g; if (h === 1 && g === 12 && Math.abs(p[1] - .3) < .02) G = 18; if (h === 1 && g === 12 && Math.abs(p[1] - .2) < .012) G = 18; if ((h === 3 || h === 5) && Math.abs(p[1] + .2) < .013) G = 18; if ((h === 7 || h === 9) && p[1] > -.075 || h === 0) G = 12; Q.push(...p, G, ...q, h); } };
  cap([0, .02, 0], [0, .1, 0], .155, .175, 14, 0, 1, .8); cap([0, .03, 0], [0, .4, 0], .2, .215, 12, 1, 1, .74); cap([-.19, .43, 0], [.19, .43, 0], .125, .125, 12, 1, 1, .95); cap([0, .5, -.02], [0, .56, 0], .1, .085, 12, 1);
  for (const h of [3, 5]) { cap([0, 0, 0], [0, -.27, 0], .086, .074, 12, h); cap([0, 0, 0], [0, -.21, 0], .074, .07, 12, h + 1); cap([0, -.27, 0], [0, -.33, .01], .042, .04, 0, h + 1, 1.6); }
  for (const h of [7, 9]) { cap([0, 0, 0], [0, -.4, 0], .108, .092, 14, h); cap([0, 0, 0], [0, -.35, 0], .092, .105, 14, h + 1); cap([0, -.43, -.03], [0, -.44, .13], .062, .055, 16, h + 1, 1.5); }
  for (const p of cab) Q.push((p[0]) * .42, (p[1] + .34) * .42, p[2] * .42, p[6], p[3], p[4], p[5], 2);
  for (let i = 0; i < 1500; i++) { const l = 1.9 * Math.sqrt((i + .5) / 1500), a = i * 2.39996; Q.push(l * Math.cos(a), .02, l * Math.sin(a), 20, 0, 1, 0, 11); } // la luz que lo sigue por el suelo
  return new Float32Array(Q);
};
const audifonos = () => { const V = [], k = .42, y0 = .34, pun = (x, y, z, g, n) => { const l = Math.hypot(...n) || 1; V.push(x * k, (y + y0) * k, z * k, g, ...n.map(v => v / l), 2); }; // banda sobre la gorra y dos copas, en las medidas de la cabeza
  for (let i = 0; i < 900; i++) { const a = Math.PI * i / 899, c = Math.cos(a), s = Math.sin(a); for (const w of [-.05, -.02, .01, .04]) pun(.4 * c, -.05 + .55 * s, -.1 + w, 0, [c, s, w * 6]); }
  for (const s of [-1, 1]) { for (let i = 0; i < 1500; i++) { const r = .17 * Math.sqrt((i + .5) / 1500), a = i * 2.39996; pun(s * .47, -.08 + r * Math.cos(a), -.06 + r * Math.sin(a), r > .10 && r < .135 ? 18 : 0, [s, 0, 0]); } for (let i = 0; i < 1600; i++) { const a = i * 2.39996, w = i / 1600; pun(s * (.32 + .15 * w), -.08 + .172 * Math.cos(a), -.06 + .172 * Math.sin(a), 0, [0, Math.cos(a), Math.sin(a)]); } } return V; };
const I4 = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], mu4 = (a, b) => { const o = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[i * 4 + j] += a[k * 4 + j] * b[i * 4 + k]; return o; };
const tr4 = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; }, ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }, rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }, cad = (...m) => m.reduce(mu4);
return { FS, VM, cuerpo, audifonos, I4, mu4, tr4, rx, ry, rz, cad }; })();
