// Planos vivos: cada planta de la portada se convierte en puntos que se deshacen y se vuelven a armar.
// Sin WebGL, o si la persona pidio menos movimiento, quedan las imagenes de siempre.
{
const field = document.querySelector(".field"), tiles = [...document.querySelectorAll(".tile")];
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const cv = document.createElement("canvas"); cv.className = "dots"; cv.setAttribute("aria-hidden", "true");
const gl = !calm && cv.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
const COLS = 150, FUERZA = 12, ARRIBA = 160, HECHOS = new URL("../img/plan/puntos.json?v=" + (/v=(\d+)/.exec(document.currentScript.src) || [0, 0])[1], document.currentScript.src); let R = 88; // R: radio de la explosion, crece con el dibujo

// planta -> puntos: ya vienen hechos en puntos.json (herramientas/puntos.py). Si un dibujo no esta ahi, se lee la imagen; si tampoco sale, queda la imagen fija
const lista = async () => { for (let i = 0; i < 3; i++) try { const r = await fetch(HECHOS); if (r.ok) return await r.json(); } catch (e) { await new Promise(r => setTimeout(r, 500)); } return {}; };
const abre = b => { const d = atob(b), out = []; for (let i = 0; i < d.length; i += 3) { const q = d.charCodeAt(i), r = d.charCodeAt(i + 1); out.push((q * 4 + r % 2 * 2 + 2) / 600, (r * 4 + 2) / 480, d.charCodeAt(i + 2) / 255); } return out; };
const lee = async img => {
  await img.decode();
  const w = COLS * 4, h = Math.round(w * img.naturalHeight / img.naturalWidth), c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, out = [];
  for (let r = 0; r < Math.floor(h / 4); r++) for (let q = 0; q < COLS - 1; q++) {
    const x0 = q * 4 + (r % 2) * 2; let s = 0;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) s += 255 - d[((r * 4 + j) * w + x0 + i) * 4];
    s /= 4080; if (s > .07) out.push((x0 + 2) / w, (r * 4 + 2) / h, s > .9 ? 1 : Math.pow(s, .8));
  }
  return out;
};
const sample = async (t, H) => { const img = t.querySelector(".plan"), k = img.getAttribute("src").split("/").pop().split(".")[0]; let p = []; try { p = H[k] ? abre(H[k]) : await lee(img); } catch (e) {} t.classList.toggle("fija", p.length < 150); return p; };

const start = async () => {
  const S = await lista().then(H => Promise.all(tiles.map(t => sample(t, H))));
  const N = S.reduce((a, s) => a + s.length / 3, 0), T = new Uint8Array(N), U = new Float32Array(N * 3), P = new Float32Array(N * 4), D = new Float32Array(N * 4), Z = new Float32Array(N * 3);
  let n = 0; S.forEach((s, t) => { for (let i = 0; i < s.length; i += 3, n++) { T[n] = t; U.set([s[i], s[i + 1], s[i + 2]], n * 3); Z.set([Math.random(), Math.random(), Math.random()], n * 3); } });
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec4 a;uniform vec3 v;varying float o;void main(){o=a.w;gl_Position=vec4(a.x/v.x*2.-1.,1.-a.y/v.y*2.,0.,1.);gl_PointSize=a.z*v.z+1.;}"));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, "precision highp float;varying float o;void main(){float r=length(gl_PointCoord-.5)*2.;float k=o*(1.-smoothstep(.72,1.,r));gl_FragColor=vec4(0.,0.,0.,k);}"));
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, D.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); const la = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 4, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const uv = gl.getUniformLocation(pr, "v");
  field.append(cv); field.classList.add("alive");
  // si el navegador apaga WebGL (pasa en celulares), vuelven las imagenes fijas
  cv.addEventListener("webglcontextlost", () => { cv.remove(); field.classList.remove("alive"); });

  let box = [], W = 1, H = 1, dpr = 1, first = true, time = 0, gone = -1, px = -1e4, py = -1e4, pvx = 0, pvy = 0, quiet = 0, run = false, wave = null, last = 0, acc = 0;
  const A = new Float32Array(tiles.length).fill(0);
  const layout = () => {
    const f = field.getBoundingClientRect(); W = f.width; H = f.height + ARRIBA; dpr = Math.min(devicePixelRatio || 1, 2.5, 4000 / Math.max(W, H));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); gl.viewport(0, 0, cv.width, cv.height);
    box = tiles.map((t, i) => { if (t.hidden) return box[i] && { ...box[i], off: true }; const b = t.querySelector(".plan").getBoundingClientRect(); return { x: b.left - f.left, y: b.top - f.top + ARRIBA, w: b.width, h: b.height }; });
    const v = box.find(b => b && !b.off); if (v) R = Math.max(88, Math.min(170, v.w * .57)); // la misma proporcion que en el celular
    if (first) { first = false; for (let i = 0; i < N; i++) { const b = box[T[i]] || { x: W / 2, y: 0, w: 1, h: 1 }, a = Z[i * 3] * 6.283, r = 60 + Z[i * 3 + 1] * 260; P[i * 4] = b.x + U[i * 3] * b.w + Math.cos(a) * r; P[i * 4 + 1] = b.y + U[i * 3 + 1] * b.h + Math.sin(a) * r; } }
    wake();
  };
  const step = () => {
    time += 1 / 60; let e = 0; const R2 = R * R;
    for (let i = 0; i < N; i++) {
      const t = T[i], b = box[t]; if (!b) continue; const k = i * 4, j = i * 3; let x = P[k], y = P[k + 1], vx = P[k + 2], vy = P[k + 3], hx = b.x + U[j] * b.w, hy = b.y + U[j + 1] * b.h, s = .055;
      if (gone === t) s = 0; else if (time < Z[j] * .7) s = .004;
      vx += (hx - x) * s; vy += (hy - y) * s;
      const dx = x - px, dy = y - py, d2 = dx * dx + dy * dy;
      if (d2 < R2) { const d = Math.sqrt(d2) + .01, f = (1 - d / R); vx += dx / d * f * f * FUERZA * (.4 + Z[j]) + pvx * f * .10; vy += dy / d * f * f * FUERZA * (.4 + Z[j]) + pvy * f * .10; }
      if (wave) { const wx = x - wave.x, wy = y - wave.y, d = Math.sqrt(wx * wx + wy * wy) + .01, q = (d - wave.r) / 26; if (q > -1 && q < 1) { const f = (1 - q * q) * wave.a * (.3 + Z[j + 1]); vx += wx / d * f; vy += wy / d * f; } }
      vx *= .80; vy *= .80; if (gone === t) { vx *= 1.2; vy *= 1.2; } x += vx; y += vy; e = Math.max(e, Math.abs(vx) + Math.abs(vy)); P[k] = x; P[k + 1] = y; P[k + 2] = vx; P[k + 3] = vy;
    }
    pvx *= .8; pvy *= .8; if (wave) { wave.r += 6.5; if (wave.r > Math.max(W, H) * 1.2) wave = null; }
    for (let t = 0; t < tiles.length; t++) { const to = !box[t] || box[t].off ? 0 : gone >= 0 ? 0 : 1; const v = (to - A[t]) * (gone >= 0 ? .09 : .12); A[t] += v; if (Math.abs(v) > .002) e = 1; }
    quiet = e < .02 && !wave ? quiet + 1 : 0;
  };
  const draw = () => {
    for (let i = 0; i < N; i++) { const k = i * 4, j = i * 3, b = box[T[i]]; D[k] = P[k]; D[k + 1] = P[k + 1]; D[k + 2] = b ? b.w / COLS * 1.32 * U[j + 2] : 0; D[k + 3] = A[T[i]]; }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform3f(uv, W, H, dpr); gl.bufferSubData(gl.ARRAY_BUFFER, 0, D); gl.drawArrays(gl.POINTS, 0, N);
  };
  const loop = now => { acc = Math.min(acc + (now - last) / 1e3, .05); last = now; let c = 0; while (acc >= 1 / 60) { step(); acc -= 1 / 60; c++; } if (c) draw(); if (quiet < 20 && !document.hidden) requestAnimationFrame(loop); else run = false; };
  const wake = () => { quiet = 0; if (!run) { run = true; last = performance.now(); requestAnimationFrame(loop); } };

  // cursor o dedo
  const at = (cx, cy) => { const f = field.getBoundingClientRect(), x = cx - f.left, y = cy - f.top + ARRIBA; if (px > -1e3) { pvx = Math.max(-40, Math.min(40, x - px)); pvy = Math.max(-40, Math.min(40, y - py)); } px = x; py = y; if (y > -R && y < H + R) wake(); };
  const out = () => { px = py = -1e4; wake(); };
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") at(e.clientX, e.clientY); }, { passive: true });
  document.documentElement.addEventListener("mouseleave", out);
  for (const k of ["touchstart", "touchmove"]) addEventListener(k, e => at(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  for (const k of ["touchend", "touchcancel"]) addEventListener(k, out, { passive: true });
  tiles.forEach((t, i) => {
    // al entrar, el plano estalla y despues se abre el proyecto
    t.addEventListener("click", e => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); if (gone >= 0) return; gone = i; const b = box[i], cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      for (let n = 0; n < N; n++) if (T[n] === i) { const k = n * 4, dx = P[k] - cx, dy = P[k + 1] - cy, d = Math.hypot(dx, dy) + 1, v = 6 + Z[n * 3] * 20; P[k + 2] += dx / d * v; P[k + 3] += dy / d * v; }
      wake(); setTimeout(() => { location.href = t.href; }, 420);
    });
  });
  addEventListener("pageshow", e => { if (e.persisted) { gone = -1; out(); } });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) wake(); });
  // cada tanto una onda recorre los planos, para que se note que estan vivos
  setInterval(() => { if (!document.hidden && !wave && gone < 0 && px < -1e3 && scrollY < field.offsetTop + H) { const v = box.map((b, i) => i).filter(i => box[i] && !box[i].off), b = box[v[Math.floor(Math.random() * v.length)]]; if (b) { wave = { x: b.x + b.w / 2, y: b.y + b.h / 2, r: 0, a: 1.5 }; wake(); } } }, 6500);
  new ResizeObserver(layout).observe(field); new MutationObserver(layout).observe(field, { attributes: true, subtree: true, attributeFilter: ["hidden"] });
  layout();
};
if (gl) start().catch(() => { cv.remove(); field.classList.remove("alive"); });
}
