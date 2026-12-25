// Videos musicales de la portada (filtro Musica).
{ // las muestras corren sin sonido solo mientras se ven; al tocar una, el video entero con sonido
  const L = [...document.querySelectorAll(".vid")], D = document.getElementById("cine"), v = D.querySelector("video"); let i = 0;
  const abre = n => { i = (n + L.length) % L.length; v.src = L[i].getAttribute("href"); v.poster = L[i].querySelector("video").dataset.poster; document.getElementById("c-n").textContent = L[i].querySelector("b").textContent; if (!D.open) D.showModal(); v.play().catch(() => {}); };
  if (D.showModal) L.forEach((a, n) => a.addEventListener("click", e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); abre(n); }));
  document.getElementById("c-s").addEventListener("click", () => abre(i + 1)); document.getElementById("c-x").addEventListener("click", () => D.close()); v.addEventListener("ended", () => abre(i + 1));
  D.addEventListener("close", () => { v.pause(); v.removeAttribute("src"); v.load(); L[i].focus(); });
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches) { const o = new IntersectionObserver(E => E.forEach(e => { const m = e.target; if (e.isIntersecting && !D.open) m.play().catch(() => {}); else m.pause(); }), { threshold: .35 }); L.forEach(a => { const m = a.querySelector("video"); m.muted = true; o.observe(m); }); }
  // las imagenes se piden solo cuando la seccion se abre
  const S = document.getElementById("videos"), fotos = () => { if (!S.hidden) L.forEach(a => { const m = a.querySelector("video"); if (!m.poster) m.poster = m.dataset.poster; }); }; new MutationObserver(fotos).observe(S, { attributes: true, attributeFilter: ["hidden"] }); fotos();
}
