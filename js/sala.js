// La sala secreta: tres toques en los ojos de Mae. Cada toque baja la luz; con el tercero queda todo negro y el cursor es la linterna.
{
const foto = document.querySelector(".mae-foto"), tapa = document.querySelector(".tapa"), sala = document.querySelector(".sala"), cv = sala.querySelector("canvas"), c = cv.getContext("2d"), caja = sala.querySelector(".sala-cara"), luces = [...sala.querySelectorAll(".luz")];
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, botones = [...foto.querySelectorAll("button")];
let n = 0, L = null, W = 1, H = 1, dpr = 1, mx = null, my = null, t0 = 0, vivo = false, todo = 0, ultimo = 0, foco = null;
const puntos = async () => { const i = new Image(); i.src = sala.dataset.cara; await i.decode(); const w = 760, h = 608, k = document.createElement("canvas"); k.width = w; k.height = h; const x = k.getContext("2d", { willReadFrequently: true }); x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.drawImage(i, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, P = [];
  for (let r = 0; r < h / 4; r++) for (let q = 0; q < w / 4 - 1; q++) { const x0 = q * 4 + (r % 2) * 2; let s = 0; for (let j = 0; j < 4; j++) for (let e = 0; e < 4; e++) s += 255 - d[((r * 4 + j) * w + x0 + e) * 4]; s /= 4080; if (s > .1) P.push([(x0 + 2) / w, (r * 4 + 2) / h, Math.pow(s, .8), Math.random()]); } return P; };
const size = () => { const r = sala.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr; };
const cuadro = now => {
  if (!vivo) return; const s = (now - t0) / 1e3, b = caja.getBoundingClientRect(), o = sala.getBoundingClientRect(), bx = b.left - o.left, by = b.top - o.top;
  if (mx !== null && now - ultimo > 9000 && todo < 1) todo = Math.min(1, todo + .01);
  const x = mx === null ? bx + b.width * (.5 + .34 * Math.sin(s * .9)) : mx, y = mx === null ? by + b.height * (.45 + .36 * Math.sin(s * .57 + 1)) : my, R = Math.max(110, b.width * .27), ax = (x - bx - b.width / 2) / W, ay = (y - by - b.height / 2) / H;
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.fillStyle = "#fff"; const paso = b.width / 190;
  if (L) for (const [u, v, g, r] of L) { const hon = 1 - Math.min(1, Math.hypot(u - .5, (v - .5) * .8) * 2.2), px = bx + u * b.width + ax * hon * 16, py = by + v * b.height + ay * hon * 16, l = Math.hypot(px - x, py - y), k = calm ? 1 : Math.max(Math.max(0, 1 - l / R) ** .7, todo * (.35 + .25 * Math.sin(s * 2 + r * 6.3)), .05 * (r > .7)); if (k < .03) continue; const z = paso * 1.25 * g * (.35 + .75 * k); c.globalAlpha = Math.min(1, k * 1.4); c.beginPath(); c.arc(px, py, z / 2, 0, 6.283); c.fill(); }
  c.globalAlpha = 1; for (const q of luces) q.style.translate = `${ax * 26}px ${ay * 26}px`; requestAnimationFrame(cuadro);
};
const abre = async desde => {
  foco = desde; sala.hidden = false; document.body.style.overflow = "hidden"; size(); vivo = true; t0 = ultimo = performance.now(); mx = null; todo = 0;
  // los ojos viajan de la foto a la sala
  luces.forEach((q, i) => { const a = botones[i].getBoundingClientRect(), b = q.getBoundingClientRect(); if (!calm && a.width) q.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(.8)` }, { transform: "none" }], { duration: 1500, easing: "cubic-bezier(.6,0,.2,1)" }); });
  requestAnimationFrame(cuadro); sala.classList.add("on"); window.maeNoche(true); sala.querySelector("a").focus({ preventScroll: true }); if (!L) L = await puntos().catch(() => []);
};
const cierra = luz => { if (luz) window.maeNoche(false); vivo = false; sala.classList.remove("on"); sala.hidden = true; document.body.style.overflow = ""; n = 0; foto.dataset.n = tapa.dataset.n = 0; dice(); if (foco) foco.focus({ preventScroll: true }); };
// la pista dice que hacer en cada momento; de noche, un toque devuelve la luz
const pista = foto.querySelector(".pista [data-i]"), noche = () => document.documentElement.classList.contains("noche"), dice = () => { const k = noche() ? "no_dia" : ["no_p0", "no_p1", "no_p2", "no_p2"][Math.min(3, n)]; pista.dataset.i = k; pista.textContent = MAE.T[MAE.lang][k]; };
new MutationObserver(dice).observe(document.documentElement, { attributes: true, attributeFilter: ["class", "lang"] }); dice();
for (const b of botones) b.addEventListener("click", () => { if (noche()) { window.maeNoche(false); return; } n++; dice(); foto.dataset.n = tapa.dataset.n = Math.min(3, n); if (n === 3) setTimeout(() => abre(b), calm ? 0 : 450); });
sala.querySelector("button").addEventListener("click", () => cierra(true));
const at = e => { const r = sala.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; ultimo = performance.now(); todo = 0; };
sala.addEventListener("pointermove", at); sala.addEventListener("pointerdown", at);
addEventListener("resize", () => { if (vivo) size(); });
sala.addEventListener("keydown", e => { if (e.key === "Escape") cierra(true); if (e.key === "Tab") { const F = [sala.querySelector("a"), sala.querySelector("button")]; e.preventDefault(); F[document.activeElement === F[0] ? 1 : 0].focus(); } });
addEventListener("pageshow", e => { if (e.persisted && !sala.hidden) cierra(false); });
}
