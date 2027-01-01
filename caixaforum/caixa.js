// CaixaForum Madrid en puntos: se gira, se corta, se pasa por debajo y se sube. Modelo esquematico de MAE Studio (metros).
// Planta y alturas medidas en los planos de Herzog & de Meuron (Revista Arquitectura COAM n. 352, 2008).
{
const sec = document.getElementById("caixa"), cv = sec.querySelector("canvas"), bar = document.getElementById("cap-cut"), btn = [...sec.querySelectorAll("[data-m]")];
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const gl = cv.getContext("webgl", { alpha: false, antialias: true, premultipliedAlpha: false });

// ---------- medidas ----------
const E = .0728, m = (x, y) => [(x - 316) * E, (y - 455) * E], R = L => L.map(p => m(...p)); // del dibujo a metros
const EDI = R([[62, 52], [568, 86], [572, 858], [62, 760]]), MED = R([[642, 92], [798, 102], [915, 572], [657, 632]]); // edificio y medianera del jardin vertical
const NUC = [R([[66, 290], [202, 290], [202, 398], [66, 398]]), R([[387, 250], [558, 250], [558, 400], [387, 400]]), R([[222, 667], [422, 667], [422, 828], [222, 790]])]; // tres nucleos
const HUECO = R([[280, 683], [346, 683], [346, 655], [379, 655], [379, 803], [280, 783]]), BOCA = R([[238, 440], [300, 428], [378, 434], [378, 585], [270, 588], [232, 540]]);
const SOT = R([[72, 70], [642, 100], [642, 856], [72, 748]]);
const YB = 3, YL = 4.7, YM = 13.2, HMAX = 27.4, PISO = [[8, 8.9], [14.2, 15.1], [20.5, 21.4]], ZF = EDI[2][1];
const altura = (x, z) => { const u = Math.max(0, Math.min(1, (x + 18.5) / 37)); let h = u < .316 ? 22.1 + 5.2 * u / .316 : 27.3 - 2.1 * (u - .316) / .684; const d = ZF - z; if (u > .8) { if (d > 8.9 && d < 11.8) h = 21.6; else if (d >= 11.8 && d < 15) h = 21.6 + (h - 21.6) * (d - 11.8) / 3.2; } return h; };
const suelo = x => 1.9 * Math.ceil(Math.max(0, Math.min(1, (-15 - x) / 3.3)) * 6) / 6; // la calle de atras queda mas alta
const dentroP = (L, x, z) => { let c = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) if ((L[i][1] > z) !== (L[j][1] > z) && x < (L[j][0] - L[i][0]) * (z - L[i][1]) / (L[j][1] - L[i][1]) + L[i][0]) c = !c; return c; };
const encoge = (L, d) => L.map((p, i) => { const a = L[(i + 3) % 4], b = L[(i + 1) % 4], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], l = Math.hypot(...u), k = Math.hypot(...v), n1 = [-u[1] / l, u[0] / l], n2 = [-v[1] / k, v[0] / k], q = 1 + n1[0] * n2[0] + n1[1] * n2[1]; return [p[0] + d * (n1[0] + n2[0]) / q, p[1] + d * (n1[1] + n2[1]) / q]; });
const INT = encoge(EDI, .9);
let sem = 7; const az = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };

// escalera: entra recta, gira y sale en el vestibulo
const ES = []; { const c = [305, 511], r = 36; for (let i = 0; i <= 18; i++) ES.push([398 - 93 * i / 18, 547]); for (let i = 1; i <= 24; i++) { const a = Math.PI / 2 + Math.PI * i / 24; ES.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); } for (let i = 1; i <= 14; i++) ES.push([305 + 76 * i / 14, 475]); }
const EM = R(ES), EL = [0]; for (let i = 1; i < EM.length; i++) EL.push(EL[i - 1] + Math.hypot(EM[i][0] - EM[i - 1][0], EM[i][1] - EM[i - 1][1]));
const LE = EL[EL.length - 1], AN = 1.4, enE = s => { s = Math.max(0, Math.min(LE, s)); let i = 1; while (i < EM.length - 1 && EL[i] < s) i++; const g = (s - EL[i - 1]) / (EL[i] - EL[i - 1]), a = EM[i - 1], b = EM[i], l = EL[i] - EL[i - 1]; return [a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
const hE = s => YL * Math.max(0, Math.min(1, (s - .6) / (LE - 1.4)));

// techo de la plaza: triangulos plegados
const TX = 8, TZ = 11, TV = []; for (let j = 0; j <= TZ; j++) for (let i = 0; i <= TX; i++) { const bo = !i || !j || i === TX || j === TZ, u = Math.max(0, Math.min(1, (i + (i % TX ? (az() - .5) * .75 : 0)) / TX)), v = Math.max(0, Math.min(1, (j + (j % TZ ? (az() - .5) * .75 : 0)) / TZ)), a = EDI[0], b = EDI[1], c = EDI[2], d = EDI[3]; TV.push([(a[0] * (1 - u) + b[0] * u) * (1 - v) + (d[0] * (1 - u) + c[0] * u) * v, bo ? YB : 3.05 + az() * 1.15, (a[1] * (1 - u) + b[1] * u) * (1 - v) + (d[1] * (1 - u) + c[1] * u) * v]); }
const TT = [], TA = new Set(); for (let j = 0; j < TZ; j++) for (let i = 0; i < TX; i++) { const a = j * (TX + 1) + i, b = a + 1, c = a + TX + 1, d = c + 1, L = az() < .5 ? [[a, b, d], [a, d, c]] : [[a, b, c], [b, d, c]]; for (const t of L) { TT.push(t); for (let k = 0; k < 3; k++) TA.add([t[k], t[(k + 1) % 3]].sort((p, q) => p - q).join()); } }
const ARI = [...TA].map(s => s.split(",").map(i => TV[i]));

// ---------- planta en dos texturas: 1 = interior, muro, nucleo; 2 = boca de escalera, sotano, techo plegado, peldano ----------
const BX = -24, BZ = -32, K = 16, TW = 832, TH = 1024;
const lienzo = f => { const T = document.createElement("canvas"); T.width = TW; T.height = TH; const c = T.getContext("2d", { willReadFrequently: true }); c.fillStyle = "#000"; c.fillRect(0, 0, TW, TH); f(c, (L, col) => { c.fillStyle = col; c.beginPath(); L.forEach(([x, z], i) => c[i ? "lineTo" : "moveTo"]((x - BX) * K, (z - BZ) * K)); c.closePath(); c.fill(); }); return c.getImageData(0, 0, TW, TH).data; };
const mapas = () => {
  const A = lienzo((c, p) => { p(EDI, "#ff0"); p(INT, "#f00"); c.globalCompositeOperation = "lighter"; NUC.forEach(n => p(n, "#00f")); c.globalCompositeOperation = "multiply"; p(HUECO, "#ff0"); });
  const B = lienzo((c, p) => { p(SOT, "#0f0"); c.globalCompositeOperation = "lighter"; p(BOCA, "#f00"); });
  for (let i = 3; i < B.length; i += 4) B[i] = 0;
  for (const t of TT) { const [a, b, c] = t.map(i => TV[i]), D = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]), x0 = Math.floor((Math.min(a[0], b[0], c[0]) - BX) * K), x1 = Math.ceil((Math.max(a[0], b[0], c[0]) - BX) * K), z0 = Math.floor((Math.min(a[2], b[2], c[2]) - BZ) * K), z1 = Math.ceil((Math.max(a[2], b[2], c[2]) - BZ) * K);
    for (let v = z0; v <= z1; v++) for (let u = x0; u <= x1; u++) { const x = u / K + BX, z = v / K + BZ, p = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / D, q = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / D; if (p > -.02 && q > -.02 && p + q < 1.02) B[(v * TW + u) * 4 + 2] = Math.round((p * a[1] + q * b[1] + (1 - p - q) * c[1]) / 6 * 255); } }
  for (let s = 0; s <= LE; s += .04) { const [x, z, dx, dz] = enE(s), h = Math.round((hE(s) + .3) / 6 * 255); for (let w = -AN; w <= AN; w += .04) { const u = Math.round((x - dz * w - BX) * K), v = Math.round((z + dx * w - BZ) * K); B[(v * TW + u) * 4 + 3] = Math.max(h, B[(v * TW + u) * 4 + 3]); } }
  return [A, B];
};

const n2 = v => v.toFixed(3), LADO = MED.map((a, i) => { const b = MED[(i + 1) % 4]; return `(${n2(b[0] - a[0])})*(p.z-(${n2(a[1])}))-(${n2(b[1] - a[1])})*(p.x-(${n2(a[0])}))>0.`; }).join("&&");
const COMUN = `precision highp float;uniform sampler2D m1,m2;uniform float cut,grow,alto,inv;
vec2 uvp(vec3 p){return (p.xz-vec2(${n2(BX)},${n2(BZ)}))/vec2(${n2(TW / K)},${n2(TH / K)});}
float H(vec3 p){float u=clamp((p.x+18.5)/37.,0.,1.);float h=u<.316?22.1+5.2*u/.316:27.3-2.1*(u-.316)/.684;float d=${n2(ZF)}-p.z;if(u>.8){if(d>8.9&&d<11.8)h=21.6;else if(d>=11.8&&d<15.)h=21.6+(h-21.6)*(d-11.8)/3.2;}return h;}
float G(float x){return 1.9*ceil(clamp((-15.-x)/3.3,0.,1.)*6.)/6.;}
bool sol(vec3 p){vec4 a=texture2D(m1,uvp(p)),b=texture2D(m2,uvp(p));float y=p.y,x=p.x;bool pel=b.a>.03&&y<b.a*6.-.3&&y>b.a*6.-1.1;
if(y<G(x)){if(b.g<.5||y>-1.3||y<-8.)return true;if(a.b>.5)return true;if(x<1.5)return y<-5.2||(abs(x+6.1)<.2&&y>-5.2);float f=x<7.?-5.2-2.8*floor((x-1.5)/5.5*16.)/16.:-8.;return y<f;}
if(${LADO})return y<24.;if(a.r<.5)return false;float h=H(p);if(y>h)return false;if(y>h-.5||a.b>.5)return true;if(y<${n2(YB)})return pel;if(y<${n2(YL)})return b.r>.5?pel:(a.g>.5||y>b.b*6.);
return a.g>.5||${PISO.map(([a, b]) => `(y>${n2(a)}&&y<${n2(b)})`).join("||")};}`;

const prog = (vs, fs) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };

// ---------- superficies que tapan lo de atras. w: 0 fija, 1 fachada, 2 techo plegado, 3 pisos, 4 suelo de la calle, 5 cubierta, 6 peldanos ----------
const superficies = () => {
  const V = [], q = (a, b, c, d, w) => { for (const p of [a, b, c, a, c, d]) V.push(...p, w); }, caja = (L, y0, y1, w) => L.forEach((a, i) => { const b = L[(i + 1) % L.length]; q([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], w); }), plano = (y, w, x0 = -19, x1 = 19.5, z0 = -30, z1 = 30) => q([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], w);
  caja(EDI, YB, HMAX, 1); caja(INT, YL, HMAX, 1); NUC.forEach(n => caja(n, -8, 27, 1)); caja(MED, 0, 24, 0); q(...MED.map(p => [p[0], 24, p[1]]), 0);
  for (const t of TT) for (const i of t) V.push(...TV[i], 2);
  plano(YL, 7); for (const [a, b] of PISO) { plano(a, 3); plano(b, 3); }
  for (let x = -19; x < 19; x += .74) for (let z = -30; z < 30; z += .8) { const Y = (X, Z) => altura(X, Math.min(ZF, Z)); q([x, Y(x, z), z], [x + .74, Y(x + .74, z), z], [x + .74, Y(x + .74, z + .8), z + .8], [x, Y(x, z + .8), z + .8], 5); }
  q([-15, 0, -90], [90, 0, -90], [90, 0, 90], [-15, 0, 90], 4); q([-90, 1.9, -90], [-18.3, 1.9, -90], [-18.3, 1.9, 90], [-90, 1.9, 90], 4);
  for (let i = 0; i < 6; i++) { const x = -15 - .55 * i, y = 1.9 * i / 6, y2 = 1.9 * (i + 1) / 6; q([x, y, -90], [x, y2, -90], [x, y2, 90], [x, y, 90], 4); q([x, y2, -90], [x - .55, y2, -90], [x - .55, y2, 90], [x, y2, 90], 4); }
  // sotano
  caja(SOT, -8, -1.3, 0); plano(-1.3, 8, -19, 24); plano(-8, 8, 1, 24); plano(-5.2, 8, -19, 1.5); q([1.5, -5.2, -30], [7, -8, -30], [7, -8, 30], [1.5, -5.2, 30], 8); q([-6.1, -5.2, -26], [-6.1, -5.2, 24], [-6.1, -1.3, 24], [-6.1, -1.3, -26], 0);
  // escalera
  for (let i = 0; i < EM.length - 1; i++) { const lado = (k, w, dy) => { const [x, z, dx, dz] = enE(EL[k]); return [x - dz * w, hE(EL[k]) + dy, z + dx * w]; }; q(lado(i, -AN, 0), lado(i + 1, -AN, 0), lado(i + 1, AN, 0), lado(i, AN, 0), 6); q(lado(i, -AN, -.8), lado(i + 1, -AN, -.8), lado(i + 1, AN, -.8), lado(i, AN, -.8), 6); for (const w of [-AN, AN]) q(lado(i, w, -.8), lado(i + 1, w, -.8), lado(i + 1, w, 1), lado(i, w, 1), 6); }
  BOCA.forEach((a, i) => { const b = BOCA[(i + 1) % 6]; if (i !== 2) q([a[0], 3.2, a[1]], [b[0], 3.2, b[1]], [b[0], YL + 1, b[1]], [a[0], YL + 1, a[1]], 6); });
  return new Float32Array(V);
};

// ---------- puntos: x y z tamano | azar, tipo (0 siempre, 2 solo en lo oscuro, 3 suelo, 4 sombra: solo desde afuera) ----------
const puntos = () => {
  const P = [], rnd = Math.random, pt = (x, y, z, s, t = 0) => P.push(x, y, z, s, rnd(), t), en = (L, x, z) => dentroP(L, x, z), nuc = (x, z) => NUC.some(n => en(n, x, z));
  const linea = (a, b, d, s, t = 0, f) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / d)); for (let i = 0; i <= n; i++) { const g = i / n, p = [a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g, a[2] + (b[2] - a[2]) * g]; if (!f || f(p)) pt(...p, s, t); } };
  EDI.forEach((a, i) => { // fachadas: ladrillo con ventanas ciegas; encima, hierro
    const b = EDI[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, sombra = [1.12, .92, 1.05, 1.15][i], va = Math.round(L / 4.7), an = L / va, P2 = (f, y, s, o = 0) => pt(a[0] + ux * f + uz * o, y, a[1] + uz * f - ux * o, s);
    let fila = 0; for (let y = YB + .08; y < YM; y += .2, fila++) for (let f = (fila % 2) * .11 + .05; f < L; f += .22) {
      let s = .118; const r = (f % an) - an / 2, x = Math.abs(r), frente = L - f; // ventanas ciegas en dos filas
      for (const [y0, y1, w] of [[4.5, 7.5, 1.25], [9.3, 11.6, 1.05]]) { const arco = y1 + .45 * Math.sqrt(Math.max(0, 1 - (x / w) ** 2)); if (x < w && y > y0 && y < arco) s = .065; else if (x < w + .28 && y > y0 - .28 && y < y1 + .75 - .3 * (x / w) ** 2 && (y > y1 - .5 || y < y0)) s = .2; }
      if (y > 12.55) s = y > 12.9 ? .21 : .16; if (y < 3.3) s = .2;
      if (i === 1) { if (frente > 12 && frente < 15.6 && y > 4.9 && y < 7.4) s = Math.floor((y + (frente - 12) * .12) / .4) % 3 ? .25 : .05; if (frente > 4 && frente < 5.7 && y > 9 && y < 11.6) s = .25; }
      P2(f, y, s * (s < .1 || s > .19 ? 1 : sombra) * (.86 + rnd() * .28));
    }
    fila = 0; for (let y = YM + .2; y < HMAX; y += .27, fila++) for (let f = (fila % 2) * .15 + .08; f < L; f += .3) { const x = a[0] + ux * f, z = a[1] + uz * f, h = altura(x, z); if (y > h - .05) continue; const pf = (f % 1.8) < .16 || ((y - YM) % 1.62) < .2, cala = y > h - 5.2; P2(f, y, pf ? .15 : cala ? .13 + .2 * rnd() * (Math.sin(f * 2.1 + Math.floor(y / 1.62)) > -.3 ? 1 : .35) : .29 * (.9 + rnd() * .15)); }
    for (let f = 0; f < L; f += .16) { const x = a[0] + ux * f, z = a[1] + uz * f; P2(f, altura(x, z), .17); }
    for (let y = YL + .5; y < 25; y += .9) for (let f = .9; f < L - .9; f += .9) if (y < altura(a[0] + ux * f, a[1] + uz * f) - .6 && !PISO.some(([p, q]) => y > p && y < q)) P2(f, y, .07, -.88); // muro por dentro
  });
  for (let x = -18.4; x < 18.5; x += .62) for (let z = -29; z < 29.2; z += .62) if (en(INT, x, z)) pt(x + rnd() * .1, altura(x, z) + .03, z + rnd() * .1, .16); // cubierta
  // techo plegado y suelo de la plaza, con los mismos triangulos
  for (const t of TT) { const [a, b, c] = t.map(i => TV[i]), ar = Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])) / 2, s = .035 + .13 * rnd() * rnd(); for (let i = 0; i < ar * 5; i++) { let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const p = [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * u + (c[k] - a[k]) * v); if (!en(BOCA, p[0], p[2]) && !nuc(p[0], p[2])) pt(...p, s * (.8 + rnd() * .4)); } }
  const libreT = p => !en(BOCA, p[0], p[2]) && !nuc(p[0], p[2]);
  for (const [a, b] of ARI) { linea(a, b, .17, .085, 0, libreT); linea([a[0], .02, a[2]], [b[0], .02, b[2]], .3, .06, 3, p => p[0] > -15 && !nuc(p[0], p[2])); linea([a[0], YL + .02, a[2]], [b[0], YL + .02, b[2]], .22, .05, 0, p => en(INT, p[0], p[2]) && libreT(p)); if (rnd() < .5 && Math.hypot(a[0] - b[0], a[2] - b[2]) > 2) linea([a[0], 7.5, a[2]], [b[0], 7.5, b[2]], .11, .14, 2, p => en(INT, p[0], p[2]) && !nuc(p[0], p[2])); }
  for (const [y, s] of [[8, .07], [14.2, .07], [20.5, .07], [8.92, .05], [15.12, .05], [21.42, .05]]) for (let x = -17.5; x < 17.6; x += 1.17) for (let z = -28; z < 28; z += y % 1 > .8 || y % 1 < .43 && y > 15 && y < 20 ? 1.3 : .7) if (en(INT, x, z) && !nuc(x, z)) pt(x, y, z, s); // vigas y pisos
  NUC.forEach((n, j) => { n.forEach((a, i) => { const b = n[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let y = .15; y < 20.4; y += .36) for (let f = .15; f < L; f += .36) { if (y > 3 && y < YL || PISO.some(([p, q]) => y > p && y < q)) continue; pt(a[0] + (b[0] - a[0]) * f / L, y, a[1] + (b[1] - a[1]) * f / L, y < 3 ? .17 : .07); } for (const y of [.03, YL + .03]) linea([a[0], y, a[1]], [b[0], y, b[1]], .14, .09); linea([a[0], 0, a[1]], [a[0], 20.4, a[1]], .2, .11, 0, p => !(p[1] > 3 && p[1] < YL)); });
    const pu = [null, [476, 545, 401.5], [348, 379, 665.5]][j]; if (pu) for (let x = pu[0]; x < pu[1]; x += 1.7) for (let y = .1; y < 2.4; y += .12) { const [X, Z] = m(x, pu[2]); if ((x - pu[0]) % 23 > 1.6) pt(X, y, Z, .15); } }); // puertas
  // escalera de acero
  for (let i = 0; i <= 29; i++) { const s = .6 + (LE - 1.4) * i / 29, [x, z, dx, dz] = enE(s); for (let w = -AN; w <= AN; w += .1) pt(x - dz * w, hE(s) + .02, z + dx * w, .07); }
  for (let s = 0; s <= LE; s += .11) { const [x, z, dx, dz] = enE(s), h = hE(s); for (const w of [-AN, AN]) { pt(x - dz * w, h + 1, z + dx * w, .1); for (let k = 0; k < 4; k++) if (rnd() < .5) pt(x - dz * w * 1.01, h - .75 + rnd() * 1.7, z + dx * w * 1.01, .05 + .05 * (Math.sin(s * 1.9 + k) > 0)); } if (h > .9) for (let k = 0; k < 4; k++) { const w = (rnd() * 2 - 1) * AN; pt(x - dz * w, h - .82, z + dx * w, .07); } }
  BOCA.forEach((a, i) => { const b = BOCA[(i + 1) % 6]; if (i !== 2) for (const y of [YL + 1, YL + .5, YL + .03]) linea([a[0], y, a[1]], [b[0], y, b[1]], .14, y > 5.5 ? .1 : .05); });
  // jardin vertical
  MED.forEach((a, i) => { const b = MED[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L, j = i === 2; for (let k = 0; k < (j ? 7600 : L * 24 * .55); k++) { const f = rnd() * L, y = .2 + rnd() * 23.7, n = Math.sin(f * .9 + Math.sin(y * .5) * 2) * Math.sin(y * .62 + Math.sin(f * .6) * 1.7), o = j ? rnd() * .5 * (1 + n) : .02; pt(a[0] + (b[0] - a[0]) * f / L + nx * o, y, a[1] + (b[1] - a[1]) * f / L + nz * o, j ? .1 + .17 * (1 + n) * rnd() + .05 : .08); } linea([a[0], 24, a[1]], [b[0], 24, b[1]], .3, .13); });
  // gente a escala, y Mae
  const gente = (x, y, z, mae) => { const h = mae ? 1.78 : 1.6 + rnd() * .2, a = rnd() * 6.28; for (let k = 0; k < 46; k++) { const v = k / 46, w = v > .86 ? .1 : v > .78 ? .05 : v > .45 ? .2 - (v - .45) * .1 : .14, q = a + k * 2.4; pt(x + Math.cos(q) * w, y + .05 + v * h, z + Math.sin(q) * w, .1, 1); } if (mae) for (const o of [-.08, .08]) linea([x + o, y + h, z], [x + o * 1.7, y + h + .5, z], .05, .09, 1); };
  for (const [x, y, z, k] of [[13, 0, 14], [14, 0, 14.6], [22, 0, 24], [23, 0, 23], [30, 0, 29], [-4, 0, 9], [10, 0, -14], [3, 0, 24, 1], [-11, YL, 8], [12, YL, 5], [9, YL, -16], [-12, 8.9, 3], [-11.3, 8.9, 3.3], [4, 8.9, 5], [11, 8.9, -2], [-9, 15.1, 4], [6, 15.1, 6, 1], [7, 15.1, 2], [13, 15.1, -8], [-13, 21.4, 5], [1, 21.4, 3], [8, 21.4, 5.5], [-1, -5.2, 5], [-.3, -5.2, 5.2], [11, -8, 5], [17, -8, 3]]) gente(x, y, z, k);
  for (let x = -16; x < -8; x += 1) for (let z = -20; z < 16; z += .75) for (let k = 0; k < 5; k++) pt(x - (k > 2 ? .22 : 0), -5.15 + .2 * k, z, .1); // butacas
  for (let i = 0; i < 16; i++) linea([1.5 + 5.5 * i / 16, -5.2 - 2.8 * i / 16, -20], [1.5 + 5.5 * i / 16, -5.2 - 2.8 * i / 16, 18], .35, .06);
  // calle y plaza
  for (let x = -14.8; x < 18.6; x += .34) for (let z = -29; z < 29.2; z += .34) if (en(EDI, x, z) && !nuc(x, z)) pt(x + rnd() * .1, .02, z + rnd() * .1, .24, 4);
  for (let i = 0; i < 9000; i++) { const r = 14 + 44 * Math.pow(rnd(), .8), a = rnd() * 6.283, x = Math.cos(a) * r, z = Math.sin(a) * r * 1.15; if (en(EDI, x, z) || en(MED, x, z)) continue; pt(x, suelo(x) + .02, z, .15 * (1.1 - r / 62), 3); }
  for (let i = 0; i < 6; i++) linea([-15 - .55 * i, 1.9 * (i + 1) / 6, -28], [-15 - .55 * i, 1.9 * (i + 1) / 6, 22], .2, .08, 3);
  return new Float32Array(P);
};

const start = () => {
  if (!gl) throw 0;
  mapas().forEach((d, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, TW, TH, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(d.buffer)); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); });
  const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  const V = superficies(), nM = V.length / 4, bM = buf(V), P = puntos(), nP = P.length / 6, bP = buf(P);
  const [X0, X1, Y0c, Z0, Z1] = [-27, 46, -10.5, -37, 36], bC = buf(new Float32Array([X0, Y0c, 0, 9, X1, Y0c, 0, 9, X1, 28, 0, 9, X0, Y0c, 0, 9, X1, 28, 0, 9, X0, 28, 0, 9, X0, 0, Z0, 10, X1, 0, Z0, 10, X1, 0, Z1, 10, X0, 0, Z0, 10, X1, 0, Z1, 10, X0, 0, Z1, 10]));

  const A = prog(`attribute vec4 a;uniform mat4 M;uniform float cut,alto;varying vec3 p;varying float w;void main(){p=a.xyz;w=a.w;if(w>9.5)p.y=alto;else if(w>8.5)p.z=cut;gl_Position=M*vec4(p,1.);}`,
    COMUN + `varying vec3 p;varying float w;uniform float corte;void main(){if(w<8.&&p.y<corte)discard;float k=floor(w+.5);if(w>8.5){if(p.y>max(grow,.1)||(w<9.5&&p.y>alto)||(w>9.5&&p.z>cut)||!sol(p))discard;gl_FragColor=vec4(vec3(inv),1.);return;}
    if(p.z>cut||p.y>alto||(p.y>grow&&k!=4.))discard;vec4 a=texture2D(m1,uvp(p)),b=texture2D(m2,uvp(p));if(k==1.&&p.y>H(p))discard;if((k==2.||k==7.)&&b.r>.5)discard;if((k==3.||k==5.||k==7.)&&a.r<.5)discard;if(k==8.&&b.g<.5)discard;if(k==3.&&p.y>H(p))discard;gl_FragColor=vec4(vec3(1.-inv),1.);}`);
  const B = prog(`attribute vec4 a;attribute vec2 b;uniform mat4 M;uniform vec3 v,mo;uniform vec2 fo;uniform float pz,cut,alto,t,inv,hot;varying float o;
    uniform float reb;void main(){vec3 p=a.xyz;float r=b.x,k=b.y;float d=k>2.5?r*.5:max(0.,p.y)/28.*2.2+r*.5;float e=clamp((t-d)/.9,0.,1.);e=1.-pow(1.-e,3.);
    p+=(1.-e)*vec3(sin(r*91.)*9.,10.+r*14.,cos(r*57.)*9.);o=smoothstep(0.,.25,e);if(a.z>cut||a.y>alto+.01)o=0.;if(k>1.5&&k<2.5)o*=.35+.65*inv;if(k>3.5)o*=(1.-inv)*step(90.,cut)*step(90.,alto);
    if(reb>0.&&!(k>.5&&k<1.5)&&(reb>=1.||a.y<-9.0+reb*38.70-1.6))o=0.;vec4 q=M*vec4(p,1.);vec2 s=q.xy/q.w*v.xy*.5;vec2 dd=s-mo.xy;float l=length(dd)+.01;float f=max(0.,1.-l/mo.z)*hot;s+=dd/l*f*f*mo.z*(.35+r*.5);q.xy=s/v.xy*2.*q.w;
    q.z=q.w*(fo.y-pz/(q.w*.993-.04));gl_Position=q;gl_PointSize=min(15.,a.w*fo.x/q.w)*v.z+.7;}`,
    `precision highp float;uniform float inv;varying float o;void main(){float r=length(gl_PointCoord-.5)*2.;float a=o*(1.-smoothstep(.7,1.,r));if(a<.01)discard;gl_FragColor=vec4(vec3(inv),a);}`);

  // camino para entrar: desde la plaza, por debajo del edificio y hasta el pie de la escalera
  const via = R([[1180, 1010], [860, 850], [690, 700], [590, 575], [520, 549], [462, 547]]), largo = [0]; for (let i = 1; i < via.length; i++) largo.push(largo[i - 1] + Math.hypot(via[i][0] - via[i - 1][0], via[i][1] - via[i - 1][1]));
  const enVia = f => { const L = f * largo[largo.length - 1]; let i = 1; while (i < via.length - 1 && largo[i] < L) i++; const g = (L - largo[i - 1]) / (largo[i] - largo[i - 1]); return [via[i - 1][0] + (via[i][0] - via[i - 1][0]) * g, via[i - 1][1] + (via[i][1] - via[i - 1][1]) * g]; };
  const LEJOS = 99, CORTE = 6.7;
  let W = 1, H = 1, dpr = 1, modo = "out", t = calm ? 99 : 0, cut = 31, cutTo = 31, alto = 28.5, altoTo = 28.5, pie = null, sale = 0, desde = null, invV = 0, andar = 0, gira = 0, lado = 0, pl = 0, sc = 0, yaw = .3, yawTo = null, pit = .13, pitTo = null, vy = .0022, en = 0, enTo = 0, mxp = -9e3, myp = -9e3, hot = 0, zoom = 1, zoomTo = 1, vis = false, run = false, last = 0, re = 0, dn = 0;
  const size = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); };
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[i * 4 + j] += a[k * 4 + j] * b[i * 4 + k]; return o; };
  const ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, vuelta = a => ((a + Math.PI) % 6.28319 + 6.28319) % 6.28319 - Math.PI;
  const paseo = f => { const [x, z] = enVia(f), a = enVia(Math.max(0, f - .06)), b = enVia(Math.min(1, f + .06)); return { x, z, y: Math.atan2(a[0] - b[0], a[1] - b[1]), i: .06, h: 1.6 }; };
  const camara = () => {
    const mo = W < 700, fov = mo ? 30 : 26, ver = (mo ? Math.max(44, 52 * H / W) : 50) * (1 - pl) + (mo ? Math.max(66, 66 * H / W) : 84) * pl, dist = ver / 2 / Math.tan(fov * Math.PI / 360) / zoom, cx = 5 * (1 - sc) + 3 * sc, mira = (6.5 - 2 * sc) * (1 - pl), lat = 9 * pl;
    let P0 = [cx + Math.sin(yaw) * Math.cos(pit) * dist, mira + Math.sin(pit) * dist, Math.cos(yaw) * Math.cos(pit) * dist + lat], Y0 = yaw, I0 = -pit, F = fov;
    const c = pie || (sale > 0 ? desde : en > 0 ? paseo(ss((en - .15) / .85)) : null), e = pie ? 1 : sale > 0 ? ss(sale) : ss(en / .45);
    if (c) { const D = vuelta(c.y - Y0); P0 = P0.map((v, i) => v + ([c.x, c.h, c.z][i] - v) * e); Y0 += D * e; I0 += (c.i - I0) * e; F += ((mo ? 78 : 64) - F) * e; }
    const cy = Math.cos(Y0), sy = Math.sin(Y0), cp = Math.cos(I0), sp = Math.sin(I0), r = [cy, 0, -sy], f = [-sy * cp, sp, -cy * cp], u = [sy * sp, cp, cy * sp], tr = v => -(v[0] * P0[0] + v[1] * P0[1] + v[2] * P0[2]);
    const fy = 1 / Math.tan(F * Math.PI / 360), n = c ? .12 : 12, fa = 420, V4 = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, tr(r), tr(u), -tr(f), 1], Pj = [fy * H / W, 0, 0, 0, 0, fy, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0];
    return { M: mul(Pj, V4), foc: fy * H / 2, a: -Pj[10], b: -Pj[14], P0 };
  };

  // ---------- caminar: plaza (p), escalera (s) y vestibulo (l) ----------
  const CUERPO = R([[232, 500], [262, 446], [305, 434], [384, 448], [384, 502], [330, 506], [330, 524], [398, 524], [398, 571], [290, 571], [246, 548]]), TODO = R([[-60, -100], [1230, -100], [1230, 1130], [-60, 1130]]);
  const ok = (n, x, z) => { for (let a = 0; a < 8; a++) { const X = x + .38 * Math.cos(a * .7854), Z = z + .38 * Math.sin(a * .7854); if (NUC.some(q => dentroP(q, X, Z))) return false; if (n === "l" ? !dentroP(INT, X, Z) || dentroP(BOCA, X, Z) : !dentroP(TODO, X, Z) || dentroP(CUERPO, X, Z) || dentroP(MED, X, Z) || X < -14.6) return false; } return true; };
  const caminar = dt => {
    pie.vy = (pie.vy || 0) + (andar - (pie.vy || 0)) * Math.min(1, dt * 7); pie.y -= gira * dt * 1.5; if (andar || lado) { pie.i += ((pie.n === "s" ? .1 : .05) - pie.i) * Math.min(1, dt * 1.6); sec.classList.add("anda"); }
    const v = (pie.n === "s" ? 2 : 3.4) * dt, dx = (-Math.sin(pie.y) * pie.vy + Math.cos(pie.y) * lado) * v, dz = (-Math.cos(pie.y) * pie.vy - Math.sin(pie.y) * lado) * v, l = Math.hypot(dx, dz);
    if (l > 1e-5) {
      if (pie.n === "s") { // la escalera lleva: se avanza o se devuelve sobre su eje, y la vista la sigue
        const [, , tx, tz] = enE(pie.s), c = (dx * tx + dz * tz) / l, g = c >= -.15 ? 1 : -1; pie.s += g * l * Math.max(.55, Math.abs(c)); pie.w *= 1 - Math.min(1, dt * 1.5);
        if (pie.s <= -.7) { pie.n = "p"; } else if (pie.s >= LE + .7) { pie.n = "l"; }
        const q = Math.max(0, Math.min(LE, pie.s)), [x, z, ax, az2] = enE(q); pie.x = x + (pie.s - q) * ax - az2 * pie.w; pie.z = z + (pie.s - q) * az2 + ax * pie.w; if (Math.abs(pie.vy) > .3 && !lado) { const s2 = g * Math.sign(pie.vy), D = vuelta(Math.atan2(-ax * s2, -az2 * s2) - pie.y); pie.y += D * Math.min(1, dt * 2.4); }
      } else {
        const g = Math.atan2(dz, dx); let x = pie.x, z = pie.z, w = 0, va = false;
        // al pie o al final de la escalera
        const k = pie.n === "p" ? 0 : LE, [ex, ez, tx, tz] = enE(k), s2 = pie.n === "p" ? 1 : -1, a = ((x - ex) * tx + (z - ez) * tz) * s2, b = -(x - ex) * tz + (z - ez) * tx;
        if (a > -1.15 && a < .2 && Math.abs(b) < 1.5 && (dx * tx + dz * tz) * s2 > .35 * l) { pie.w = Math.max(-.95, Math.min(.95, b)); pie.s = k + a * s2; pie.n = "s"; }
        else { for (let h = 0; h < 17 && !va; h++) { w = Math.ceil(h / 2) * (h % 2 ? 1 : -1) * .18; const c = l * Math.cos(w), X = x + Math.cos(g + w) * c, Z = z + Math.sin(g + w) * c; if (ok(pie.n, X, Z)) { pie.x = X; pie.z = Z; va = true; } } if (va && w && pie.vy > 0 && !lado) pie.y -= Math.sign(w) * Math.min(Math.abs(w), 1.1 * dt); }
      }
    }
    const p2 = Math.abs(pie.vy) + Math.abs(lado), base = pie.n === "p" ? 0 : pie.n === "l" ? YL : hE(pie.s); pie.f = (pie.f || 0) + dt * 7 * p2; pie.h = base + 1.6 + (calm ? 0 : Math.sin(pie.f) * .02 * Math.min(1, p2));
  };

  // ---------- el edificio real (live/salon/pagina.js): nace en puntos y se vuelve real capa por capa; si no carga, se queda en puntos ----------
  const R3 = window.MAE3D ? MAE3D(gl, "caixaforum", 56) : null, negro = () => re > .5 && document.documentElement.classList.contains("noche");
  const aReal = dt => { if (!R3) return; const q = R3.listo() && modo !== "fire" && t > 2.7; re = calm || (q && document.documentElement.classList.contains("noche")) ? (q ? 1 : 0) : Math.max(0, Math.min(1, re + (q ? dt / 2.8 : -dt / .7))); sec.classList.toggle("real", re > .5); const d = invV; dn += (d - dn) * Math.min(1, dt * 2.6); if (Math.abs(d - dn) < .004) dn = d; };
  const draw = () => {
    const { M, foc, a: za, b: zb, P0 } = camara(), grow = t > 3.2 ? LEJOS : (t - .75) / 2.2 * 28, un = o => { const u = o.u; gl.useProgram(o.p); gl.uniformMatrix4fv(u.M, false, M); if (u.m1) { gl.uniform1i(u.m1, 0); gl.uniform1i(u.m2, 1); } for (const [n, v] of [["cut", cut > 30.9 ? LEJOS : cut], ["grow", grow], ["alto", alto > 28.4 ? LEJOS : alto], ["inv", (negro() ? 1 : invV * (1 - re))], ["t", t], ["reb", re], ["corte", re > 0 ? -9 + re * 38.70 - 1.6 : -99], ["hot", hot]]) if (u[n]) gl.uniform1f(u[n], v); };
    gl.viewport(0, 0, cv.width, cv.height); const fo = negro() ? (pie ? 1 - 0 : 0) : 1 - (negro() ? 1 : invV * (1 - re)); gl.clearColor(fo, fo, fo, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    un(A); gl.enableVertexAttribArray(0); gl.bindBuffer(gl.ARRAY_BUFFER, bM); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); if (re < 1) gl.drawArrays(gl.TRIANGLES, 0, nM); const o3 = { M, ojo: P0, cut: cut > 30.9 ? 99 : cut, eje: 2, alto: alto > 28.4 ? 99 : alto, re, tope: 28.5, base: -9, hora: .4, noche: 0, dentro: dn, seccion: Math.max(sc, pl), t: calm ? 0 : t, toque: null, vista: [cv.width, cv.height], foc, alt2: H, negro: negro() }; if (R3 && re > 0) { R3.pinta(o3); gl.enableVertexAttribArray(0); un(A); }
    gl.bindBuffer(gl.ARRAY_BUFFER, bC); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); if (cut < 30.9) gl.drawArrays(gl.TRIANGLES, 0, 6); if (alto < 28.4) gl.drawArrays(gl.TRIANGLES, 6, 6);
    un(B); gl.uniform3f(B.u.v, W, H, dpr); gl.uniform3f(B.u.mo, mxp, myp, 70); gl.uniform2f(B.u.fo, foc, za); gl.uniform1f(B.u.pz, zb); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    const lb = gl.getAttribLocation(B.p, "b"); gl.bindBuffer(gl.ARRAY_BUFFER, bP); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(lb); gl.vertexAttribPointer(lb, 2, gl.FLOAT, false, 24, 16); gl.drawArrays(gl.POINTS, 0, nP); gl.disableVertexAttribArray(lb); gl.depthMask(true);
  };
  const paso = dt => {
    const va = (a, b, k, e) => { a += (b - a) * Math.min(1, dt * k); return Math.abs(b - a) < e ? b : a; };
    t += dt; aReal(dt); if (!drag && pitTo !== null) { pit = va(pit, pitTo, 3, .004); if (pit === pitTo) pitTo = null; }
    if (!drag) { if (yawTo !== null) { const D = vuelta(yawTo - yaw); yaw += D * Math.min(1, dt * 3.4); if (Math.abs(D) < .004) yawTo = null; } else if (modo === "out") { yaw += vy; vy += ((calm ? 0 : .0022) - vy) * .03; } else if (modo !== "in") { yaw += vy; vy *= .92; } }
    zoom = va(zoom, zoomTo, 6, .001); cut = va(cut, cutTo, 3, .01); alto = va(alto, altoTo, 3, .01); pl = va(pl, modo === "plan" ? 1 : 0, 3, .001); sc = va(sc, modo === "cut" ? 1 : 0, 3, .001);
    en += Math.max(-dt / 1.6, Math.min(dt / 7, enTo - en)); hot += ((mxp > -8e3 && en === 0 ? 1 : 0) - hot) * .15;
    if (en >= 1 && !pie && modo === "in") pie = { ...paseo(1), n: "p", s: 0, w: 0 }; if (pie) caminar(dt); if (sale > 0) sale = Math.max(0, sale - dt / 1.5);
    const c = pie || (en > .4 ? paseo(ss((en - .15) / .85)) : null), osc = c && dentroP(EDI, c.x, c.z) ? 1 : 0; invV += Math.sign(osc - invV) * Math.min(Math.abs(osc - invV), dt * 3); if (sale > 0 || (!pie && en === 0)) invV = 0;
    if (!tocaBarra) bar.value = Math.round(modo === "plan" ? (28 - alto) / 35 * 100 : (31 - cut) / 58 * 100); sec.classList.toggle("dark", invV > .5); sec.classList.toggle("pie", !!pie);
  };
  const loop = now => { if (!vis || document.hidden) { run = false; return; } const dt = Math.min(.05, (now - last) / 1e3); last = now; if (cv.width !== Math.round(cv.clientWidth * dpr)) size(); paso(dt); draw(); requestAnimationFrame(loop); };
  const wake = () => { if (!run) { run = true; last = performance.now(); requestAnimationFrame(loop); } };

  // ---------- botones, barra, dedos y teclas ----------
  const ir = k => { modo = k; for (const b of btn) b.setAttribute("aria-pressed", b.dataset.m === k); sec.dataset.modo = k; t = Math.max(t, 1); if (k !== "in") { if (pie || en > .15) { desde = pie || paseo(ss((en - .15) / .85)); sale = calm ? 0 : 1; } pie = null; en = 0; } else sale = 0; andar = gira = lado = 0; enTo = k === "in" ? 1 : 0; altoTo = k === "plan" ? 2.4 : 28.5; zoomTo = k === "cut" ? 1.08 : 1; cutTo = k === "cut" ? CORTE : 31; yawTo = k === "cut" ? .3 : k === "in" ? .85 : k === "plan" ? 0 : .3; pitTo = k === "plan" ? 1.4 : k === "cut" ? .1 : .13; if (calm) { en = enTo; cut = cutTo; alto = altoTo; pit = pitTo; yaw = yawTo; } wake(); };
  for (const b of btn) b.addEventListener("click", () => ir(b.dataset.m));
  let tocaBarra = false; bar.addEventListener("input", () => { tocaBarra = true; if (modo === "plan") { altoTo = alto = 28 - bar.value / 100 * 35; return; } if (modo !== "cut") ir("cut"); cutTo = cut = 31 - bar.value / 100 * 58; }); bar.addEventListener("change", () => { tocaBarra = false; });
  const acercar = f => { zoomTo = Math.max(.75, Math.min(3, zoomTo * f)); wake(); }; document.getElementById("cap-mas").onclick = () => acercar(1.3); document.getElementById("cap-menos").onclick = () => acercar(1 / 1.3);
  const dedos = new Map(); let pinza = 0, drag = null; const at = e => { const r = cv.getBoundingClientRect(); mxp = e.clientX - r.left - W / 2; myp = H / 2 - (e.clientY - r.top); };
  cv.addEventListener("pointerdown", e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); pinza = 0; drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); yawTo = pitTo = null; vy = 0; sec.classList.add("ya"); });
  cv.addEventListener("pointermove", e => { if (dedos.has(e.pointerId)) dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 2) { const [a, b] = [...dedos.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinza && !pie) acercar(l / pinza); pinza = l; drag = [e.clientX, e.clientY]; return; } if (e.pointerType === "mouse" && !drag) at(e); else if (e.pointerType === "mouse") mxp = -9e3; if (!drag) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY]; if (pie) { pie.y += dx * .004; pie.i = Math.max(-1.2, Math.min(1.5, pie.i + dy * .004)); } else if (en === 0) { yaw -= dx * .008; vy = -dx * .008; if (e.pointerType === "mouse") pit = Math.max(.02, Math.min(1.45, pit + dy * .005)); } });
  const fin = e => { dedos.delete(e.pointerId); pinza = 0; drag = null; }; for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, fin); cv.addEventListener("pointerleave", () => { mxp = -9e3; });
  cv.addEventListener("webglcontextlost", () => { sec.hidden = true; });
  const TE = { ArrowUp: ["a", 1], w: ["a", 1], ArrowDown: ["a", -1], s: ["a", -1], ArrowLeft: ["g", -1], ArrowRight: ["g", 1], a: ["l", -1], d: ["l", 1] }, pone = (q, v) => { if (q === "a") andar = v; else if (q === "g") gira = v; else lado = v; };
  addEventListener("keydown", e => { const c = TE[e.key]; if (!c || !pie || !vis || e.metaKey || e.ctrlKey || e.altKey || e.target === bar) return; e.preventDefault(); pone(...c); });
  addEventListener("keyup", e => { const c = TE[e.key]; if (c) pone(c[0], 0); }); addEventListener("blur", () => { andar = gira = lado = 0; });
  for (const b of sec.querySelectorAll("[data-p]")) { const [q, v] = b.dataset.p.split(" "); b.addEventListener("pointerdown", e => { e.preventDefault(); b.setPointerCapture(e.pointerId); pone(q, +v); }); for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(n, () => pone(q, 0)); b.addEventListener("contextmenu", e => e.preventDefault()); b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pone(q, +v); } }); b.addEventListener("keyup", () => pone(q, 0)); }
  sec.hidden = false; size(); draw(); addEventListener("resize", () => { size(); draw(); });
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { if (R3) R3.traer(); wake(); } }, { threshold: .15 }).observe(cv);
};
try { start(); } catch (e) { sec.hidden = true; if (e) console.error(e); }
}
