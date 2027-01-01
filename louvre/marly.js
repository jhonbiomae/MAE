// La Cour Marly en puntos: se gira, se corta, se camina y se mueve el sol. Modelo esquematico de MAE Studio (metros).
// Medida real: la cubierta de vidrio (57,05 x 42,61 m). Niveles, fachadas y estatuas son aproximados, vistos en el film.
{
const sec = document.getElementById("marly"), cv = sec.querySelector("canvas"), bar = document.getElementById("cap-cut"), btn = [...sec.querySelectorAll("[data-m]")];
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const gl = cv.getContext("webgl", { alpha: false, antialias: true, premultipliedAlpha: false });

// ---------- medidas: x = ancho, y = alto, z = largo (se entra por +z y se sube hacia -z) ----------
const AX = 20.5, AZ = 28.5, MU = 1.8, Y1 = .9, Y2 = 2.6, Y3 = 4.5, YA = 21.5, RE = 2.05, f1 = v => v.toFixed(3);
const piso = (x, z) => { const a = Math.abs(x); if (z < -12) return Y3; if (z < -9 && a < 5) return Y2 + 1.9 * Math.ceil((-9 - z) / 3 * 12) / 12; if (z < 1) return Y2; if (z < 4.2) return a < 4 ? Y1 : a < 11 ? Y1 + 1.7 * Math.ceil((a - 4) / 7 * 11) / 11 : a < 14 ? Y2 : 0; if (z < 6 && a < 4) return Y1 * Math.ceil((6 - z) / 1.8 * 6) / 6; return 0; };
const techo = (x, z) => { const t = Math.max(0, Math.min(1, (AX - Math.abs(x)) / AX, (AZ - Math.abs(z)) / AX)); return YA + 9.4 * t * (1.45 - .45 * t); };
// pedestales: x, z, medio ancho, medio fondo, base, alto
const PED = []; for (const s of [-1, 1]) PED.push([5.9 * s, 5.8, 1.75, 1.5, 0, 1.95], [9 * s, -7.6, 1.5, 1.9, Y2, 3.3], [7.4 * s, -15, 1.3, 1.6, Y3, 1.5], [7.2 * s, -1.2, 1.35, .85, Y2, .75], [16.6 * s, -1.2, 1.35, .85, Y2, .75], [12.5 * s, 13, .6, .6, 0, 1.25], [12.5 * s, 21, .6, .6, 0, 1.25], [16.5 * s, -19, .6, .6, Y3, 1.1], [3.6 * s, -22, .6, .6, Y3, 1.1]);
const vano = (f, y, L) => { const n = Math.round(L / 5.8), an = L / n, u = Math.abs(((f % an) + an) % an - an / 2), h = y - Y3; // arcos, ventanas y atico; 0 = muro
  if (h > .1 && u < 1.6 && h < 4.2 + Math.sqrt(Math.max(0, 1.6 * 1.6 - u * u))) return 1; if (h > 8.3 && h < 11.7 && u < .85) return 2; if (h > 13.7 && h < 15 && u < .65) return 3; return 0; };

const COMUN = `precision highp float;uniform float cut,alto,grow,inv;
float F(float x,float z){float a=abs(x);if(z<-12.)return 4.5;if(z<-9.&&a<5.)return 2.6+1.9*ceil((-9.-z)*4.)/12.;if(z<1.)return 2.6;if(z<4.2)return a<4.?.9:a<11.?.9+1.7*ceil((a-4.)/7.*11.)/11.:a<14.?2.6:0.;if(z<6.&&a<4.)return .9*ceil((6.-z)/1.8*6.)/6.;return 0.;}
float T(float x,float z){float t=clamp(min((20.5-abs(x))/20.5,(28.5-abs(z))/20.5),0.,1.);return 21.5+9.4*t*(1.45-.45*t);}
bool van(float f,float y,float L,float an){float u=abs(mod(f,an)-an*.5),h=y-4.5;return (h>.1&&u<1.6&&h<4.2+sqrt(max(0.,2.56-u*u)))||(h>8.3&&h<11.7&&u<.85)||(h>13.7&&h<15.&&u<.65);}
bool sol(vec3 p){float a=abs(p.x),b=abs(p.z),y=p.y;if(a<20.5&&b<28.5){if(y<F(p.x,p.z)||abs(y-T(p.x,p.z))<.16)return true;
${PED.map(q => `if(abs(p.x-(${f1(q[0])}))<${f1(q[2])}&&abs(p.z-(${f1(q[1])}))<${f1(q[3])}&&y<${f1(q[4] + q[5])})return true;`).join("")}return false;}
if(a<22.3&&b<30.3){if(y>22.3)return false;if(a>=20.5&&b>=28.5)return true;return a>=20.5?!van(p.z+28.5,y,57.,5.7):!van(p.x+20.5,y,41.,41./7.);}return y<4.4;}`;
const prog = (vs, fs) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } ["a", "b", "n"].forEach((x, i) => gl.bindAttribLocation(p, i, x)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };

// ---------- modelo. superficies w: 0 fija, 1 a 4 los muros (se esconden si se miran desde atras) | puntos: x y z tamano, azar, tipo, normal ----------
// tipo: 0 piedra, 8 marmol, 1 muro, 2 luz de noche, 3 suelo, 5 vidrio, 6 plantas y gente
const V = [], P = [], rnd = Math.random, NO = [0, 0, 0];
const pt = (x, y, z, s, t = 0, n = NO) => P.push(x, y, z, s, rnd(), t, n[0], n[1], n[2]), q = (a, b, c, d, w = 0) => { for (const p of [a, b, c, a, c, d]) V.push(...p, w); };
const linea = (a, b, d, s, t = 5, n = NO) => { const k = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / d)); for (let i = 0; i <= k; i++) { const g = i / k; pt(a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g, a[2] + (b[2] - a[2]) * g, s, t, n); } };
const bloque = (x0, x1, z0, z1, y0, y1, sup = 1, d = .2) => { // caja de piedra; solo se dibuja lo que se ve
  q([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]); q([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]); q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]); q([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]);
  const cara = (L, f, n) => { for (let y = y0 + d / 2, j = 0; y < y1; y += d, j++) for (let e = d * (.25 + .5 * (j % 2)); e < L; e += d) { const [x, z] = f(e); if (Math.abs(x) > AX - .1 || Math.abs(z) > AZ - .1 || y < piso(x + n[0] * .05, z + n[2] * .05)) continue; const hil = Math.floor((y - y0) / .6), ju = (y - y0) % .6 < d || (e + (hil % 2) * .7) % 1.4 < d; pt(x, y, z, ju ? .1 : .062, 0, n); } };
  cara(x1 - x0, e => [x0 + e, z1], [0, 0, 1]); cara(x1 - x0, e => [x0 + e, z0], [0, 0, -1]); cara(z1 - z0, e => [x0, z0 + e], [-1, 0, 0]); cara(z1 - z0, e => [x1, z0 + e], [1, 0, 0]);
  for (const [a, b] of [[[x0, z0], [x1, z0]], [[x0, z1], [x1, z1]], [[x0, z0], [x0, z1]], [[x1, z0], [x1, z1]]]) { const k = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .13); for (let i = 0; i <= k; i++) { const x = a[0] + (b[0] - a[0]) * i / k, z = a[1] + (b[1] - a[1]) * i / k; if (Math.abs(x) < AX - .05 && Math.abs(z) < AZ - .05 && (sup > 1 || Math.min(piso(x + .06, z + .06), piso(x - .06, z - .06), piso(x + .06, z - .06), piso(x - .06, z + .06)) < y1 - .05)) pt(x, y1, z, .085, 5); } }
  if (sup > 1) for (let x = x0 + .1; x < x1; x += .2) for (let z = z0 + .1; z < z1; z += .2) pt(x, y1, z, .06, 0, [0, 1, 0]);
};
// marmol: capsulas con volumen, para que el sol las modele
let TP = 0, M = null; // [x, y, z, giro, escala, espejo]
const lug = p => { const c = Math.cos(M[3]), s = Math.sin(M[3]), x = p[0] * M[4] * M[5], z = p[2] * M[4]; return [M[0] + x * c + z * s, M[1] + p[1] * M[4], M[2] - x * s + z * c]; };
const cap = (A, B, ra, rb = ra) => {
  const a = lug(A), b = lug(B), k = M[4], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), e = L > 1e-4 ? [(b[0] - a[0]) / L, (b[1] - a[1]) / L, (b[2] - a[2]) / L] : [0, 1, 0]; ra *= k; rb *= k;
  const g = Math.abs(e[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let u = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]]; const l = Math.hypot(...u); u = u.map(v => v / l); const v = [e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0]];
  const T = L + ra + rb, sup = s => { let t, r, m; if (s < ra) { m = (s - ra) / ra; t = m * ra; r = ra * Math.sqrt(Math.max(0, 1 - m * m)); } else if (s > ra + L) { m = (s - ra - L) / rb; t = L + m * rb; r = rb * Math.sqrt(Math.max(0, 1 - m * m)); } else { m = 0; t = s - ra; r = ra + (rb - ra) * t / L; } return [t, r, m]; };
  const en = (s, w, f = 1) => { const [t, r, m] = sup(s), c = Math.cos(w) * r * f, d = Math.sin(w) * r * f, h = Math.sqrt(1 - m * m); return [[0, 1, 2].map(i => a[i] + e[i] * t + u[i] * c + v[i] * d), [0, 1, 2].map(i => e[i] * m + (u[i] * Math.cos(w) + v[i] * Math.sin(w)) * h)]; };
  const S = [.02, .3 * ra, ra, ra + L / 2, ra + L, ra + L + .7 * rb, T - .02]; for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < 7; j++) q(en(S[i], j * .8976, .93)[0], en(S[i], (j + 1) * .8976, .93)[0], en(S[i + 1], (j + 1) * .8976, .93)[0], en(S[i + 1], j * .8976, .93)[0]);
  const n = Math.round(6.28 * (ra + rb) / 2 * T / (TP ? .0035 : .0085)); // mas puntos para la gente, que va de negro
  for (let i = 0; i < n; i++) { const [p, m] = en(T * (i + .5) / n, i * 2.39996); pt(...p, TP ? .075 : .1, TP || 8, m); }
};
const cad = (...L) => { for (let i = 0; i < L.length - 1; i++) cap(L[i].slice(0, 3), L[i + 1].slice(0, 3), L[i][3], L[i + 1][3]); };
const caballo = () => { cad([-.6, 1.3, 0, .43], [.35, 2, 0, .45]); cad([.42, 2.15, 0, .34], [.72, 2.8, 0, .2]); cad([.72, 2.88, 0, .18], [1.16, 2.62, 0, .1]); cap([.66, 3.08, .07], [.68, 3.18, .08], .04); cap([.66, 3.08, -.07], [.68, 3.18, -.08], .04);
  for (let i = 0; i < 5; i++) cap([.2 + i * .1, 2.35 + i * .16, 0], [.02 + i * .1, 2.5 + i * .17, .1 * (i % 2 ? 1 : -1)], .09, .05); // crin
  for (const s of [-1, 1]) cad([-.62, 1.2, .22 * s, .27], [-.3 - .1 * s, .72, .25 * s, .14], [-.78 - .08 * s, .38, .25 * s, .08], [-.66 - .08 * s, .05, .25 * s, .09]); cad([.45, 1.85, .22, .17], [.98, 1.92, .24, .1], [.98, 1.42, .24, .06], [.86, 1.3, .24, .07]); cad([.45, 1.8, -.22, .17], [.9, 1.55, -.24, .1], [.68, 1.15, -.24, .06], [.56, 1.1, -.24, .07]); cad([-.95, 1.5, 0, .1], [-1.28, 1.1, 0, .15], [-1.2, .35, .08, .07]); };
const palafrenero = () => { cad([.35, 0, .68, .09], [.62, .5, .66, .1], [.62, 1, .62, .14]); cad([1.25, .02, .6, .08], [1, .55, .62, .1], [.66, 1, .6, .14]); cad([.64, 1.05, .6, .17], [.74, 1.55, .58, .21]); cap([.8, 1.9, .56], [.82, 1.96, .56], .13); cad([.72, 1.62, .42, .09], [.92, 2.02, .32, .07], [1.02, 2.42, .16, .06]); cad([.8, 1.6, .74, .09], [1.18, 1.72, .7, .07], [1.3, 2.1, .5, .05]); cad([-.25, .1, .1, .4], [.05, .6, 0, .3], [0, 1, 0, .18]); cap([-.9, .05, 0], [1.1, .05, .3], .2); };
const alado = () => { caballo(); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) cad([.1, 2.05 - i * .04, .4 * s, .11], [-.45 - i * .1, 2.75 - i * .3, .62 * s, .1], [-1.05 - i * .02, 3 - i * .42, .72 * s, .04]); cad([-.12, 2.3, 0, .19], [-.05, 2.85, 0, .19]); cap([.02, 3.16, 0], [.03, 3.22, 0], .13); for (const s of [-1, 1]) cad([-.05, 2.3, .15 * s, .14], [.28, 1.95, .46 * s, .1], [.05, 1.5, .5 * s, .07]); cad([0, 2.8, .16, .08], [.3, 2.95, .3, .06], [.38, 3.2, .2, .05]); cap([.15, 3.18, .1], [.85, 3.35, .25], .025, .07); cad([0, 2.8, -.16, .08], [.3, 2.5, -.2, .06]); cad([-.4, .15, 0, .45], [.1, .7, 0, .33], [0, 1.05, 0, .2]); };
const rio = () => { cad([-1.5, .15, 0, .28], [0, .2, 0, .34], [1, .18, 0, .3]); cad([-.35, .62, 0, .27], [.12, .9, 0, .25], [.4, 1.3, 0, .29]); cap([.5, 1.72, .04], [.52, 1.8, .04], .17); cap([.6, 1.6, .1], [.66, 1.42, .14], .11, .06); cad([-.35, .6, .14, .2], [-1, 1, .18, .13], [-1.35, .45, .2, .08], [-1.55, .4, .24, .07]); cad([-.35, .55, -.12, .19], [-1.1, .6, -.1, .12], [-1.75, .42, -.05, .07]); cad([.52, 1.45, -.22, .1], [.95, 1.05, -.28, .08], [1.1, .8, -.05, .07]); cad([.4, 1.42, .26, .1], [.1, 1.02, .42, .08], [-.3, .95, .36, .06]); cap([1, .5, .1], [1.35, .42, .3], .24, .15); cad([-.75, .55, .5, .13], [-.7, .95, .5, .12]); cap([-.68, 1.2, .5], [-.68, 1.22, .5], .11); cad([-.7, .95, .4, .05], [-.4, 1.15, .4, .04]); };
const figura = (c = 0) => { cad([.08, 0, .06, .09], [.1, .5, .08, .1], [0, 1, .02, .15]); cad([-.2 - c * .5, c * .35, -.1, .08], [-.04 - c * .22, .52, -.06, .1], [-.02, 1, -.04, .15]); cad([0, 1.02, 0, .17], [.03 + c * .15, 1.48, 0, .19]); cap([.05 + c * .24, 1.79, .02], [.05 + c * .24, 1.85, .02], .12); cad([.03 + c * .15, 1.52, .2, .07], [.12 + c * .35, 1.25 + c * .3, .34, .06], [.28 + c * .55, 1.5 + c * .1, .3, .05]); cad([.03 + c * .15, 1.52, -.2, .07], [-.08 - c * .2, 1.2, -.32, .06], [.02 - c * .4, .95 + c * .2, -.3, .05]); cad([-.12, 1.1, -.12, .12], [-.24 - c * .3, .6, -.16, .13], [-.22 - c * .3, .1, -.14, .1]); cap([-.05, .04, 0], [.05, .04, 0], .24); };

const construir = () => {
  // terrazas y escaleras
  q([-AX, 0, -AZ], [AX, 0, -AZ], [AX, 0, AZ], [-AX, 0, AZ]); bloque(-AX, AX, -AZ, -12, 0, Y3); bloque(-AX, AX, -12, 1, 0, Y2); bloque(-4, 4, 1, 4.2, 0, Y1);
  for (let i = 0; i < 12; i++) bloque(-5, 5, -9 - (i + 1) / 4, -9 - i / 4, Y2, Y2 + 1.9 * (i + 1) / 12); for (let i = 0; i < 6; i++) bloque(-4, 4, 6 - .3 * (i + 1), 6 - .3 * i, 0, Y1 * (i + 1) / 6);
  for (const s of [-1, 1]) { for (let i = 0; i < 11; i++) { const a = 4 + 7 * i / 11, b = 4 + 7 * (i + 1) / 11; bloque(Math.min(a * s, b * s), Math.max(a * s, b * s), 1, 4.2, 0, Y1 + 1.7 * (i + 1) / 11); } bloque(Math.min(11 * s, 14 * s), Math.max(11 * s, 14 * s), 1, 4.2, 0, Y2); }
  for (const [x, z, a, b, y, h] of PED) bloque(x - a, x + a, z - b, z + b, y, y + h, 2, .17);
  for (let x = -AX + .15, i = 0; x < AX; x += .29, i++) for (let z = -AZ + .15; z < AZ; z += .29) { const X = x + rnd() * .06, Z = z + (i % 2) * .14 + rnd() * .06; pt(X, piso(X, Z) + .01, Z, .085, 3, [0, 1, 0]); }
  // fachadas
  [[2 * AX, f => [-AX + f, -AZ], [0, 0, 1]], [2 * AX, f => [-AX + f, AZ], [0, 0, -1]], [2 * AZ, f => [-AX, -AZ + f], [1, 0, 0]], [2 * AZ, f => [AX, -AZ + f], [-1, 0, 0]]].forEach(([L, g, n], w) => {
    const a = g(0), b = g(L); q([a[0], -.1, a[1]], [b[0], -.1, b[1]], [b[0], YA, b[1]], [a[0], YA, a[1]], w + 1); const an = L / Math.round(L / 5.8);
    for (let y = .12, j = 0; y < YA; y += .23, j++) for (let f = .12 + .12 * (j % 2); f < L; f += .24) {
      const [x, z] = g(f), h = y - Y3, u = Math.abs(f % an - an / 2), c = vano(f, y, L), X = x + n[0] * .3, Z = z + n[2] * .3; if (y < piso(X, Z)) continue; let s = .07;
      if (c) { const pl = c === 1 ? u < .12 || Math.abs(h - 4.2) < .13 || Math.abs(u - .85) < .1 : c === 2 ? u < .09 || Math.abs(h - 9.4) < .1 || Math.abs(h - 10.6) < .1 : u < .08; pt(x, y, z, pl ? .07 : .23, 7, n); continue; }
      const r = Math.hypot(u, Math.max(0, h - 4.2)); if (h > 0 && h < 6.4 && r > 1.6 && r < 2.05) s = .12; else if (u > an / 2 - .42 && h > 0 && h < 6.4) s = .1; // arco y pilastra
      if (h > 6.6 && h < 7.3 || h > 12.9 && h < 13.2 || h > 16) s = .15; if (h > 8 && h < 12 && u > .85 && u < 1.15) s = .13; if (h > 12 && h < 12.7 && u < 1.35 - (h - 12) * 1.2) s = .16; if (h > 13.4 && h < 15.3 && u < .95) s = .12; if (h < 0 && y % .69 < .22) s = .11;
      pt(x, y, z, s, 1, n);
    }
    for (let f = an; f < L - 1; f += an) { const [x, z] = g(f), X = x + n[0] * .5, Z = z + n[2] * .5; for (let i = 0; i < 26; i++) pt(X + (rnd() - .5) * .3, Y3 + 3.6 + rnd() * .5, Z + (rnd() - .5) * .3, .09, 2); } // faroles
    linea([a[0], YA, a[1]], [b[0], YA, b[1]], .16, .16);
  });
  // cielo de vidrio
  for (let x = -AX; x < AX + .1; x += RE / 2) { const g = Math.round(x / RE * 2) % 2; for (let z = -AZ; z <= AZ; z += g ? .5 : .3) pt(x, techo(x, z), z, g ? .07 : .11, 5); }
  for (let i = -13; i <= 13; i += .5) { const z = i * RE, g = i % 1; for (let x = -AX; x <= AX; x += g ? .5 : .3) pt(x, techo(x, z), z, g ? .07 : .12, 5); if (!g && i % 2 === 0 && Math.abs(z) < 16) for (let x = -AX; x <= AX; x += .34) { const t = 1 - (x / AX) ** 2; pt(x, techo(x, z) - 1.7 * t, z, .07, 5); } }
  linea([0, techo(0, 0), -AZ + AX], [0, techo(0, 0), AZ - AX], .16, .2); for (const s of [-1, 1]) for (const c of [-1, 1]) for (let i = 0; i <= 150; i++) { const x = AX * i / 150; pt(s * x, techo(x, AZ - AX + x), c * (AZ - AX + x), .19, 5); }
  // estatuas
  const pon = (i, giro, e, f, m = 1, a) => { const p = PED[i]; M = [p[0], p[4] + p[5], p[1], giro, e, m]; f(a); };
  for (const k of [0, 1]) { const o = k * 9, s = k ? 1 : -1; pon(o, 0, 1.12, rio, -s); pon(o + 1, s * -.5, 1.05, () => { caballo(); palafrenero(); }, -s); pon(o + 2, s * -.6, .98, alado, -s); pon(o + 3, 0, .82, rio, s); pon(o + 4, 0, .82, rio, -s); pon(o + 5, k ? 2.6 : .5, 1, figura, 1, .1); pon(o + 6, k ? 2.8 : .3, 1, figura, 1, .1); pon(o + 7, 0, .8, figura, 1, 1); pon(o + 8, 0, .8, figura, 1, 1); /* los cuatro corredores: Hipomenes y Atalanta, Apolo y Dafne */ }
  // arboles
  for (const [x, z] of [[-12, -3.2], [12, -3.2], [-17.5, -10], [17.5, -10], [-13, -24], [13, -24]]) { const y = piso(x, z); bloque(x - .45, x + .45, z - .45, z + .45, y, y + .7, 2, .15); linea([x, y + .7, z], [x, y + 1.7, z], .06, .1, 9); for (let i = 0; i < 520; i++) { const a = rnd() * 6.28, b = Math.acos(2 * rnd() - 1), r = 1.15 * Math.pow(rnd(), .4) * (1 + .15 * Math.sin(a * 5)); pt(x + r * Math.sin(b) * Math.cos(a), y + 2.7 + r * 1.15 * Math.cos(b), z + r * Math.sin(b) * Math.sin(a), .09 + rnd() * .07, 9); } }
  // gente, y Mae
  const gente = (x, z, mae) => { const g = mae ? 0 : rnd() * 6.28; M = [x, piso(x, z), z, g, mae ? 1 : .92 + rnd() * .1, 1]; TP = 6; for (const o of [-1, 1]) { cad([.11 * o, .04, .03, .07], [.1 * o, .5, 0, .08], [.09 * o, .9, 0, .11]); if (!mae || o > 0) cad([.2 * o, 1.4, 0, .06], [.27 * o, 1.1, .02, .055], [.25 * o, .85, .08, .045]); } cad([0, .95, 0, .15], [0, 1.4, 0, .17]); cap([0, 1.63, 0], [0, 1.7, 0], .105);
    if (mae) { for (const o of [-1, 1]) { cad([.05 * o, 1.8, 0, .035], [.09 * o, 2.05, 0, .045], [.12 * o, 2.24, 0, .02]); for (let i = 0; i < 6; i++) pt(x + .045 * o, M[1] + 1.68, z + .125, .05, 2); } cad([-.2, 1.4, 0, .06], [-.4, 1.55, .04, .05], [-.38, 1.9, .06, .05]); } TP = 0; };
  gente(1.1, 8.6, 1); for (const [x, z] of [[-9, 16], [-8.4, 16.5], [15, 9], [3, -5], [3.6, -4.6], [-14, -7], [-1.5, -17], [10, -18], [16, 17], [-2, 2.4]]) gente(x, z);
  for (let i = 0; i < 420; i++) { const a = rnd() * 6.283, b = .25 + rnd() * 1.2; pt(Math.cos(a) * Math.cos(b) * 95, 8 + Math.sin(b) * 95, Math.sin(a) * Math.cos(b) * 95, .25 + rnd() * .25, 4); } // estrellas
};

const start = () => {
  if (!gl) throw 0; construir();
  const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return b; };
  const nM = V.length / 4, bM = buf(V), nP = P.length / 9, bP = buf(P), X = 27, Z = 35, bC = buf([0, -1.8, -Z, 9, 0, -1.8, Z, 9, 0, 32, Z, 9, 0, -1.8, -Z, 9, 0, 32, Z, 9, 0, 32, -Z, 9, -X, 0, -Z, 10, X, 0, -Z, 10, X, 0, Z, 10, -X, 0, -Z, 10, X, 0, Z, 10, -X, 0, Z, 10]); V.length = P.length = 0;
  const A = prog(`attribute vec4 a;uniform mat4 M;uniform float cut,alto;varying vec3 p;varying float w;void main(){p=a.xyz;w=a.w;if(w>9.5)p.y=alto;else if(w>8.5)p.x=cut;gl_Position=M*vec4(p,1.);}`,
    COMUN + `uniform vec4 mur;varying vec3 p;varying float w;uniform float corte;void main(){if(w<8.&&p.y<corte)discard;float k=floor(w+.5);if(k>8.5){if(p.y>max(grow,.1)||!sol(p))discard;gl_FragColor=vec4(vec3(inv),1.);return;}
    if(p.x>cut||p.y>alto||p.y>grow)discard;if((k==1.&&mur.x<.5)||(k==2.&&mur.y<.5)||(k==3.&&mur.z<.5)||(k==4.&&mur.w<.5))discard;gl_FragColor=vec4(vec3(1.-inv),1.);}`);
  const B = prog(`attribute vec4 a;attribute vec2 b;attribute vec3 n;uniform mat4 M;uniform vec3 v,mo,ojo,L;uniform vec2 fo;uniform float pz,cut,alto,t,inv,hot,dia;varying float o;
    uniform float reb;void main(){vec3 p=a.xyz;float r=b.x,k=b.y,s0=a.w;float d=max(0.,min(p.y,32.))/31.*2.2+r*.5;float e=clamp((t-d)/.9,0.,1.);e=1.-pow(1.-e,3.);
    p+=(1.-e)*vec3(sin(r*91.)*9.,10.+r*14.,cos(r*57.)*9.);o=smoothstep(0.,.25,e);if(a.x>cut||a.y>alto+.01)o=0.;if(dot(n,n)>.1&&dot(n,ojo-a.xyz)<0.)o=0.;
    if(k==2.||k==4.)o*=inv*(k==4.?step(90.,cut)*step(90.,alto):1.);
    else if(k<1.5||k==3.||k==8.){vec3 q=a.xyz+L*((26.-a.y)/max(L.y,.12));float ent=abs(q.x)<20.5&&abs(q.z)<28.5?1.:0.;vec2 g=abs(fract(q.xz/2.05+.5)-.5)*2.05;float li=ent*smoothstep(.1,.24,min(g.x,g.y))*max(0.,dot(n,L))*dia;
      float som=k==3.?mix(1.75,.5,min(1.,li*1.5)):mix(k<.5?1.75:1.5,k<.5?.45:.75,min(1.,li*1.25));float luna=.45+.75*max(0.,dot(n,normalize(vec3(-.4,.8,.45))));
      if(k==8.){float bor=1.-abs(dot(n,normalize(ojo-a.xyz)));bor*=bor*bor*bor;som=mix(.78,.06,min(1.,li*1.4+(.3+.45*n.y)*dia))+bor*.8;luna=.3+.85*max(0.,dot(n,normalize(vec3(-.4,.8,.45))));}s0*=mix(som,k==3.?.6:luna*1.15,inv);}
    else if(k==7.)s0*=mix(1.,.55,inv);
    if(reb>0.&&!(k==6.)&&(reb>=1.||a.y<0.0+reb*32.20-1.6))o=0.;vec4 q=M*vec4(p,1.);vec2 s=q.xy/q.w*v.xy*.5;vec2 dd=s-mo.xy;float l=length(dd)+.01;float f=max(0.,1.-l/mo.z)*hot;s+=dd/l*f*f*mo.z*(.35+r*.5);q.xy=s/v.xy*2.*q.w;
    q.z=q.w*(fo.y-pz/(q.w-(k==3.?min(.06*q.w+.03,.5):.005*q.w+.03)));gl_Position=q;float px=min(15.,s0*fo.x/q.w);if(k==8.||k==0.)o*=min(1.,px*1.1);gl_PointSize=px*v.z+.7;}`,
    `precision highp float;uniform float inv;varying float o;void main(){float r=length(gl_PointCoord-.5)*2.;float a=o*(1.-smoothstep(.7,1.,r));if(a<.01)discard;gl_FragColor=vec4(vec3(inv),a);}`);

  const LEJOS = 99, INI = { x: 0, z: 22, y: 0, i: .2, h: 1.6 };
  let W = 1, H = 1, dpr = 1, modo = "out", t = calm ? 99 : 0, cut = 24, cutTo = 24, alto = 32, altoTo = 32, pie = null, sale = 0, desde = null, invV = 0, andar = 0, gira = 0, lado = 0, pl = 0, sc = 0, yaw = .5, yawTo = null, pit = .4, pitTo = null, vy = .0022, en = 0, enTo = 0, mxp = -9e3, myp = -9e3, hot = 0, zoom = 1, zoomTo = 1, vis = false, run = false, last = 0, re = 0, dn = 0, hora = .3, horaV = 1, solo = !calm;
  const size = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); };
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[i * 4 + j] += a[k * 4 + j] * b[i * 4 + k]; return o; };
  const ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, vuelta = a => ((a + Math.PI) % 6.28319 + 6.28319) % 6.28319 - Math.PI;
  const camara = () => {
    const mo = W < 700, fov = mo ? 30 : 26, ver = (mo ? Math.max(48, 60 * H / W) : 60) * (1 - pl) + (mo ? Math.max(74, 62 * H / W) : 100) * pl, dist = ver / 2 / Math.tan(fov * Math.PI / 360) / zoom, mira = (5 + 4 * sc) * (1 - pl), lat = 8 * pl;
    let P0 = [Math.sin(yaw) * Math.cos(pit) * dist, mira + Math.sin(pit) * dist, Math.cos(yaw) * Math.cos(pit) * dist + lat], Y0 = yaw, I0 = -pit, F = fov;
    const c = pie || (sale > 0 ? desde : en > 0 ? INI : null), e = pie ? 1 : sale > 0 ? ss(sale) : ss(en);
    if (c) { const D = vuelta(c.y - Y0); P0 = P0.map((v, i) => v + ([c.x, c.h, c.z][i] - v) * e); Y0 += D * e; I0 += (c.i - I0) * e; F += ((mo ? 80 : 68) - F) * e; }
    const cy = Math.cos(Y0), sy = Math.sin(Y0), cp = Math.cos(I0), sp = Math.sin(I0), r = [cy, 0, -sy], f = [-sy * cp, sp, -cy * cp], u = [sy * sp, cp, cy * sp], tr = v => -(v[0] * P0[0] + v[1] * P0[1] + v[2] * P0[2]);
    const fy = 1 / Math.tan(F * Math.PI / 360), n = c ? .12 : 12, fa = 420, V4 = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, tr(r), tr(u), -tr(f), 1], Pj = [fy * H / W, 0, 0, 0, 0, fy, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0];
    return { M: mul(Pj, V4), foc: fy * H / 2, a: -Pj[10], b: -Pj[14], P0 };
  };
  const ok = (x, z, y) => { if (Math.abs(x) > AX - .8 || Math.abs(z) > AZ - .8) return false; for (const [a, b, c, d] of PED) if (Math.abs(x - a) < c + .75 && Math.abs(z - b) < d + .75) return false; for (let i = 0; i < 8; i++) if (Math.abs(piso(x + .28 * Math.cos(i * .7854), z + .28 * Math.sin(i * .7854)) - y) > .62) return false; return true; };
  const caminar = dt => { // se sube y se baja por las escaleras; los bordes altos y los pedestales frenan
    pie.vy = (pie.vy || 0) + (andar - (pie.vy || 0)) * Math.min(1, dt * 7); pie.y -= gira * dt * 1.5; if (andar || lado) { pie.i += (.12 - pie.i) * Math.min(1, dt * 1.2); sec.classList.add("anda"); }
    const v = 3.4 * dt, dx = (-Math.sin(pie.y) * pie.vy + Math.cos(pie.y) * lado) * v, dz = (-Math.cos(pie.y) * pie.vy - Math.sin(pie.y) * lado) * v, l = Math.hypot(dx, dz);
    if (l > 1e-5) { const g = Math.atan2(dz, dx), y = piso(pie.x, pie.z); for (let h = 0; h < 17; h++) { const w = Math.ceil(h / 2) * (h % 2 ? 1 : -1) * .18, c = l * Math.cos(w), x = pie.x + Math.cos(g + w) * c, z = pie.z + Math.sin(g + w) * c; if (ok(x, z, y)) { pie.x = x; pie.z = z; if (w && pie.vy > 0 && !lado) pie.y -= Math.sign(w) * Math.min(Math.abs(w), 1.1 * dt); break; } } }
    const p2 = Math.abs(pie.vy) + Math.abs(lado); pie.b = pie.b === undefined ? 0 : pie.b + (piso(pie.x, pie.z) - pie.b) * Math.min(1, dt * 7); pie.f = (pie.f || 0) + dt * 7 * p2; pie.h = pie.b + 1.6 + (calm ? 0 : Math.sin(pie.f) * .02 * Math.min(1, p2));
  };
  // ---------- tarjetas: al acercarse a una estatua, Mae la presenta (textos en estatuas.js) ----------
  const ficha = sec.querySelector(".ficha"), fq = q => ficha.querySelector(q), pines = sec.querySelector(".pines"), EST = ESTATUAS.map(e => { const p = PED[e.p], b = document.createElement("button"); b.type = "button"; b.hidden = true; b.addEventListener("click", () => muestra(e, true)); pines.append(b); return { ...e, x: p[0], z: p[1], r: Math.max(p[2], p[3]), base: p[4], alto: p[4] + p[5], b }; });
  let actual = null, cerrada = null;
  const idioma = () => (window.MAE && MAE.lang) || "en";
  const pinta = () => { const l = idioma(); for (const e of EST) e.b.setAttribute("aria-label", e[l][0]); if (!actual) return; const [n, a, b] = actual[l]; fq("h3").textContent = n; fq(".f-meta").textContent = actual.a + ", " + actual.y; fq(".f-a").textContent = a; fq(".f-b").textContent = b; const im = fq("img"); im.hidden = !actual.foto; if (actual.foto) { im.src = "estatuas/" + actual.foto; im.alt = n; } ficha.classList.toggle("sin", !actual.foto); fq("img").style.objectPosition = actual.pos || ""; const cr = fq(".f-cred"); cr.textContent = ""; if (actual.foto) { const [au, li, u] = actual.cred, k = document.createElement("a"); k.href = u; k.target = "_blank"; k.rel = "noopener"; k.textContent = li === "PD" ? { es: "dominio público", fr: "domaine public" }[l] || "public domain" : li; cr.append(({ es: "Foto recortada: ", fr: "Photo recadrée : " }[l] || "Cropped photo: ") + au + ", ", k); }; fq(".f-pie > a").href = "https://collections.louvre.fr/ark:/53355/" + actual.id; };
  const muestra = (e, abre) => { cerrada = null; const n = EST.find(x => x.p === e.p); if (n !== actual) { actual = n; ficha.classList.remove("abierta"); pinta(); ficha.scrollTop = 0; } ficha.hidden = false; if (abre) ficha.classList.add("abierta"); };
  const guardaF = () => { cerrada = actual; actual = null; ficha.hidden = true; ficha.classList.remove("abierta"); };
  fq(".f-x").addEventListener("click", guardaF); fq(".f-mas").addEventListener("click", () => { ficha.classList.add("abierta"); ficha.scrollTop = 0; }); ficha.addEventListener("keydown", e => { if (e.key === "Escape") guardaF(); }); document.addEventListener("mae:lang", pinta); pinta();
  const cerca = M => {
    if (!pie) { if (actual) guardaF(); cerrada = null; for (const e of EST) e.b.hidden = true; return; }
    const y = piso(pie.x, pie.z); let mejor = null, nota = 9;
    for (const e of EST) { const dx = e.x - pie.x, dz = e.z - pie.z, l = Math.hypot(dx, dz), d = l - e.r, c = (dx * -Math.sin(pie.y) + dz * -Math.cos(pie.y)) / l, mismo = Math.abs(e.base - y) < 1.2; if (mismo && d < 5.2 && c > .4 && d * (1.6 - c) < nota) { nota = d * (1.6 - c); mejor = e; } if (e === cerrada && (d > 7 || c < 0)) cerrada = null;
      const Y = e.alto + 2.9, w = M[3] * e.x + M[7] * Y + M[11] * e.z + M[15], X = (M[0] * e.x + M[4] * Y + M[8] * e.z + M[12]) / w, Q = (M[1] * e.x + M[5] * Y + M[9] * e.z + M[13]) / w, ve = w > 1 && l < 30 && Math.abs(X) < .97 && Q < .8 && Q > -.6 && e !== actual; e.b.hidden = !ve; if (ve) { e.b.style.transform = `translate(${(X * .5 + .5) * W}px,${(.5 - Q * .5) * H}px)`; e.b.style.setProperty("--k", Math.max(.62, Math.min(1.25, 11 / l)).toFixed(3)); e.b.style.zIndex = Math.round(99 - l); } }
    if (mejor && mejor !== actual && mejor !== cerrada && !ficha.classList.contains("abierta")) muestra(mejor); else if (actual && !ficha.classList.contains("abierta")) { const l = Math.hypot(actual.x - pie.x, actual.z - pie.z) - actual.r; if (l > 6.5) { actual = null; ficha.hidden = true; } }
    if (ficha.classList.contains("abierta") && (andar || lado)) ficha.classList.remove("abierta");
  };
  // ---------- el edificio real (live/salon/pagina.js): nace en puntos y se vuelve real capa por capa; si no carga, se queda en puntos ----------
  const R3 = window.MAE3D ? MAE3D(gl, "louvre", 56) : null, negro = () => re > .5 && document.documentElement.classList.contains("noche");
  const aReal = dt => { if (!R3) return; const q = R3.listo() && modo !== "fire" && t > 2.7; re = calm || (q && document.documentElement.classList.contains("noche")) ? (q ? 1 : 0) : Math.max(0, Math.min(1, re + (q ? dt / 2.8 : -dt / .7))); sec.classList.toggle("real", re > .5); const d = 0; dn += (d - dn) * Math.min(1, dt * 2.6); if (Math.abs(d - dn) < .004) dn = d; };
  const draw = () => {
    const { M, foc, a: za, b: zb, P0 } = camara(); cerca(M); const grow = t > 3.2 ? LEJOS : (t - .75) / 2.2 * 31, an = Math.PI * Math.min(1, .06 + hora * 1.04), Ls = [Math.cos(an) * .92, Math.max(.05, Math.sin(an)), .42], ll = Math.hypot(...Ls);
    const un = o => { const u = o.u; gl.useProgram(o.p); gl.uniformMatrix4fv(u.M, false, M); for (const [n, v] of [["cut", cut > 23.9 ? LEJOS : cut], ["grow", grow], ["alto", alto > 31.9 ? LEJOS : alto], ["inv", (negro() ? 1 : invV)], ["t", t], ["reb", re], ["corte", re > 0 ? 0 + re * 32.20 - 1.6 : -99], ["hot", hot], ["dia", Math.min(1, Math.sin(an) * 2.5)]]) if (u[n]) gl.uniform1f(u[n], v); if (u.L) { gl.uniform3f(u.L, ...Ls.map(v => v / ll)); gl.uniform3f(u.ojo, ...P0); } if (u.mur) gl.uniform4f(u.mur, P0[2] > -AZ, P0[2] < AZ, P0[0] > -AX, P0[0] < AX); };
    gl.viewport(0, 0, cv.width, cv.height); const fo = negro() ? (pie ? 1 - invV : 0) : 1 - (negro() ? 1 : invV); gl.clearColor(fo, fo, fo, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    un(A); gl.enableVertexAttribArray(0); gl.bindBuffer(gl.ARRAY_BUFFER, bM); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); if (re < 1) gl.drawArrays(gl.TRIANGLES, 0, nM); const o3 = { M, ojo: P0, cut: cut > 23.9 ? 99 : cut, eje: 0, alto: alto > 31.9 ? 99 : alto, re, tope: 31, base: 0, hora: hora, noche: invV, dentro: dn, seccion: Math.max(sc, pl), t: calm ? 0 : t, toque: null, vista: [cv.width, cv.height], foc, alt2: H, negro: negro() }; if (R3 && re > 0) { R3.pinta(o3); gl.enableVertexAttribArray(0); un(A); }
    gl.bindBuffer(gl.ARRAY_BUFFER, bC); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); if (cut < 23.9) gl.drawArrays(gl.TRIANGLES, 0, 6); if (alto < 31.9) gl.drawArrays(gl.TRIANGLES, 6, 6);
    un(B); gl.uniform3f(B.u.v, W, H, dpr); gl.uniform3f(B.u.mo, mxp, myp, 70); gl.uniform2f(B.u.fo, foc, za); gl.uniform1f(B.u.pz, zb); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.bindBuffer(gl.ARRAY_BUFFER, bP); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 36, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 36, 16); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 36, 24); gl.drawArrays(gl.POINTS, 0, nP); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.depthMask(true);
  };
  const esSol = () => modo === "out" || modo === "in";
  const paso = dt => {
    const va = (a, b, k, e) => { a += (b - a) * Math.min(1, dt * k); return Math.abs(b - a) < e ? b : a; };
    t += dt; aReal(dt); if (!drag && pitTo !== null) { pit = va(pit, pitTo, 3, .004); if (pit === pitTo) pitTo = null; }
    if (!drag) { if (yawTo !== null) { const D = vuelta(yawTo - yaw); yaw += D * Math.min(1, dt * 3.4); if (Math.abs(D) < .004) yawTo = null; } else if (modo === "out") { yaw += vy; vy += ((calm ? 0 : .0016) - vy) * .03; } else if (modo !== "in") { yaw += vy; vy *= .92; } }
    zoom = va(zoom, zoomTo, 6, .001); cut = va(cut, cutTo, 3, .01); alto = va(alto, altoTo, 3, .01); pl = va(pl, modo === "plan" ? 1 : 0, 3, .001); sc = va(sc, modo === "cut" ? 1 : 0, 3, .001);
    en += Math.max(-dt / 1.6, Math.min(dt / 3.6, enTo - en)); hot += ((mxp > -8e3 && en === 0 ? 1 : 0) - hot) * .15;
    if (solo && t > 3) { hora += horaV * dt * .022; if (hora > .72) horaV = -1; if (hora < .14) horaV = 1; } // el sol anda solo hasta que alguien lo toca
    if (en >= 1 && !pie && modo === "in") pie = { ...INI }; if (pie) caminar(dt); if (sale > 0) sale = Math.max(0, sale - dt / 1.5);
    const noche = Math.max(0, Math.min(1, (hora - .86) / .07)); invV = va(invV, noche, 6, .004);
    if (!tocaBarra) bar.value = Math.round((esSol() ? hora : modo === "plan" ? (31 - alto) / 30.5 : (22.5 - cut) / 44) * 100); sec.classList.toggle("dark", invV > .5); sec.classList.toggle("pie", !!pie);
  };
  const loop = now => { if (!vis || document.hidden) { run = false; return; } const dt = Math.min(.05, (now - last) / 1e3); last = now; if (cv.width !== Math.round(cv.clientWidth * dpr)) size(); paso(dt); draw(); requestAnimationFrame(loop); };
  const wake = () => { if (!run) { run = true; last = performance.now(); requestAnimationFrame(loop); } };

  // ---------- botones, barra, dedos y teclas ----------
  const ir = k => { modo = k; for (const b of btn) b.setAttribute("aria-pressed", b.dataset.m === k); sec.dataset.modo = k; t = Math.max(t, 1); if (k !== "in") { if (pie || en > .1) { desde = pie || INI; sale = calm ? 0 : pie ? 1 : en; } pie = null; en = 0; } else sale = 0; andar = gira = lado = 0; enTo = k === "in" ? 1 : 0; altoTo = k === "plan" ? 7.6 : 32; zoomTo = 1; cutTo = k === "cut" ? 0 : 24; yawTo = k === "cut" ? 1.3 : k === "in" || k === "plan" ? 0 : .5; pitTo = k === "plan" ? 1.42 : k === "cut" ? .12 : k === "in" ? .15 : .4; if (calm) { en = enTo; cut = cutTo; alto = altoTo; pit = pitTo; yaw = yawTo; } wake(); };
  for (const b of btn) b.addEventListener("click", () => ir(b.dataset.m));
  let tocaBarra = false; bar.addEventListener("input", () => { tocaBarra = true; const v = bar.value / 100; if (modo === "plan") altoTo = alto = 31 - v * 30.5; else if (modo === "cut") cutTo = cut = 22.5 - v * 44; else { hora = v; solo = false; } }); bar.addEventListener("change", () => { tocaBarra = false; });
  const acercar = f => { zoomTo = Math.max(.75, Math.min(3, zoomTo * f)); wake(); }; document.getElementById("cap-mas").onclick = () => acercar(1.3); document.getElementById("cap-menos").onclick = () => acercar(1 / 1.3);
  const dedos = new Map(); let pinza = 0, drag = null; const at = e => { const r = cv.getBoundingClientRect(); mxp = e.clientX - r.left - W / 2; myp = H / 2 - (e.clientY - r.top); };
  cv.addEventListener("pointerdown", e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); pinza = 0; drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); yawTo = pitTo = null; vy = 0; sec.classList.add("ya"); });
  cv.addEventListener("pointermove", e => { if (dedos.has(e.pointerId)) dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 2) { const [a, b] = [...dedos.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinza && !pie) acercar(l / pinza); pinza = l; drag = [e.clientX, e.clientY]; return; } if (e.pointerType === "mouse" && !drag) at(e); else if (e.pointerType === "mouse") mxp = -9e3; if (!drag) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY]; if (pie) { pie.y += dx * .004; pie.i = Math.max(-1.2, Math.min(1.5, pie.i + dy * .004)); } else if (en === 0) { yaw -= dx * .008; vy = -dx * .008; if (e.pointerType === "mouse") pit = Math.max(.02, Math.min(1.45, pit + dy * .005)); } });
  const fin = e => { dedos.delete(e.pointerId); pinza = 0; drag = null; }; for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, fin); cv.addEventListener("pointerleave", () => { mxp = -9e3; });
  cv.addEventListener("webglcontextlost", () => { sec.hidden = true; });
  const TE = { ArrowUp: ["a", 1], w: ["a", 1], ArrowDown: ["a", -1], s: ["a", -1], ArrowLeft: ["g", -1], ArrowRight: ["g", 1], a: ["l", -1], d: ["l", 1] }, pone = (k, v) => { if (k === "a") andar = v; else if (k === "g") gira = v; else lado = v; };
  addEventListener("keydown", e => { const c = TE[e.key]; if (!c || !pie || !vis || e.metaKey || e.ctrlKey || e.altKey || e.target === bar) return; e.preventDefault(); pone(...c); });
  addEventListener("keyup", e => { const c = TE[e.key]; if (c) pone(c[0], 0); }); addEventListener("blur", () => { andar = gira = lado = 0; });
  for (const b of sec.querySelectorAll("[data-p]")) { const [k, v] = b.dataset.p.split(" "); b.addEventListener("pointerdown", e => { e.preventDefault(); b.setPointerCapture(e.pointerId); pone(k, +v); }); for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(n, () => pone(k, 0)); b.addEventListener("contextmenu", e => e.preventDefault()); b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pone(k, +v); } }); b.addEventListener("keyup", () => pone(k, 0)); }
  sec.hidden = false; size(); draw(); addEventListener("resize", () => { size(); draw(); });
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { if (R3) R3.traer(); wake(); } }, { threshold: .15 }).observe(cv);
};
try { start(); } catch (e) { sec.hidden = true; if (e) console.error(e); }
}
