const codeLien = location.hash.slice(1).toUpperCase();
if (/^[A-Z0-9]{5}$/.test(codeLien)) lancerTelephone(codeLien);
else if (matchMedia("(pointer:coarse) and (max-width:900px)").matches) demanderCode();
else { // les réponses ne sont chargées que sur l'ordinateur, jamais sur les téléphones
  const s = document.createElement("script"); s.src = "questions.js"; s.onload = lancerEcran; document.body.append(s);
}
addEventListener("hashchange", () => location.reload());

if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
  const c = document.getElementById("neige"), x = c.getContext("2d");
  const f = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 3.5, v: .03 + Math.random() * .05, p: Math.random() * 6 }));
  let t0 = 0;
  const taille = () => { c.width = innerWidth; c.height = innerHeight; }; taille(); addEventListener("resize", taille);
  requestAnimationFrame(function pas(t) {
    const d = Math.min(.05, (t - t0) / 1000); t0 = t;
    x.clearRect(0, 0, c.width, c.height); x.fillStyle = "#fff";
    for (const n of f) { n.y += n.v * d; if (n.y > 1.02) { n.y = -.02; n.x = Math.random(); } x.globalAlpha = .75; x.beginPath(); x.arc((n.x + Math.sin(t / 1800 + n.p) * .012) * c.width, n.y * c.height, n.r, 0, 7); x.fill(); }
    requestAnimationFrame(pas);
  });
}

// Pas de zoom : Safari ignore la balise viewport, il faut bloquer les gestes un par un.
const stop = e => e.preventDefault(), actif = { passive: false };
for (const g of ["gesturestart", "gesturechange", "gestureend", "dblclick"]) document.addEventListener(g, stop, actif);
document.addEventListener("touchmove", e => { if (e.touches.length > 1) stop(e); }, actif);
addEventListener("wheel", e => { if (e.ctrlKey || e.metaKey) stop(e); }, actif);

// Bloque clic droit et raccourcis d'inspection et de zoom. Dissuasif seulement : le menu du navigateur reste accessible.
document.addEventListener("contextmenu", stop);
addEventListener("keydown", e => {
  const c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (e.key == "F12" || c && ["+", "-", "=", "0", "u", "s"].includes(k) || c && (e.shiftKey || e.altKey) && ["KeyI", "KeyJ", "KeyC", "KeyK", "KeyU"].includes(e.code)) { stop(e); e.stopImmediatePropagation(); }
}, true);
