// La capilla Bruder Klaus en puntos: se gira, se corta, se quema y se entra. Modelo esquematico de MAE Studio (metros).
// La forma sale de capilla.json: pentagono, vacio de los troncos, oculo y puerta.
{
const sec = document.getElementById("capilla"), cv = sec.querySelector("canvas"), bar = document.getElementById("cap-cut"), btn = [...sec.querySelectorAll("[data-m]")], tip = sec.querySelector(".cap-tip");
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, HT = 12, ZMAX = 3.75, ZOC = .73;
const gl = cv.getContext("webgl", { alpha: false, antialias: true, premultipliedAlpha: false });
const S = t => 1 - .89 * Math.pow(Math.min(1, Math.max(0, t)), .85); // cuanto se cierra el vacio al subir
const BOX = [-4.4, -3, 8.8, 7]; // x, z, ancho, fondo de la textura de la planta

const COMUN = `precision highp float;uniform sampler2D m;uniform vec2 oc;uniform float cut,grow,zd;
vec4 pl(vec2 p){return texture2D(m,(p-vec2(${BOX[0].toFixed(2)},${BOX[1].toFixed(2)}))/vec2(${BOX[2].toFixed(2)},${BOX[3].toFixed(2)}));}
float S(float y){return 1.-.89*pow(clamp(y/12.,0.,1.),.85);}
bool cav(vec3 p){return pl(oc+(p.xz-oc)/S(p.y)).r>.5;}
bool door(vec3 p){return p.x>1.3&&abs(p.z-zd)<.55*(1.-p.y/3.4)&&pl(vec2(min(p.x,3.7),p.z-.2)).g>.5;}`;

const prog = (vs, fs) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };

const start = async () => {
  if (!gl) throw 0;
  const G = await (await fetch("capilla.json")).json(), oc = G.oc, zd = G.door[1], XF = G.door[0];
  // planta como textura: rojo = vacio, verde = pentagono
  const T = document.createElement("canvas"); T.width = 1100; T.height = 875; const c = T.getContext("2d", { willReadFrequently: true }), k = 125;
  const poly = (L, col) => { c.fillStyle = col; c.beginPath(); L.forEach(([x, z], i) => c[i ? "lineTo" : "moveTo"]((x - BOX[0]) * k, (z - BOX[1]) * k)); c.closePath(); c.fill(); };
  c.fillStyle = "#000"; c.fillRect(0, 0, 1100, 875); poly(G.pent, "#0f0"); poly(G.cav, "#ff0");
  const px = c.getImageData(0, 0, 1100, 875).data, inCav = (x, y, z) => { const s = S(y / HT), u = Math.round((oc[0] + (x - oc[0]) / s - BOX[0]) * k), v = Math.round((oc[1] + (z - oc[1]) / s - BOX[1]) * k); return u >= 0 && v >= 0 && u < 1100 && v < 875 && px[(v * 1100 + u) * 4] > 127; };
  const dentro = (x, z) => { const u = Math.round((x - BOX[0]) * k), v = Math.round((z - BOX[1]) * k); return u >= 0 && v >= 0 && u < 1100 && v < 875 && px[(v * 1100 + u) * 4 + 1] > 127; };
  const inDoor = (x, y, z) => x > 1.3 && Math.abs(z - zd) < .55 * (1 - y / 3.4) && dentro(Math.min(x, 3.7), z - .2); // el pasillo deja 20 cm de muro
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, T); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);

  // superficies blancas que tapan lo que queda detras. w: 0 muro, 1 vacio, 2 tunel, 3 cubierta, 4 suelo, 5 cielo
  const V = [], q = (a, b, c2, d, w) => { for (const p of [a, b, c2, a, c2, d]) V.push(...p, w); };
  G.pent.forEach(([x, z], i) => { const [x2, z2] = G.pent[(i + 1) % 5]; q([x, 0, z], [x2, 0, z2], [x2, HT, z2], [x, HT, z], 0); });
  for (let i = 1; i < 4; i++) for (const p of [G.pent[0], G.pent[i], G.pent[i + 1]]) V.push(p[0], HT, p[1], 3);
  const R = (i, y) => { const s = S(y / HT), p = G.cav[i % G.cav.length]; return [oc[0] + (p[0] - oc[0]) * s, y, oc[1] + (p[1] - oc[1]) * s]; };
  for (let j = 0; j < 24; j++) for (let i = 0; i < G.cav.length; i += 2) { const y = HT * Math.pow(j / 24, 1.2), y2 = HT * Math.pow((j + 1) / 24, 1.2); q(R(i, y), R(i + 2, y), R(i + 2, y2), R(i, y2), 1); }
  for (const s of [-1, 1]) q([1, 0, zd + .55 * s], [XF, 0, zd + .55 * s], [XF, 3.4, zd], [1, 3.4, zd], 2);
  const [e1, e2] = [G.pent[1], G.pent[2]], borde = x => e1[1] + (e2[1] - e1[1]) * (x - e1[0]) / (e2[0] - e1[0]) + .2; q([1.3, 0, borde(1.3)], [3.7, 0, borde(3.7)], [3.7, 3.4, borde(3.7)], [1.3, 3.4, borde(1.3)], 6); // muro norte del pasillo
  q([-60, 0, -60], [60, 0, -60], [60, 0, 60], [-60, 0, 60], 4); q([-3.2, HT + .3, -1], [.2, HT + .3, -1], [.2, HT + .3, 2.4], [-3.2, HT + .3, 2.4], 5);
  const nM = V.length / 4, bM = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bM); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
  const bC = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bC); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-4.3, 0, 0, 9, 4, 0, 0, 9, 4, HT, 0, 9, -4.3, 0, 0, 9, 4, HT, 0, 9, -4.3, HT, 0, 9, -4.3, 0, -3, 10, 4.1, 0, -3, 10, 4.1, 0, 3.8, 10, -4.3, 0, -3, 10, 4.1, 0, 3.8, 10, -4.3, 0, 3.8, 10]), gl.STATIC_DRAW);

  // puntos: x y z tamano | azar, tipo (0 muro, 1 vacio, 2 vidrio, 3 suelo)
  const P = [], rnd = Math.random, pt = (x, y, z, s, t) => P.push(x, y, z, s, rnd(), t), h = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const d = .088, LUZ = [-.35, .94];
  G.pent.forEach(([x, z], i) => { // hormigon: 24 capas, una por dia
    const [x2, z2] = G.pent[(i + 1) % 5], L = Math.hypot(x2 - x, z2 - z), n = Math.round(L / d); let nx = (z2 - z) / L, nz = -(x2 - x) / L; if (nx * x + nz * z < 0) { nx = -nx; nz = -nz; } const sh = .62 - .34 * (nx * LUZ[0] + nz * LUZ[1]);
    for (let a = 0; a < 24; a++) for (let b = 0; b < 6; b++) for (let e = 0; e < n; e++) { const f = (e + .5 * (b % 2) + .25 + (rnd() - .5) * .3) / n, y = (a + (b + .5) / 6) * .5, X = x + (x2 - x) * f, Z = z + (z2 - z) * f; if (inDoor(X, y, Z)) continue; const mancha = .75 + .5 * h(a * 7 + i) * h(Math.floor(f * L * 1.3) + a * 31); pt(X, y, Z, d * (b === 0 ? sh * 1.15 + .16 : sh * mancha * (.8 + rnd() * .4)), 0); }
  });
  const N = G.cav.length, sm = G.cav.map((_, i) => { let a = 0, b = 0; for (let j = -9; j <= 9; j++) { const p = G.cav[(i + j + N) % N]; a += p[0]; b += p[1]; } return [a / 19, b / 19]; });
  const cen = G.cav.map((p, i) => { const a = G.cav[(i + 4) % N], b = G.cav[(i - 4 + N) % N], tx = a[0] - b[0], tz = a[1] - b[1], l = Math.hypot(tx, tz) || 1; return ((p[0] - sm[i][0]) * -tz + (p[1] - sm[i][1]) * tx) / l; }), mx = Math.max(...cen.map(Math.abs));
  for (let y = .03; y < HT; ) { // la huella de los troncos
    const s = S(y / HT), paso = y < 2.6 ? 1 : Math.max(1, Math.round(1.6 / s)); for (let i = Math.floor(rnd() * paso); i < N; i += paso) { const p = R(i, y); if (inDoor(...p)) continue; const g = .5 + .5 * cen[i] / mx; pt(p[0], y + rnd() * .05, p[2], .062 * (y < 2.6 ? .7 : 1) * (.25 + 1.0 * g * g + .25 * rnd()) * (.55 + .45 * s), 1); }
    y += y < 2.6 ? .05 : .05 + .055 * (1 - y / HT);
  }
  for (let x = -4.2; x < 4; x += .13) for (let z = -2.7; z < 3.7; z += .13) { const X = x + rnd() * .06, Z = z + rnd() * .06, u = Math.round((X - BOX[0]) * k), v = Math.round((Z - BOX[1]) * k); if (u >= 0 && v >= 0 && u < 1100 && v < 875 && px[(v * 1100 + u) * 4 + 1] > 127 && !inCav(X, HT, Z)) pt(X, HT + .01, Z, .035, 0); } // cubierta
  for (let j = 0; j < 350; j++) { const y = .5 + Math.pow(rnd(), 1.3) * 10.5, p = R(Math.floor(rnd() * N), y); if (!inDoor(...p)) pt(...p, .075, 2); }
  for (let x = -4; x < 4; x += .085) for (let z = -2.6; z < 3.6; z += .085) { const X = x + rnd() * .05, Z = z + rnd() * .05; if (inCav(X, .02, Z) || (X < XF && inDoor(X, .02, Z))) pt(X, .012, Z, .02 + rnd() * .012, 2.4); } // suelo, solo adentro
  for (const s of [-1, 1]) for (let x = 1.3; x < XF; x += .07) for (let v = 0; v < 1; v += .024) { const y = 3.4 * v, z0 = zd + .55 * s * (1 - v), z = s < 0 ? Math.max(z0, borde(Math.min(x, 3.7))) : z0; if (!inCav(x, y, z) && Math.abs(z - zd) <= .55 * (1 - v) + .001) pt(x + rnd() * .03, y, z, .042 + rnd() * .02, 1); }
  for (let i = 0; i < 5200; i++) { const r = 2.5 + 15 * Math.pow(rnd(), .7), a = rnd() * 6.283, x = Math.cos(a) * r, z = Math.sin(a) * r, u = Math.round((x - BOX[0]) * k), v = Math.round((z - BOX[1]) * k); if (u >= 0 && v >= 0 && u < 1100 && v < 875 && px[(v * 1100 + u) * 4 + 1] > 127) continue; pt(x, .01, z, .055 * (1.1 - r / 18), 3); }
  pt(oc[0], HT, oc[1], 9, 4); // la luz del oculo
  // los 112 troncos (5 por dentro, 5.5 por fuera), las llamas (6) y el humo (7): solo se ven en el modo fuego
  const pr = (x, y, z, s, t, a) => P.push(x, y, z, s, a, t);
  for (let j = 0; j < 112; j++) { const i = Math.round(j * N / 112) % N, c0 = G.cav[i], nx = sm[(i + 3) % N][0] - sm[(i - 3 + N) % N][0], nz = sm[(i + 3) % N][1] - sm[(i - 3 + N) % N][1], l = Math.hypot(nx, nz) || 1; let ox = -nz / l, oz = nx / l; if (inCav(c0[0] + ox * .12, 0, c0[1] + oz * .12)) { ox = -ox; oz = -oz; } // hacia afuera
    const tono = [1, .3, .62, .2, .8, .42][j % 6] * (.8 + .4 * rnd()), sube = .1 + rnd() * .9; for (let y = .03 + (j % 2) * .04; y < HT + sube; y += .085) { const e = S(y / HT), rad = .02 + .055 * e, X = oc[0] + (c0[0] - oc[0]) * e, Z = oc[1] + (c0[1] - oc[1]) * e; for (let k2 = -2; k2 <= 2; k2++) { const an = k2 * .62, ca = Math.cos(an) * rad, sa = Math.sin(an) * rad, a = (j + rnd()) / 112, bor = Math.abs(k2) > 1; for (const [g, tp] of [[1, 5.5], [-.55, 5]]) { const px2 = X + (ox * ca) * g + nx / l * sa, pz2 = Z + (oz * ca) * g + nz / l * sa; if (rnd() < (bor ? 1 : .55)) pr(px2, y, pz2, (bor ? .05 : .04) * tono, tp, a); } } } }
  for (let i = 0; i < 2600; i++) { const p = G.cav[Math.floor(rnd() * N)], m2 = .35 + .6 * Math.sqrt(rnd()); pr(oc[0] + (p[0] - oc[0]) * m2, 0, oc[1] + (p[1] - oc[1]) * m2, .1 + rnd() * .12, 6, rnd()); }
  for (let i = 0; i < 900; i++) { const a = rnd() * 6.283, q2 = Math.sqrt(rnd()) * .3; pr(oc[0] + Math.cos(a) * q2, HT, oc[1] + Math.sin(a) * q2, .07 + rnd() * .09, 7, rnd()); }
  const nP = P.length / 6, bP = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bP); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(P), gl.STATIC_DRAW);

  const A = prog(`attribute vec4 a;uniform mat4 M;uniform float cut,alto;varying vec3 p;varying float w;void main(){p=a.xyz;w=a.w;if(w>9.5)p.y=alto;else if(w>8.)p.z=cut;gl_Position=M*vec4(p,1.);}`,
    COMUN + `uniform float inv,tol;varying vec3 p;varying float w;uniform float corte;void main(){if(w<8.&&p.y<corte)discard;vec3 papel=vec3(1.-inv);if(w>8.){if(p.y>grow+.02||pl(p.xz).g<.5||cav(p)||door(p))discard;gl_FragColor=vec4(vec3(inv),1.);return;}
    if(w>5.5){if(abs(p.z-zd)>.55*(1.-p.y/3.4)||cav(p)||p.y>grow||p.z>cut)discard;gl_FragColor=vec4(papel,1.);return;}if(w>4.5){if(inv<.01)discard;gl_FragColor=vec4(vec3(1.),1.);return;}if(w>3.5){gl_FragColor=vec4(papel,1.);return;}
    if(p.z>cut||(p.y>grow&&!(tol>.5&&w>.5&&w<1.5)))discard;if(w<.5&&door(p)&&p.x>3.)discard;if(w>.5&&w<1.5&&door(p))discard;if(w>1.5&&w<2.5&&(cav(p)||p.x<1.3||pl(vec2(min(p.x,3.7),p.z-.2)).g<.5))discard;if(w>2.5&&cav(p))discard;gl_FragColor=vec4(papel,1.);}`);
  const B = prog(`attribute vec4 a;attribute vec2 b;uniform mat4 M;uniform vec3 v,mo;uniform vec2 fo;uniform float pz;uniform float cut,alto,t,inv,hot,fu,capas;uniform vec2 oc;varying float o;varying float g;varying vec3 col;
    float SS(float y){return 1.-.89*pow(clamp(y/12.,0.,1.),.85);}
    uniform float reb;void main(){vec3 p=a.xyz;float r=b.x,k=b.y,sz=a.w,ener=smoothstep(.58,.66,fu)*(1.-smoothstep(.86,.95,fu)),az=fract(r*997.3+a.y*3.1);col=vec3(inv);bool nm=fu>1.5;float d=k>2.5?r*.5:p.y/12.*2.2+r*.5;float e=clamp((t-d)/.9,0.,1.);e=1.-pow(1.-e,3.);
    p+=(1.-e)*vec3(sin(r*91.)*4.,5.+r*7.,cos(r*57.)*4.);o=smoothstep(0.,.25,e);if((a.z>cut||a.y>alto+.01)&&(k<2.5||k>4.5))o=0.;if(k>1.5&&k<2.5)o*=inv;if(k>3.5&&k<4.5)o=inv*step(3.,t);
    if(!nm&&k<.5&&a.y>capas)o=0.;
    float lim=.62+.27*(.62*a.y/12.+.38*az); // cuando se consume cada trozo de tronco
    if(!nm&&k>.5&&k<1.5){o*=smoothstep(lim,lim+.02,fu);sz*=1.6;float br=ener*(.5+.5*sin(t*3.+r*60.))*(1.-smoothstep(lim,lim+.14,fu));col=mix(col,vec3(1.,.36,0.),br);}
    if(k>4.5&&k<5.8){p=a.xyz;float cae=clamp((fu-r*.13)/.05,0.,1.);cae=1.-pow(1.-cae,3.);p.y+=(1.-cae)*5.;o=nm?0.:smoothstep(0.,.3,cae)*(1.-smoothstep(lim,lim+.02,fu));if(k>5.2&&a.y<capas)o=0.;if(a.z>cut)o=0.;
      float br=smoothstep(lim-.16,lim-.02,fu);col=mix(vec3(0.),mix(vec3(1.,.27,0.),vec3(1.,.6,.1),.5+.5*sin(t*4.+az*40.)),br);sz*=1.+.8*br;}
    if(k>5.8&&k<6.5){float h=2.+6.5*fract(r*31.7),f=fract(r*7.3+t*(.35+.3*r));p.y=.05+f*h;p.xz=oc+(a.xz-oc)*SS(p.y)*(1.-.3*f);p.x+=sin(t*3.+r*50.+p.y*1.4)*.07;p.z+=cos(t*2.6+r*80.+p.y)*.05;o=nm?0.:ener*step(fract(r*13.1),ener)*smoothstep(0.,.06,f)*(1.-f*f);sz*=(1.15-f);col=mix(vec3(1.,.66,.12),vec3(1.,.25,0.),min(1.,f*1.7));if(p.z>cut)o=0.;}
    if(k>6.5){float f=fract(r*5.7+t*.09*(.7+.6*r));p.y=12.1+f*7.;p.x+=f*f*3.2+sin(t*.7+r*40.+f*5.)*.5*f;p.z+=cos(t*.6+r*70.+f*4.)*.55*f;o=nm?0.:.5*ener*(1.-f)*smoothstep(0.,.05,f);sz*=.6+2.*f;}
    if(reb>0.&&!(false)&&(reb>=1.||a.y<0.0+reb*13.20-1.6))o=0.;vec4 q=M*vec4(p,1.);vec2 s=q.xy/q.w*v.xy*.5;vec2 dd=s-mo.xy;float l=length(dd)+.01;float f=max(0.,1.-l/mo.z)*hot;s+=dd/l*f*f*mo.z*(.35+r*.5);q.xy=s/v.xy*2.*q.w;
    q.z=q.w*(fo.y-pz/(q.w*.998-.03));gl_Position=q;float lum=k>.5&&k<1.5?mix(1.,.46+.20*p.y/12.,inv):1.;if(k>1.5&&k<2.2)lum=1.+.5*sin(t*1.7+r*80.);
    gl_PointSize=min(k>3.5&&k<4.5?260.:13.,sz*lum*fo.x/q.w)*v.z+.9;g=k;}`,
    `precision highp float;uniform float inv;varying float o;varying float g;varying vec3 col;void main(){float r=length(gl_PointCoord-.5)*2.;float a=o*(1.-smoothstep(.7,1.,r));if(g>3.5&&g<4.5)a=o*(.75*pow(max(0.,1.-r),2.6));if(a<.01)discard;gl_FragColor=vec4(col,a);}`);

  // camino para entrar: por la puerta, por el pasillo y hasta debajo del oculo
  const eje = x => { let a = 0, n = 0; for (let z = -2.9; z < 3.8; z += .03) if (inCav(x, .3, z) && !(x > .2 && z > .1)) { a += z; n++; } return n ? a / n : zd; }, via = [[13, zd], [6, zd], [XF, zd], [2.6, zd]]; for (let x = 2; x > -1.3; x -= .4) via.push([x, x > 1.6 ? zd : eje(x)]); via.push([-1.35, .55]);
  const largo = [0]; for (let i = 1; i < via.length; i++) largo.push(largo[i - 1] + Math.hypot(via[i][0] - via[i - 1][0], via[i][1] - via[i - 1][1]));
  const enVia = f => { const L = f * largo[largo.length - 1]; let i = 1; while (i < via.length - 1 && largo[i] < L) i++; const g = (L - largo[i - 1]) / (largo[i] - largo[i - 1] || 1); return [via[i - 1][0] + (via[i][0] - via[i - 1][0]) * g, via[i - 1][1] + (via[i][1] - via[i - 1][1]) * g]; };

  let W = 1, H = 1, dpr = 1, modo = "out", t = calm ? 99 : 0, cut = ZMAX, cutTo = ZMAX, alto = 12.5, altoTo = 12.5, pie = null, sale = 0, desde = null, invV = 0, andar = 0, gira = 0, lado = 0, pl = 0, yaw = .95, yawTo = null, pit = .16, pitTo = null, vy = .0025, en = 0, enTo = 0, ly = 0, lp = 0, mxp = -9e3, myp = -9e3, hot = 0, zoom = 1, zoomTo = 1, vis = false, run = false, last = 0, re = 0, dn = 0, fu = 2, fuSolo = false, fa2 = 0;
  const size = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); };
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let q2 = 0; q2 < 4; q2++) o[i * 4 + j] += a[q2 * 4 + j] * b[i * 4 + q2]; return o; };
  const ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const camara = () => { // mirar: posicion, giro e inclinacion
    const m = W < 700, fov = m ? 30 : 26, alto = (m ? Math.max(15.8, 11 * H / W) : 17) * (1 + .24 * fa2), dist = (alto / 2 / Math.tan(fov * Math.PI / 360) + 3) / zoom;
    let mira = (m ? 4.9 : 4.1) * (1 - pl) + .3 * pl + .7 * fa2, baja = 2.3 * pl, P0 = [Math.sin(yaw) * (Math.cos(pit) * dist + baja), mira + Math.sin(pit) * dist, Math.cos(yaw) * (Math.cos(pit) * dist + baja)], Y0 = yaw, I0 = -pit, F = fov;
    const pp = pie || (sale > 0 ? desde : null);
    if (pp) { const e = pie ? 1 : ss(sale), D = ((pp.y - Y0 + Math.PI) % 6.28319 + 6.28319) % 6.28319 - Math.PI; P0 = P0.map((v, i) => v + ([pp.x, pp.h, pp.z][i] - v) * e); Y0 += D * e; I0 += (pp.i - I0) * e; F += ((m ? 78 : 64) - F) * e; }
    else if (en > 0) { const a = ss(en / .3), b = ss((en - .22) / .55), up = ss((en - .72) / .28), [x, z] = enVia(b), q1 = enVia(Math.min(1, b + .1)); let Yv = b < .9 ? Math.atan2(x - q1[0], z - q1[1]) : Math.PI / 2; const pm = [x, 1.6, z]; const D = ((Math.PI / 2 - Y0 + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      P0 = P0.map((v, i) => v + (pm[i] - v) * a); Y0 = Y0 + D * a + (b > 0 ? (Yv - Math.PI / 2) * a * (1 - up) : 0) + ly * up; I0 = I0 * (1 - a) + (1.16 + lp) * up; F = F + ((m ? 78 : 64) - F) * ss((en - .3) / .5); }
    const cy = Math.cos(Y0), sy = Math.sin(Y0), cp = Math.cos(I0), sp = Math.sin(I0), r = [cy, 0, -sy], f = [-sy * cp, sp, -cy * cp], u = [sy * sp, cp, cy * sp], tr = v => -(v[0] * P0[0] + v[1] * P0[1] + v[2] * P0[2]);
    const fy = 1 / Math.tan(F * Math.PI / 360), n = en > .12 || pp ? .06 : 4, fa = 120, V4 = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, tr(r), tr(u), -tr(f), 1], Pj = [fy * H / W, 0, 0, 0, 0, fy, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0];
    return { M: mul(Pj, V4), foc: fy * H / 2, a: -Pj[10], b: -Pj[14], P0 };
  };
  const libre = (x, z) => { if (Math.hypot(x, z) > 16) return false; const q3 = x < 1.2 ? .3 : .17; for (let a = 0; a < 8; a++) { const X = x + q3 * Math.cos(a * .7854), Z = z + q3 * Math.sin(a * .7854); if (dentro(X, Z) && !inCav(X, 1.2, Z) && !inDoor(X, .7, Z)) return false; } return true; };
  // distancia de cada punto a la puerta por donde se puede andar: sirve para guiar el paso junto a las paredes
  const CE = .08, NX = 110, NZ = 90, lejos = new Float32Array(NX * NZ).fill(1e9), celda = (x, z) => Math.round((x + 4.4) / CE) + NX * Math.round((z + 3) / CE);
  { const cola = [celda(XF, zd)]; lejos[cola[0]] = 0; for (let h2 = 0; h2 < cola.length; h2++) { const c2 = cola[h2], i = c2 % NX, j = (c2 - i) / NX; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + a, J = j + b, n = I + NX * J; if (I < 0 || J < 0 || I >= NX || J >= NZ || lejos[n] < 1e9 || !libre(I * CE - 4.4, J * CE - 3)) continue; lejos[n] = lejos[c2] + 1; cola.push(n); } } }
  const cuanto = (x, z) => { const v = lejos[celda(x, z)]; return v === undefined ? 1e9 : v; };
  const caminar = dt => { // flechas o botones: avanzar y girar; sin atravesar el hormigon
    pie.vy = (pie.vy || 0) + ((andar - (pie.vy || 0)) * Math.min(1, dt * 7)); pie.y -= gira * dt * 1.5; if (andar || lado) { pie.i += (.06 - pie.i) * Math.min(1, dt * 2.2); sec.classList.add("anda"); }
    const v = (dentro(pie.x, pie.z) ? 1.5 : 2.6) * dt, dx = (-Math.sin(pie.y) * pie.vy + Math.cos(pie.y) * lado) * v, dz = (-Math.cos(pie.y) * pie.vy - Math.sin(pie.y) * lado) * v;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .03)), puede = (X, Z) => libre(X, Z) && (dentro(X, Z) === dentro(pie.x, pie.z) || X > 3.4);
    for (let i = 0; i < n; i++) { const a = dx / n, b = dz / n; if (puede(pie.x + a, pie.z + b)) { pie.x += a; pie.z += b; continue; }
      // junto a una pared: sigue el camino hacia la puerta o hacia el fondo, segun a donde mira
      const g = Math.atan2(b, a), l = Math.hypot(a, b), aden = dentro(pie.x, pie.z), rumbo = a > -.2 * l ? 1 : -1; let mejor = null, nota = 1e9; if (l < 1e-5) break;
      for (let h2 = -10; h2 <= 10; h2++) { const w = h2 * .21, C = Math.cos(g + w), S2 = Math.sin(g + w); if (!puede(pie.x + C * l, pie.z + S2 * l)) continue; let q4 = 1e9; for (const r2 of [.24, .16, .08]) { q4 = cuanto(pie.x + C * r2, pie.z + S2 * r2); if (q4 < 1e8) break; } const v2 = (aden && q4 < 1e8 ? rumbo * q4 : 0) + Math.abs(w) * (aden ? .8 : 1); if (v2 < nota && (!aden || q4 < 1e8)) { nota = v2; mejor = [pie.x + C * l, pie.z + S2 * l, w]; } }
      if (!mejor) break; pie.x = mejor[0]; pie.z = mejor[1]; if (pie.vy > 0 && !lado) pie.y -= Math.sign(mejor[2]) * Math.min(Math.abs(mejor[2]), 2.2 * dt / n); }
    const paso2 = Math.abs(pie.vy) + Math.abs(lado); pie.f = (pie.f || 0) + dt * 7 * paso2; pie.h = 1.6 + (calm ? 0 : Math.sin(pie.f) * .02 * Math.min(1, paso2));
  };
  // ---------- el edificio real (live/salon/pagina.js): nace en puntos y se vuelve real capa por capa; si no carga, se queda en puntos ----------
  const R3 = window.MAE3D ? MAE3D(gl, "bruderklaus", 56) : null, negro = () => re > .5 && document.documentElement.classList.contains("noche");
  const aReal = dt => { if (!R3) return; const q = R3.listo() && modo !== "fire" && t > 2.7; re = calm || (q && document.documentElement.classList.contains("noche")) ? (q ? 1 : 0) : Math.max(0, Math.min(1, re + (q ? dt / 2.8 : -dt / .7))); sec.classList.toggle("real", re > .5); const d = invV; dn += (d - dn) * Math.min(1, dt * 2.6); if (Math.abs(d - dn) < .004) dn = d; };
  const draw = () => {
    const { M, foc, a: za, b: zb, P0 } = camara(), inv = negro() ? 1 : invV * (1 - re), cp2 = (fu - .2) / .27, capas = fu > 1.5 || cp2 >= 1 ? 99 : Math.max(-1, Math.ceil(cp2 * 24) * .5 + .01), grow = Math.max(-1, Math.min(12.4, alto, capas, (t - .75) / 2.2 * 12)), un = o => { const u = o.u; gl.useProgram(o.p); gl.uniformMatrix4fv(u.M, false, M); for (const [n, v] of [["cut", cut >= ZMAX - .01 ? 99 : cut], ["grow", grow], ["alto", alto], ["zd", zd], ["inv", inv], ["t", t], ["reb", re], ["corte", re > 0 ? 0 + re * 13.20 - 1.6 : -99], ["hot", hot], ["fu", fu], ["capas", capas], ["tol", fu > .14 && fu < .5 ? 1 : 0]]) if (u[n]) gl.uniform1f(u[n], v); if (u.oc) gl.uniform2f(u.oc, ...oc); };
    gl.viewport(0, 0, cv.width, cv.height); const fo = negro() && pie ? 1 : 1 - inv; gl.clearColor(fo, fo, fo, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    un(A); gl.enableVertexAttribArray(0); gl.bindBuffer(gl.ARRAY_BUFFER, bM); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); if (re < 1) gl.drawArrays(gl.TRIANGLES, 0, nM); const o3 = { M, ojo: P0, cut: cut >= ZMAX - .01 ? 99 : cut, eje: 2, alto: alto > 12.3 ? 99 : alto, re, tope: 12, base: 0, hora: .4, noche: 0, dentro: dn, seccion: Math.max(pl, Math.min(1, (ZMAX - cut) / 2)), t: calm ? 0 : t, toque: null, vista: [cv.width, cv.height], foc, alt2: H, negro: negro() }; if (R3 && re > 0) { R3.pinta(o3); gl.enableVertexAttribArray(0); un(A); }
    if (cut < ZMAX - .01) { gl.bindBuffer(gl.ARRAY_BUFFER, bC); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 6); }
    if (alto < 12.3) { gl.bindBuffer(gl.ARRAY_BUFFER, bC); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 6, 6); }
    un(B); gl.uniform3f(B.u.v, W, H, dpr); gl.uniform3f(B.u.mo, mxp, myp, 70); gl.uniform2f(B.u.fo, foc, za); gl.uniform1f(B.u.pz, zb); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    const lb = gl.getAttribLocation(B.p, "b"); gl.bindBuffer(gl.ARRAY_BUFFER, bP); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(lb); gl.vertexAttribPointer(lb, 2, gl.FLOAT, false, 24, 16); gl.drawArrays(gl.POINTS, 0, nP); gl.disableVertexAttribArray(lb); gl.depthMask(true);
  };
  const paso = dt => {
    t += dt; aReal(dt); if (!drag && pitTo !== null) { pit += (pitTo - pit) * Math.min(1, dt * 3); if (Math.abs(pitTo - pit) < .004) pitTo = null; } if (!drag) { if (yawTo !== null) { let D = ((yawTo - yaw + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; yaw += D * Math.min(1, dt * 3.4); if (Math.abs(D) < .004) yawTo = null; } else if (modo === "out") { yaw += vy; vy += ((calm ? 0 : .0025) - vy) * .03; } else if (modo !== "in") { yaw += vy; vy *= .92; } }
    zoom += (zoomTo - zoom) * Math.min(1, dt * 6);
    cut += (cutTo - cut) * Math.min(1, dt * 3.2); if (Math.abs(cutTo - cut) < .004) cut = cutTo; en += Math.max(-dt / 1.6, Math.min(dt / 5.2, enTo - en)); hot += ((mxp > -8e3 && en === 0 ? 1 : 0) - hot) * .15;
    fa2 += ((modo === "fire" ? 1 : 0) - fa2) * Math.min(1, dt * 3);
    if (modo === "fire") { if (fuSolo) { fu = Math.min(1, fu + dt / (fu < .58 ? 14 : 20)); if (fu >= 1) fuSolo = false; } const c3 = Math.max(0, Math.min(1, (fu - .48) / .1)); cutTo = ZMAX - (ZMAX - ZOC) * c3 * c3 * (3 - 2 * c3); if (calm) cut = cutTo; sec.dataset.fase = fu < .2 ? 1 : fu < .48 ? 2 : fu < .93 ? 3 : 4; }
    pl += ((modo === "plan" ? 1 : 0) - pl) * Math.min(1, dt * 3);
    alto += (altoTo - alto) * Math.min(1, dt * 3); if (Math.abs(altoTo - alto) < .004) alto = altoTo;
    if (en >= 1 && !pie && modo === "in") { const [x, z] = enVia(1); pie = { x, z, y: Math.PI / 2 + ly, i: 1.16 + lp, h: 1.6 }; } if (pie) caminar(dt); if (sale > 0) sale = Math.max(0, sale - dt / 1.5);
    const osc = pie ? dentro(pie.x, pie.z) : en > .56; invV += Math.sign((osc ? 1 : 0) - invV) * Math.min(Math.abs((osc ? 1 : 0) - invV), dt * 5); if (sale > 0 || (!pie && en === 0)) invV = 0;
    if (!tocaBarra) bar.value = Math.round(modo === "fire" ? fu * 100 : modo === "plan" ? (12 - alto) / 11.8 * 100 : (ZMAX - cut) / (ZMAX + 1.2) * 100); sec.classList.toggle("dark", invV > .5); sec.classList.toggle("pie", !!pie);
  };
  const loop = now => { if (!vis || document.hidden) { run = false; return; } const dt = Math.min(.05, (now - last) / 1e3); last = now; if (cv.width !== Math.round(cv.clientWidth * dpr)) size(); paso(dt); draw(); requestAnimationFrame(loop); };
  const wake = () => { if (!run) { run = true; last = performance.now(); requestAnimationFrame(loop); } };

  const ir = m => { modo = m; for (const b of btn) b.setAttribute("aria-pressed", b.dataset.m === m); sec.dataset.modo = m; t = Math.max(t, m === "fire" ? 4 : 1); fu = m === "fire" ? 0 : 2; fuSolo = m === "fire" && !calm; if (m === "fire" && calm) fu = .75; if (m !== "in") { if (pie || en > 0) { desde = pie || { x: enVia(ss((en - .22) / .55))[0], z: enVia(ss((en - .22) / .55))[1], y: Math.PI / 2, i: 0, h: 1.6 }; sale = calm ? 0 : 1; } pie = null; en = 0; } else sale = 0; andar = gira = lado = 0; enTo = m === "in" ? 1 : 0; ly = lp = 0; altoTo = m === "plan" ? 1.5 : 12.5; zoomTo = m === "plan" ? (W < 700 ? 1.05 : 1.5) : 1; cutTo = m === "cut" ? ZOC : ZMAX; yawTo = m === "cut" || m === "fire" ? .42 : m === "in" ? Math.PI / 2 : m === "plan" ? 0 : null; pitTo = m === "plan" ? 1.36 : .16; if (calm) { en = enTo; cut = cutTo; alto = altoTo; pit = pitTo; if (yawTo !== null) yaw = yawTo; } wake(); };
  for (const b of btn) b.addEventListener("click", () => ir(b.dataset.m));
  let tocaBarra = false; bar.addEventListener("input", () => { tocaBarra = true; if (modo === "fire") { fu = bar.value / 100; fuSolo = false; return; } if (modo === "plan") { altoTo = alto = 12 - bar.value / 100 * 11.8; return; } if (modo !== "cut") ir("cut"); cutTo = cut = ZMAX - bar.value / 100 * (ZMAX + 1.2); }); bar.addEventListener("change", () => { tocaBarra = false; });
  const acercar = f => { zoomTo = Math.max(.75, Math.min(2.4, zoomTo * f)); wake(); }; document.getElementById("cap-mas").onclick = () => acercar(1.3); document.getElementById("cap-menos").onclick = () => acercar(1 / 1.3);
  const dedos = new Map(); let pinza = 0;
  let drag = null; const at = e => { const r = cv.getBoundingClientRect(); mxp = e.clientX - r.left - W / 2; myp = H / 2 - (e.clientY - r.top); };
  cv.addEventListener("pointerdown", e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); pinza = 0; drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); yawTo = pitTo = null; vy = 0; sec.classList.add("ya"); });
  cv.addEventListener("pointermove", e => { if (dedos.has(e.pointerId)) dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 2) { const [a, b] = [...dedos.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinza) acercar(l / pinza); pinza = l; drag = [e.clientX, e.clientY]; return; } if (e.pointerType === "mouse" && !drag) at(e); else if (e.pointerType === "mouse") mxp = -9e3; if (!drag) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY]; if (pie) { pie.y += dx * .004; pie.i = Math.max(-1.2, Math.min(1.54, pie.i + dy * .004)); } else if (en > .5) { ly += dx * .004; lp = Math.max(-2.2, Math.min(.38, lp + dy * .004)); } else { yaw -= dx * .008; vy = -dx * .008; if (e.pointerType === "mouse") pit = Math.max(.02, Math.min(1.45, pit + dy * .005)); } });
  const fin = e => { dedos.delete(e.pointerId); pinza = 0; drag = null; }; for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, fin); cv.addEventListener("pointerleave", () => { mxp = -9e3; });
  cv.addEventListener("webglcontextlost", () => { sec.hidden = true; });
  // caminar: flechas o WASD, y los botones en pantalla
  const TE = { ArrowUp: ["a", 1], w: ["a", 1], ArrowDown: ["a", -1], s: ["a", -1], ArrowLeft: ["g", -1], ArrowRight: ["g", 1], a: ["l", -1], d: ["l", 1] }, pone = (q2, v) => { if (q2 === "a") andar = v; else if (q2 === "g") gira = v; else lado = v; };
  addEventListener("keydown", e => { const c2 = TE[e.key]; if (!c2 || !pie || !vis || e.metaKey || e.ctrlKey || e.altKey || e.target === bar) return; e.preventDefault(); pone(...c2); });
  addEventListener("keyup", e => { const c2 = TE[e.key]; if (c2) pone(c2[0], 0); }); addEventListener("blur", () => { andar = gira = lado = 0; });
  for (const b of sec.querySelectorAll("[data-p]")) { const [q2, v] = b.dataset.p.split(" "); b.addEventListener("pointerdown", e => { e.preventDefault(); b.setPointerCapture(e.pointerId); pone(q2, +v); }); for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(n, () => pone(q2, 0)); b.addEventListener("contextmenu", e => e.preventDefault()); b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pone(q2, +v); } }); b.addEventListener("keyup", () => pone(q2, 0)); }
  sec.hidden = false; size(); draw(); addEventListener("resize", () => { size(); draw(); });
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { if (R3) R3.traer(); wake(); } }, { threshold: .15 }).observe(cv);
};
start().catch(e => { sec.hidden = true; if (e) console.error(e); });
}
