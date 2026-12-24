// La capilla Bruder Klaus en puntos: se gira, se corta y se entra. Modelo esquematico de MAE Studio (metros).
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
bool door(vec3 p){return p.x>1.&&abs(p.z-zd)<.55*(1.-p.y/3.4);}`;

const prog = (vs, fs) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };

const start = async () => {
  if (!gl) throw 0;
  const G = await (await fetch("capilla.json")).json(), oc = G.oc, zd = G.door[1], XF = G.door[0];
  // planta como textura: rojo = vacio, verde = pentagono
  const T = document.createElement("canvas"); T.width = 1100; T.height = 875; const c = T.getContext("2d", { willReadFrequently: true }), k = 125;
  const poly = (L, col) => { c.fillStyle = col; c.beginPath(); L.forEach(([x, z], i) => c[i ? "lineTo" : "moveTo"]((x - BOX[0]) * k, (z - BOX[1]) * k)); c.closePath(); c.fill(); };
  c.fillStyle = "#000"; c.fillRect(0, 0, 1100, 875); poly(G.pent, "#0f0"); poly(G.cav, "#ff0");
  const px = c.getImageData(0, 0, 1100, 875).data, inCav = (x, y, z) => { const s = S(y / HT), u = Math.round((oc[0] + (x - oc[0]) / s - BOX[0]) * k), v = Math.round((oc[1] + (z - oc[1]) / s - BOX[1]) * k); return u >= 0 && v >= 0 && u < 1100 && v < 875 && px[(v * 1100 + u) * 4] > 127; };
  const inDoor = (x, y, z) => x > 1 && Math.abs(z - zd) < .55 * (1 - y / 3.4);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, T); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);

  // superficies blancas que tapan lo que queda detras. w: 0 muro, 1 vacio, 2 tunel, 3 cubierta, 4 suelo, 5 cielo
  const V = [], q = (a, b, c2, d, w) => { for (const p of [a, b, c2, a, c2, d]) V.push(...p, w); };
  G.pent.forEach(([x, z], i) => { const [x2, z2] = G.pent[(i + 1) % 5]; q([x, 0, z], [x2, 0, z2], [x2, HT, z2], [x, HT, z], 0); });
  for (let i = 1; i < 4; i++) for (const p of [G.pent[0], G.pent[i], G.pent[i + 1]]) V.push(p[0], HT, p[1], 3);
  const R = (i, y) => { const s = S(y / HT), p = G.cav[i % G.cav.length]; return [oc[0] + (p[0] - oc[0]) * s, y, oc[1] + (p[1] - oc[1]) * s]; };
  for (let j = 0; j < 24; j++) for (let i = 0; i < G.cav.length; i += 2) { const y = HT * Math.pow(j / 24, 1.2), y2 = HT * Math.pow((j + 1) / 24, 1.2); q(R(i, y), R(i + 2, y), R(i + 2, y2), R(i, y2), 1); }
  for (const s of [-1, 1]) q([1, 0, zd + .55 * s], [XF, 0, zd + .55 * s], [XF, 3.4, zd], [1, 3.4, zd], 2);
  q([-60, 0, -60], [60, 0, -60], [60, 0, 60], [-60, 0, 60], 4); q([-3.2, HT + .3, -1], [.2, HT + .3, -1], [.2, HT + .3, 2.4], [-3.2, HT + .3, 2.4], 5);
  const nM = V.length / 4, bM = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bM); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
  const bC = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bC); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-4.3, 0, 0, 9, 4, 0, 0, 9, 4, HT, 0, 9, -4.3, 0, 0, 9, 4, HT, 0, 9, -4.3, HT, 0, 9]), gl.STATIC_DRAW);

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
    const s = S(y / HT), paso = Math.max(1, Math.round(1.6 / s)); for (let i = Math.floor(rnd() * paso); i < N; i += paso) { const p = R(i, y); if (inDoor(...p)) continue; const g = .5 + .5 * cen[i] / mx; pt(p[0], y + rnd() * .05, p[2], .062 * (.25 + 1.0 * g * g + .25 * rnd()) * (.55 + .45 * s), 1); }
    y += .05 + .055 * (1 - y / HT);
  }
  for (let j = 0; j < 350; j++) { const y = .5 + Math.pow(rnd(), 1.3) * 10.5, p = R(Math.floor(rnd() * N), y); if (!inDoor(...p)) pt(...p, .075, 2); }
  for (const s of [-1, 1]) for (let x = 1; x < XF; x += .07) for (let v = 0; v < 1; v += .024) { const y = 3.4 * v, z = zd + .55 * s * (1 - v); if (!inCav(x, y, z)) pt(x + rnd() * .03, y, z, .042 + rnd() * .02, 1); }
  for (let i = 0; i < 5200; i++) { const r = 2.5 + 15 * Math.pow(rnd(), .7), a = rnd() * 6.283, x = Math.cos(a) * r, z = Math.sin(a) * r, u = Math.round((x - BOX[0]) * k), v = Math.round((z - BOX[1]) * k); if (u >= 0 && v >= 0 && u < 1100 && v < 875 && px[(v * 1100 + u) * 4 + 1] > 127) continue; pt(x, .01, z, .055 * (1.1 - r / 18), 3); }
  pt(oc[0], HT, oc[1], 9, 4); // la luz del oculo
  const nP = P.length / 6, bP = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bP); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(P), gl.STATIC_DRAW);

  const A = prog(`attribute vec4 a;uniform mat4 M;uniform float cut;varying vec3 p;varying float w;void main(){p=a.xyz;w=a.w;if(w>8.)p.z=cut;gl_Position=M*vec4(p,1.);}`,
    COMUN + `uniform float inv;varying vec3 p;varying float w;void main(){vec3 papel=vec3(1.-inv);if(w>8.){if(p.y>grow||pl(p.xz).g<.5||cav(p)||door(p))discard;gl_FragColor=vec4(vec3(inv),1.);return;}
    if(w>4.5){if(inv<.01)discard;gl_FragColor=vec4(vec3(1.),1.);return;}if(w>3.5){gl_FragColor=vec4(papel,1.);return;}
    if(p.z>cut||p.y>grow)discard;if(w<.5&&door(p)&&p.x>3.)discard;if(w>.5&&w<1.5&&door(p))discard;if(w>1.5&&w<2.5&&cav(p))discard;if(w>2.5&&cav(p))discard;gl_FragColor=vec4(papel,1.);}`);
  const B = prog(`attribute vec4 a;attribute vec2 b;uniform mat4 M;uniform vec3 v,mo;uniform vec2 fo;uniform float pz;uniform float cut,t,inv,hot,boom;varying float o;varying float g;
    void main(){vec3 p=a.xyz;float r=b.x,k=b.y;float d=k>2.5?r*.5:p.y/12.*2.2+r*.5;float e=clamp((t-d)/.9,0.,1.);e=1.-pow(1.-e,3.);
    p+=(1.-e)*vec3(sin(r*91.)*4.,5.+r*7.,cos(r*57.)*4.);o=smoothstep(0.,.25,e);if(a.z>cut&&k<2.5)o=0.;if(k>1.5&&k<2.5)o*=inv;if(k>3.5)o=inv*step(3.,t);
    vec4 q=M*vec4(p,1.);vec2 s=q.xy/q.w*v.xy*.5;vec2 dd=s-mo.xy;float l=length(dd)+.01;float f=max(0.,1.-l/mo.z)*hot;s+=dd/l*f*f*mo.z*(.35+r*.5);q.xy=s/v.xy*2.*q.w;
    q.z=q.w*(fo.y-pz/(q.w*.998-.03));gl_Position=q;float lum=k>.5&&k<1.5?mix(1.,.34+.30*p.y/12.,inv):1.;if(k>1.5&&k<2.5)lum=1.+.5*sin(t*1.7+r*80.);
    gl_PointSize=min(k>3.5?260.:13.,a.w*lum*fo.x/q.w)*v.z+.9;g=k;}`,
    `precision highp float;uniform float inv;varying float o;varying float g;void main(){float r=length(gl_PointCoord-.5)*2.;float a=o*(1.-smoothstep(.7,1.,r));if(g>3.5)a=o*(.75*pow(max(0.,1.-r),2.6));if(a<.01)discard;gl_FragColor=vec4(vec3(inv),a);}`);

  // camino para entrar: por la puerta, por el pasillo y hasta debajo del oculo
  const eje = x => { let a = 0, n = 0; for (let z = -2.9; z < 3.8; z += .03) if (inCav(x, .3, z) && !(x > .2 && z > .1)) { a += z; n++; } return n ? a / n : zd; }, via = [[13, zd], [6, zd], [XF, zd], [2.6, zd]]; for (let x = 2; x > -1.3; x -= .4) via.push([x, x > 1.6 ? zd : eje(x)]); via.push([-1.35, .55]);
  const largo = [0]; for (let i = 1; i < via.length; i++) largo.push(largo[i - 1] + Math.hypot(via[i][0] - via[i - 1][0], via[i][1] - via[i - 1][1]));
  const enVia = f => { const L = f * largo[largo.length - 1]; let i = 1; while (i < via.length - 1 && largo[i] < L) i++; const g = (L - largo[i - 1]) / (largo[i] - largo[i - 1] || 1); return [via[i - 1][0] + (via[i][0] - via[i - 1][0]) * g, via[i - 1][1] + (via[i][1] - via[i - 1][1]) * g]; };

  let W = 1, H = 1, dpr = 1, modo = "out", t = calm ? 99 : 0, cut = ZMAX, cutTo = ZMAX, yaw = .95, yawTo = null, pit = .16, vy = .0025, en = 0, enTo = 0, ly = 0, lp = 0, mxp = -9e3, myp = -9e3, hot = 0, vis = false, run = false, last = 0;
  const size = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); };
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let q2 = 0; q2 < 4; q2++) o[i * 4 + j] += a[q2 * 4 + j] * b[i * 4 + q2]; return o; };
  const ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const camara = () => { // mirar: posicion, giro e inclinacion
    const m = W < 700, fov = m ? 30 : 26, alto = m ? Math.max(15.8, 11 * H / W) : 17, dist = alto / 2 / Math.tan(fov * Math.PI / 360) + 3;
    let P0 = [Math.sin(yaw) * Math.cos(pit) * dist, (m ? 4.9 : 4.1) + Math.sin(pit) * dist, Math.cos(yaw) * Math.cos(pit) * dist], Y0 = yaw, I0 = -pit, F = fov;
    if (en > 0) { const a = ss(en / .3), b = ss((en - .22) / .55), up = ss((en - .72) / .28), [x, z] = enVia(b), q1 = enVia(Math.min(1, b + .1)); let Yv = b < .9 ? Math.atan2(x - q1[0], z - q1[1]) : Math.PI / 2; const pm = [x, 1.6, z]; const D = ((Math.PI / 2 - Y0 + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      P0 = P0.map((v, i) => v + (pm[i] - v) * a); Y0 = Y0 + D * a + (b > 0 ? (Yv - Math.PI / 2) * a * (1 - up) : 0) + ly * up; I0 = I0 * (1 - a) + (1.16 + lp) * up; F = F + ((m ? 78 : 64) - F) * ss((en - .3) / .5); }
    const cy = Math.cos(Y0), sy = Math.sin(Y0), cp = Math.cos(I0), sp = Math.sin(I0), r = [cy, 0, -sy], f = [-sy * cp, sp, -cy * cp], u = [sy * sp, cp, cy * sp], tr = v => -(v[0] * P0[0] + v[1] * P0[1] + v[2] * P0[2]);
    const fy = 1 / Math.tan(F * Math.PI / 360), n = en > .12 ? .08 : 4, fa = 120, V4 = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, tr(r), tr(u), -tr(f), 1], Pj = [fy * H / W, 0, 0, 0, 0, fy, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0];
    return { M: mul(Pj, V4), foc: fy * H / 2, a: -Pj[10], b: -Pj[14] };
  };
  const draw = () => {
    const { M, foc, a: za, b: zb } = camara(), inv = ss((en - .56) / .05), grow = Math.max(-1, Math.min(12.4, (t - .75) / 2.2 * 12)), un = o => { const u = o.u; gl.useProgram(o.p); gl.uniformMatrix4fv(u.M, false, M); for (const [n, v] of [["cut", cut >= ZMAX - .01 ? 99 : cut], ["grow", grow], ["zd", zd], ["inv", inv], ["t", t], ["hot", hot]]) if (u[n]) gl.uniform1f(u[n], v); if (u.oc) gl.uniform2f(u.oc, ...oc); };
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(1 - inv, 1 - inv, 1 - inv, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    un(A); gl.enableVertexAttribArray(0); gl.bindBuffer(gl.ARRAY_BUFFER, bM); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, nM);
    if (cut < ZMAX - .01) { gl.bindBuffer(gl.ARRAY_BUFFER, bC); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 6); }
    un(B); gl.uniform3f(B.u.v, W, H, dpr); gl.uniform3f(B.u.mo, mxp, myp, 70); gl.uniform2f(B.u.fo, foc, za); gl.uniform1f(B.u.pz, zb); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    const lb = gl.getAttribLocation(B.p, "b"); gl.bindBuffer(gl.ARRAY_BUFFER, bP); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(lb); gl.vertexAttribPointer(lb, 2, gl.FLOAT, false, 24, 16); gl.drawArrays(gl.POINTS, 0, nP); gl.disableVertexAttribArray(lb); gl.depthMask(true);
  };
  const paso = dt => {
    t += dt; if (!drag) { if (yawTo !== null) { let D = ((yawTo - yaw + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; yaw += D * Math.min(1, dt * 3.4); if (Math.abs(D) < .004) yawTo = null; } else if (modo === "out") { yaw += vy; vy += ((calm ? 0 : .0025) - vy) * .03; } else if (modo === "cut") { yaw += vy; vy *= .92; } }
    cut += (cutTo - cut) * Math.min(1, dt * 3.2); if (Math.abs(cutTo - cut) < .004) cut = cutTo; en += Math.max(-dt / 1.6, Math.min(dt / 5.2, enTo - en)); hot += ((mxp > -8e3 && en === 0 ? 1 : 0) - hot) * .15;
    if (!tocaBarra) bar.value = Math.round((ZMAX - cut) / (ZMAX + 1.2) * 100); sec.classList.toggle("dark", en > .58);
  };
  const loop = now => { if (!vis || document.hidden) { run = false; return; } const dt = Math.min(.05, (now - last) / 1e3); last = now; if (cv.width !== Math.round(cv.clientWidth * dpr)) size(); paso(dt); draw(); requestAnimationFrame(loop); };
  const wake = () => { if (!run) { run = true; last = performance.now(); requestAnimationFrame(loop); } };

  const ir = m => { modo = m; for (const b of btn) b.setAttribute("aria-pressed", b.dataset.m === m); sec.dataset.modo = m; t = Math.max(t, 1); enTo = m === "in" ? 1 : 0; ly = lp = 0; cutTo = m === "cut" ? ZOC : ZMAX; yawTo = m === "cut" ? .42 : m === "in" ? Math.PI / 2 : null; if (calm) { en = enTo; cut = cutTo; if (yawTo !== null) yaw = yawTo; } wake(); };
  for (const b of btn) b.addEventListener("click", () => ir(b.dataset.m));
  let tocaBarra = false; bar.addEventListener("input", () => { tocaBarra = true; if (modo !== "cut") { ir("cut"); } cutTo = cut = ZMAX - bar.value / 100 * (ZMAX + 1.2); }); bar.addEventListener("change", () => { tocaBarra = false; });
  let drag = null; const at = e => { const r = cv.getBoundingClientRect(); mxp = e.clientX - r.left - W / 2; myp = H / 2 - (e.clientY - r.top); };
  cv.addEventListener("pointerdown", e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); yawTo = null; vy = 0; sec.classList.add("ya"); });
  cv.addEventListener("pointermove", e => { if (e.pointerType === "mouse" && !drag) at(e); else if (e.pointerType === "mouse") mxp = -9e3; if (!drag) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY]; if (en > .5) { ly += dx * .004; lp = Math.max(-1.2, Math.min(.38, lp + dy * .004)); } else { yaw -= dx * .008; vy = -dx * .008; if (e.pointerType === "mouse") pit = Math.max(.02, Math.min(1.1, pit + dy * .005)); } });
  const fin = () => { drag = null; }; for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, fin); cv.addEventListener("pointerleave", () => { mxp = -9e3; });
  cv.addEventListener("webglcontextlost", () => { sec.hidden = true; });
  sec.hidden = false; size(); addEventListener("resize", size);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) wake(); }, { threshold: .15 }).observe(cv);
};
start().catch(e => { sec.hidden = true; if (e) console.error(e); });
}
