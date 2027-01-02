// Mae camina dentro de los cinco edificios, en la pagina de cada proyecto: cuerpo, paso, camara por detras y mandos, como en su mundo.
// La pagina decide por donde se puede andar (su `caminar`); aqui solo sale hacia donde, quien camina y desde donde se mira.
// Uso: const MP = MAEPIE({ gl, cv, sec, calm, tapa(x, y, z), lejos(pie), rumbo, toca(x, y), activo(), nivel });
// Mismo cuerpo y mismos pasos que en salon.js: si alla cambia la ropa o la forma de andar, cambiar tambien aqui.
window.MAEPIE = o => {
  const { gl, cv, sec, calm } = o, { cuerpo, audifonos, tr4, rx, ry, rz, cad, VM } = CUERPO, lim = (v, a, b) => Math.max(a, Math.min(b, v)), vuelta = a => ((a + Math.PI) % 6.28319 + 6.28319) % 6.28319 - Math.PI;
  const LEO = VM.slice(VM.indexOf("vec3 az3"), VM.indexOf("void main"));
  const VS = `attribute vec4 a,b;uniform mat4 M,B[12];uniform vec3 ojo;uniform float foc,nivel;varying vec3 vc;
${LEO}void main(){mat4 m=B[int(b.w+.5)];vec3 p=(m*vec4(a.xyz,1.)).xyz,n=normalize((m*vec4(b.xyz,0.)).xyz);float G=floor(a.w*.5+.01);vec3 V=normalize(ojo-p);float nv=dot(n,V);
 if(nv<0.||G==10.){gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=1.;vc=vec3(0.);return;}gl_Position=M*vec4(p,1.);vec3 L=normalize(vec3(-.35,1.,.45)),h=normalize(L+V);float k=max(0.,dot(n,L)),q=pow(max(0.,dot(n,h)),30.),f=pow(1.-nv,3.),R=fract(sin(dot(a.xyz,vec3(127.1,311.7,74.7)))*43758.5);float al=a.w-2.*G,z=.42+.62*k;
 if(G==1.)vc=vec3(1.,.86,.36);else if(G==2.)vc=vec3(.55,.08,.3)*z;else if(G==3.)vc=(al>.5?vec3(.72,.05,.42):vec3(.10,.2,.85))*z;else if(G==4.)vc=vec3(.92)*z;
 else if(G==6.||G==9.&&b.w!=2.){bool cam=b.w>.5&&b.w<1.5&&abs(a.x)<.045+.05*smoothstep(0.,.45,a.y)&&b.z>.25;vc=cam?vec3(.90,.89,.92)*(.6+.4*k):leopardo(a.xyz+b.w*3.)*vec3(1.22,1.16,1.08)*(.5+.75*k)*(.85+.3*R);}
 else if(G==7.&&b.w!=2.)vc=vec3(.12,.20,.40)*(.45+.75*k)*(.85+.3*R);else if(G==8.)vc=a.y<-.468||abs(a.y+.425)<.007&&abs(b.x)>.4?vec3(.88):vec3(.05+.08*k);
 else vc=vec3((.012+.05*k+.6*q+.2*f)*(.88+.24*R));if(p.y<nivel)vc=mix(vc,vec3(.16,.36,.35),.62);
 gl_PointSize=clamp((G==1.?.034:.024)*foc/gl_Position.w,1.6,60.);}`, FS = `precision mediump float;varying vec3 vc;uniform float pen;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(vc*(1.-pen*vec3(.42,.47,.54)),1.);}`;
  const VSom = `attribute vec4 a;uniform mat4 M;uniform vec4 s;varying vec2 q;void main(){q=a.xy;gl_Position=M*vec4(s.x+a.x*s.w,s.y,s.z+a.y*s.w,1.);}`, FSom = `precision mediump float;varying vec2 q;void main(){float r=length(q);gl_FragColor=vec4(0.,0.,0.,.5*pow(max(0.,1.-r),1.3));}`;
  const prog = (vs, fs) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const q = gl.createShader(k); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); } gl.bindAttribLocation(p, 0, "a"); gl.bindAttribLocation(p, 1, "b"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace("[0]", ""); u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  let PM = null, PS = null, bB = null, bS = null, nB = 0, pide = false;
  const traer = async () => { // el cuerpo se pide la primera vez que alguien entra
    if (pide) return; pide = true;
    try { const r = await fetch("../live/salon/cabeza.bin?v=58"); if (!r.ok) throw Error(r.status); const D = new DataView(await r.arrayBuffer()), cab = []; for (let i = 0; i < D.byteLength; i += 10) cab.push([0, 2, 4].map(k => D.getInt16(i + k, true) / 32767).concat([6, 7, 8].map(k => D.getInt8(i + k) / 127), D.getUint8(i + 9)));
      const B = new Float32Array([...cuerpo(cab), ...audifonos()]); PM = prog(VS, FS); PS = prog(VSom, FSom); bB = buf(B); bS = buf(new Float32Array([-1, -1, 0, 1, 1, -1, 0, 1, 1, 1, 0, 1, -1, -1, 0, 1, 1, 1, 0, 1, -1, 1, 0, 1])); nB = B.length / 8; } catch (e) { console.warn(e); pide = false; } };

  // ---------- el cuerpo ----------
  const yo = { x: 0, y: 0, z: 0, h: 0, v: 0, f: 0 };
  const huesos = t => {
    const w = Math.min(1, yo.v / 2.6), r = lim((yo.v - 3) / 2.4, 0, 1), f = yo.f * (1.45 - .35 * r), S = Math.sin(f), C = Math.cos(f), q = (.42 + .38 * r) * w, idle = 1 - w, bo = Math.abs(C) * .05 * w + (calm ? 0 : idle * .006 * Math.sin(t * 2));
    const raiz = cad(tr4(yo.x, yo.y + .9 + bo - .03 * w, yo.z), ry(yo.h)), tron = cad(raiz, tr4(0, .06, 0), rx(.05 * w + .22 * r), ry(-S * .12 * w)), R = [raiz, tron, cad(tron, tr4(0, .56, .01), rx(-.04 - .18 * r), ry(calm ? 0 : idle * .25 * Math.sin(t * .4)))];
    for (const s of [1, -1]) { const u = cad(tron, tr4(.255 * s, .44, 0), rx(s * S * q * 1.05 - r * .1), rz(s * .17)); R.push(u, cad(u, tr4(0, -.28, 0), rx(-(.25 + .95 * r) * w - .16))); }
    for (const s of [1, -1]) { const u = cad(raiz, tr4(.105 * s, -.01, 0), rx(-s * S * q), rz(s * .05)); R.push(u, cad(u, tr4(0, -.42, 0), rx((.12 + (.65 + .7 * r) * Math.max(0, s * C)) * w))); }
    R.push(tr4(yo.x, yo.y, yo.z)); return new Float32Array(R.flat()); };

  // ---------- mandos: en pantalla tactil el circulo sale donde se apoya el pulgar izquierdo; con teclado, flechas o W A S D ----------
  const st = { x: 0, y: 0 }, TE = {}, mir = new Map(), aro = document.createElement("div"), bola = document.createElement("div"); let palo = null, mirado = 9, toco = false;
  aro.className = "palo"; aro.setAttribute("aria-hidden", "true"); aro.append(bola); cv.after(aro);
  const COD = { ArrowUp: "w", KeyW: "w", ArrowDown: "s", KeyS: "s", ArrowLeft: "a", KeyA: "a", ArrowRight: "d", KeyD: "d", ShiftLeft: "r", ShiftRight: "r" };
  addEventListener("keydown", e => { const c = COD[e.code], g = e.target; if (!c || e.metaKey || e.ctrlKey || e.altKey || g && (g.tagName === "INPUT" || g.tagName === "TEXTAREA" || g.isContentEditable)) return; if (c !== "r" && o.activo()) e.preventDefault(); TE[c] = 1; });
  addEventListener("keyup", e => { const c = COD[e.code]; if (c) TE[c] = 0; });
  const suelta = () => { fijo = null; for (const k in TE) TE[k] = 0; st.x = st.y = 0; palo = null; mir.clear(); bola.style.transform = ""; aro.style.left = aro.style.top = ""; aro.classList.remove("on"); }; addEventListener("blur", suelta);
  const oye = (n, f) => cv.addEventListener(n, e => { if (!o.activo()) return; e.stopImmediatePropagation(); f(e); }, true);
  oye("pointerdown", e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, q = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} sec.classList.add("ya");
    if (e.pointerType !== "mouse" && x < r.width * .5 && y > r.height * .35 && !palo) { palo = q; aro.style.left = x + "px"; aro.style.top = y + "px"; aro.classList.add("on"); } else mir.set(e.pointerId, q); });
  oye("pointermove", e => {
    if (palo && e.pointerId === palo.id) { let x = (e.clientX - palo.x0) / 50, y = (palo.y0 - e.clientY) / 50; if (Math.hypot(x, y) > .16) palo.va = 1; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } st.x = palo.va ? x : 0; st.y = palo.va ? y : 0; bola.style.transform = `translate(${x * 36}px,${-y * 36}px)`; return; }
    const q = mir.get(e.pointerId); if (!q) return; if (Math.hypot(e.clientX - q.x0, e.clientY - q.y0) > 8) q.va = 1; if (!q.va) return; const p = o.pie(); p.y -= (e.clientX - q.x) * .0062; p.i = lim(p.i - (e.clientY - q.y) * .0042, -1.1, 1.45); q.x = e.clientX; q.y = e.clientY; mirado = 0; toco = true; });
  const fin = e => { const q = palo && e.pointerId === palo.id ? palo : mir.get(e.pointerId); if (!q) return; if (q === palo) { palo = null; st.x = st.y = 0; bola.style.transform = ""; aro.style.left = aro.style.top = ""; aro.classList.remove("on"); } else mir.delete(e.pointerId); if (!q.va && e.type === "pointerup" && o.toca) { const r = cv.getBoundingClientRect(); o.toca(e.clientX - r.left - r.width / 2, r.height / 2 - (e.clientY - r.top) - sube * r.height / 2); } };
  oye("pointerup", fin); oye("pointercancel", fin);

  // ---------- cada cuadro: `manda` antes de mover, `sigue` despues ----------
  const reposo = o.reposo === undefined ? -.1 : o.reposo; let ax = 0, az = 0, fijo = null, pa = 0, sube = 0; // fijo: en un pasillo la camara da la vuelta sin que Mae cambie de rumbo
  const manda = (p, dt) => { // devuelve cuanto avanza y cuanto va de lado, segun hacia donde mira la camara
    traer(); if (p.d === undefined) { p.d = .3; p.t = 0; yo.h = p.y + Math.PI; yo.v = 0; mirado = 9; toco = false; } p.t += dt; mirado += dt; ax = p.x; az = p.z;
    let x = st.x + (TE.d ? 1 : 0) - (TE.a ? 1 : 0), y = st.y + (TE.w ? 1 : 0) - (TE.s ? 1 : 0); const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } p.va = Math.min(1, m);
    if (fijo) { if (m < .1 || Math.abs(vuelta(Math.atan2(-x, y) - fijo.a)) > .4) fijo = null; else { const q = fijo.h - p.y - Math.PI, l = Math.min(1, m); x = -Math.sin(q) * l; y = Math.cos(q) * l; } } else pa = Math.atan2(-x, y); const k = TE.r ? 1.7 : 1.15; p.mx = (p.mx || 0) + (x * k - (p.mx || 0)) * Math.min(1, dt * 9); if (Math.abs(p.mx) < .01) p.mx = 0;
    if (p.va > .08) { const q = p.y + Math.PI + Math.atan2(-x, y); yo.h += vuelta(q - yo.h) * Math.min(1, dt * 11); sec.classList.add("anda"); }
    return [Math.abs(y) < .02 ? 0 : y * k, p.mx]; };
  const sigue = (p, dt) => {
    const dx = p.x - ax, dz = p.z - az, v = Math.min(8, Math.hypot(dx, dz) / Math.max(dt, .001)); yo.v += (v - yo.v) * Math.min(1, dt * 9); yo.f += dt * yo.v * 1.7; yo.x = p.x; yo.z = p.z; yo.y = p.base || 0;
    const anda = p.va > .08 && v > .4; if (anda && mirado > 1.1) { const a = Math.atan2(dx, dz) + Math.PI, D = vuelta(a - p.y), g = Math.abs(D); if (p.d < 1.1 && g > 1.2 && !fijo) fijo = { a: pa, h: yo.h }; if (g < 2.2 || fijo) p.y += D * Math.min(1, dt * (fijo ? 3.2 : 1.3)); }
    if (mirado > 1.1 && (anda || !toco && p.t > (o.espera || 0))) p.i += (reposo - p.i) * Math.min(1, dt * 1.8);
    // la camara va detras de Mae y se acerca cuando hay un muro
    const cp = Math.cos(p.i), f = [-Math.sin(p.y) * cp, Math.sin(p.i), -Math.cos(p.y) * cp], rr = [Math.cos(p.y), -Math.sin(p.y)], T = [p.x, yo.y + (o.alto || 1.5), p.z], D0 = o.lejos ? o.lejos(p) : 3.4, an = o.ancho || .2; let D = D0;
    for (let q = .3; q < D0 + .25; q += .1) if ([0, -an, an].some(w => o.tapa(T[0] - f[0] * q + rr[0] * w, T[1] - f[1] * q, T[2] - f[2] * q + rr[1] * w, p))) { D = Math.max(.3, q - .25); break; }
    p.d += (Math.min(D, D0) - p.d) * Math.min(1, dt * (D < p.d ? 18 : 4)); const e = lim((p.d - 1.1) / 1.6, 0, 1); sube = .26 * e * e * (3 - 2 * e); };
  const baja = dt => { sube += (0 - sube) * Math.min(1, dt * 3); if (sube < .001) sube = 0; }; // el encuadre sube un poco para que los botones no tapen a Mae
  const ojo = p => { if (p.d === undefined) return [p.x, p.h, p.z]; const c = Math.cos(p.i) * p.d; return [p.x + Math.sin(p.y) * c, (p.base || 0) + (o.alto || 1.5) - Math.sin(p.i) * p.d, p.z + Math.cos(p.y) * c]; };

  // ---------- dibujo: usa los atributos 0 y 1 y deja el 1 apagado ----------
  let pe = 0; const pinta = ({ M, P0, foc, t = 0, p }) => {
    if (!PM || !p || !p.d || p.d < .75) return; pe += ((o.pen ? o.pen(p) : 0) - pe) * .08; gl.enableVertexAttribArray(0);
    gl.useProgram(PS.p); gl.uniformMatrix4fv(PS.u.M, false, M); gl.uniform4f(PS.u.s, yo.x, yo.y + .03, yo.z, .62); gl.bindBuffer(gl.ARRAY_BUFFER, bS); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.depthMask(true); gl.disable(gl.BLEND);
    gl.useProgram(PM.p); gl.uniformMatrix4fv(PM.u.M, false, M); gl.uniformMatrix4fv(PM.u.B, false, huesos(t)); gl.uniform3f(PM.u.ojo, ...P0); gl.uniform1f(PM.u.foc, foc); gl.uniform1f(PM.u.pen, pe); gl.uniform1f(PM.u.nivel, o.nivel === undefined || !o.moja(p) ? -99 : o.nivel); gl.bindBuffer(gl.ARRAY_BUFFER, bB); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16); gl.drawArrays(gl.POINTS, 0, nB); gl.disableVertexAttribArray(1); };
  return { get sube() { return sube; }, baja, manda, sigue, ojo, pinta, traer, suelta, yo };
};
