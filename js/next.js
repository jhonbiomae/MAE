// Siguiente proyecto: al bajar, los puntos de la planta de esta pagina se reacomodan y forman la planta de la que sigue.
// Sin WebGL, o si la persona pidio menos movimiento, queda la imagen fija de la planta siguiente.
{
const a = document.querySelector(".next"), img = a.querySelector("img"), cv = document.createElement("canvas"), COLS = 150; cv.setAttribute("aria-hidden", "true");
const gl = !matchMedia("(prefers-reduced-motion:reduce)").matches && cv.getContext("webgl", { alpha: true, antialias: false });
const HECHOS = new URL("../img/plan/puntos.json?v=" + (/v=(\d+)/.exec(document.currentScript.src) || [0, 0])[1], document.currentScript.src); let hechos = null;
const puntos = async src => { // planta -> puntos: ya vienen hechos en puntos.json (herramientas/puntos.py); si falta uno, se lee la imagen
  hechos = hechos || fetch(HECHOS).then(r => r.json()).catch(() => ({})); const b = (await hechos)[src.split("/").pop().split(".")[0]];
  if (b) { const d = atob(b), L = []; for (let i = 0; i < d.length; i += 3) { const q = d.charCodeAt(i), r = d.charCodeAt(i + 1); L.push([(q * 4 + r % 2 * 2 + 2) / 600, (r * 4 + 2) / 480, d.charCodeAt(i + 2) / 255]); } for (let n = L.length - 1; n > 0; n--) { const m = Math.floor(Math.random() * (n + 1)); [L[n], L[m]] = [L[m], L[n]]; } return L; }
  const i = new Image(); i.src = src; await i.decode(); const w = COLS * 4, h = w * .8, c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.drawImage(i, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, L = [];
  for (let r = 0; r < h / 4; r++) for (let q = 0; q < COLS - 1; q++) { const x0 = q * 4 + (r % 2) * 2; let s = 0; for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) s += 255 - d[((r * 4 + j) * w + x0 + k) * 4]; s /= 4080; if (s > .07) L.push([(x0 + 2) / w, (r * 4 + 2) / h, s > .9 ? 1 : Math.pow(s, .8)]); }
  for (let n = L.length - 1; n > 0; n--) { const m = Math.floor(Math.random() * (n + 1)); [L[n], L[m]] = [L[m], L[n]]; } return L;
};
const start = async () => {
  const [A, B] = await Promise.all([puntos(a.dataset.from), puntos(img.src)]), N = Math.max(A.length, B.length), D = new Float32Array(N * 8);
  for (let n = 0; n < N; n++) { const p = A[n % A.length], q = B[n % B.length]; D.set([p[0], p[1], n < A.length ? p[2] : 0, q[0], q[1], n < B.length ? q[2] : 0, Math.random(), Math.random()], n * 8); }
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `attribute vec4 a,b;uniform vec4 v;uniform vec4 c;uniform vec4 m;varying float o;void main(){vec3 A=a.xyz,B=vec3(a.w,b.xy);vec2 r=b.zw;
    float e=clamp((v.w-r.x*.45)/.55,0.,1.);e=e*e*(3.-2.*e);float arc=sin(e*3.1416);vec2 p=c.xy+mix(A.xy,B.xy,e)*c.zw;p+=vec2(sin(r.y*40.+e*4.),cos(r.x*50.+e*3.))*arc*c.z*.16*(.3+r.y);
    vec2 d=p-m.xy;float l=length(d)+.01,f=max(0.,1.-l/m.z);p+=d/l*f*f*m.z*(.3+r.x*.6);p+=normalize(p-c.xy-c.zw*.5+.01)*m.w*m.w*c.z*(.15+r.y);
    o=1.-m.w;gl_Position=vec4(p.x/v.x*2.-1.,1.-p.y/v.y*2.,0.,1.);gl_PointSize=c.z/${COLS}.*1.32*mix(A.z,B.z,e)*v.z+.6*step(.01,mix(A.z,B.z,e));}`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, "precision highp float;varying float o;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(0.,0.,0.,o*(1.-smoothstep(.72,1.,r)));}"));
  gl.bindAttribLocation(pr, 0, "a"); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW); const la = gl.getAttribLocation(pr, "a"), lb = gl.getAttribLocation(pr, "b"); gl.enableVertexAttribArray(la); gl.enableVertexAttribArray(lb); gl.vertexAttribPointer(la, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(lb, 4, gl.FLOAT, false, 32, 16);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const U = n => gl.getUniformLocation(pr, n), uv = U("v"), uc = U("c"), um = U("m");
  a.append(cv); a.classList.add("alive"); cv.addEventListener("webglcontextlost", () => { cv.remove(); a.classList.remove("alive"); });
  let W = 1, H = 1, dpr = 1, box = [0, 0, 1, 1], p = 0, mx = -1e4, my = -1e4, mr = 0, fuera = 0, yendo = false, vis = false, run = false, last = 0;
  const size = () => { const f = a.getBoundingClientRect(), b = img.getBoundingClientRect(); W = f.width; H = f.height; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); box = [b.left - f.left, b.top - f.top, b.width, b.height]; wake(); };
  const loop = now => {
    const dt = Math.min(.05, (now - last) / 1e3), r = a.getBoundingClientRect(), to = Math.max(0, Math.min(1, ((innerHeight - r.top) / r.height - .3) / .6)); last = now;
    p += (to - p) * Math.min(1, dt * 5); mr += ((mx > -9e3 ? 80 : 0) - mr) * Math.min(1, dt * 8); if (yendo) fuera = Math.min(1, fuera + dt * 2.6);
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform4f(uv, W, H, dpr, p); gl.uniform4f(uc, ...box); gl.uniform4f(um, mx, my, Math.max(mr, .01), fuera); gl.drawArrays(gl.POINTS, 0, N);
    if (vis && !document.hidden) requestAnimationFrame(loop); else run = false;
  };
  const wake = () => { if (!run && vis) { run = true; last = performance.now(); requestAnimationFrame(loop); } };
  const at = (x, y) => { const f = a.getBoundingClientRect(); mx = x - f.left; my = y - f.top; }, no = () => { mx = my = -1e4; mr = 0; };
  a.addEventListener("pointermove", e => { if (e.pointerType === "mouse") at(e.clientX, e.clientY); }); a.addEventListener("pointerleave", no); a.addEventListener("touchmove", e => at(e.touches[0].clientX, e.touches[0].clientY), { passive: true }); for (const k of ["touchend", "touchcancel"]) a.addEventListener(k, no);
  a.addEventListener("click", e => { if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); if (yendo) return; yendo = true; wake(); setTimeout(() => { location.href = a.href; }, 400); });
  addEventListener("pageshow", e => { if (e.persisted) { yendo = false; fuera = 0; no(); wake(); } }); document.addEventListener("visibilitychange", wake);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; wake(); }).observe(a); new ResizeObserver(size).observe(a); size();
};
if (gl) start().catch(() => { cv.remove(); a.classList.remove("alive"); });
}
