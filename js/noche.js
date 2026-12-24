// Modo noche: se enciende en la sala secreta (js/sala.js) y se queda mientras la persona recorre la web.
// Va en el <head>, para que la pagina no parpadee en blanco. En la esquina quedan los ojos de Mae: al tocarlos vuelve la luz.
{
const raiz = document.documentElement, T = { en: "Turn the light back on", es: "Prender la luz", fr: "Rallumer la lumière" };
let on = false; try { on = localStorage.getItem("mae-noche") === "1"; } catch (e) {}
const guarda = v => { try { v ? localStorage.setItem("mae-noche", "1") : localStorage.removeItem("mae-noche"); } catch (e) {} };
let ojos = null;
const pon = () => {
  if (ojos || !document.body) return;
  ojos = document.createElement("button"); ojos.type = "button"; ojos.className = "ojos"; ojos.innerHTML = "<i></i><i></i>"; document.body.append(ojos);
  const nombre = () => { const t = T[raiz.lang] || T.en; ojos.setAttribute("aria-label", t); ojos.title = t; }; nombre(); new MutationObserver(nombre).observe(raiz, { attributes: true, attributeFilter: ["lang"] });
  ojos.addEventListener("click", () => window.maeNoche(false));
  addEventListener("pointermove", e => { if (!ojos) return; const r = ojos.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, l = Math.hypot(x, y) || 1, k = Math.min(1, l / 200) * 5; ojos.style.setProperty("--ox", x / l * k + "px"); ojos.style.setProperty("--oy", y / l * k + "px"); }, { passive: true });
};
window.maeNoche = v => { on = v; guarda(v); raiz.classList.toggle("noche", v); if (v) pon(); else if (ojos) { ojos.remove(); ojos = null; } };
if (on) { raiz.classList.add("noche"); document.addEventListener("DOMContentLoaded", pon); }
addEventListener("pageshow", e => { if (!e.persisted) return; let v = false; try { v = localStorage.getItem("mae-noche") === "1"; } catch (e2) {} if (v !== on) window.maeNoche(v); });
}
