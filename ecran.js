function lancerEcran() {
  document.body.className = "ecran";
  const app = document.getElementById("app"), ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const neuf = () => ({ code: [...crypto.getRandomValues(new Uint8Array(5))].map(b => ALPHA[b % 32]).join(""), ph: "lobby", qi: 0, t0: 0, J: {}, rep: {}, exclus: [] });
  let S; try { S = JSON.parse(sessionStorage.getItem("noel")); } catch {} S ||= neuf();
  let seq = 0, envoyer = () => {}, dernierEnvoi = 0, VOLUME = .8, dernierTic = 0, relais = 0;
  const lien = location.origin + location.pathname + location.search + "#" + S.code;
  const Q = () => QUESTIONS[S.qi], ids = () => Object.keys(S.J), duree = SECONDES_REPONSE * 1000;
  const classement = () => ids().sort((a, b) => S.J[b].score - S.J[a].score);
  const rang = id => 1 + ids().filter(x => S.J[x].score > S.J[id].score).length;

  // --- sons ---
  let ac, sortie, volume = 50, avantMuet = 50;
  try { const v = localStorage.getItem("noel-volume"); if (v != null && +v >= 0 && +v <= 100) volume = +v; } catch {}
  const gainVolume = () => 2.8 * (volume / 100) ** 1.5; // 50 = volume d'origine, 100 = presque trois fois plus
  const reglage = document.createElement("div"); reglage.className = "volume";
  const ICONE = v => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>${v == 0 ? `<path d="m17 9.5 5 5m0-5-5 5"/>` : `<path d="M16.5 9a4 4 0 0 1 0 6"/>${v > 50 ? `<path d="M19 6.5a8 8 0 0 1 0 11"/>` : ""}`}</svg>`;
  reglage.innerHTML = `<div class="curseur" id="curseur" hidden><input type="range" min="0" max="100" aria-label="Volume du son"><output></output></div><button class="haut-parleur" aria-label="Régler le volume" aria-expanded="false" aria-controls="curseur"></button>`;
  document.body.append(reglage);
  const curseur = reglage.querySelector(".curseur"), barre = reglage.querySelector("input"), hp = reglage.querySelector("button");
  function reglerVolume(v) {
    volume = Math.round(v); if (volume) avantMuet = volume;
    barre.value = volume; barre.style.setProperty("--v", volume + "%"); reglage.querySelector("output").textContent = volume + " %"; hp.innerHTML = ICONE(volume);
    sortie?.gain.setTargetAtTime(gainVolume(), ac.currentTime, .03);
    try { localStorage.setItem("noel-volume", volume); } catch {}
  }
  function ouvrirVolume(o) { curseur.hidden = !o; hp.setAttribute("aria-expanded", o); }
  barre.oninput = () => reglerVolume(+barre.value);
  barre.onchange = () => barre.blur(); // rend la barre d'espace au quiz
  hp.onclick = () => ouvrirVolume(curseur.hidden);
  reglerVolume(volume);
  const son = (f, quand = 0, d = .5, v = .12) => {
    if (!ac) return;
    for (const [m, g] of [[1, 1], [2.76, .35], [5.4, .12]]) {
      const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + quand;
      o.frequency.value = f * m; o.connect(a).connect(sortie);
      a.gain.setValueAtTime(v * g, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.start(t); o.stop(t + d);
    }
  };
  // Musique de fond : chaque air est programmé juste avant la fin du précédent.
  let fond, iAir = 0, finAir = 0;
  function musique(depuis) {
    if (!ac || ac.state != "running") return;
    if (depuis != null || !fond) {
      const vieux = fond; if (vieux) { vieux.gain.setTargetAtTime(0, ac.currentTime, .15); setTimeout(() => vieux.disconnect(), 1500); }
      fond = ac.createGain(); fond.gain.value = VOLUME; fond.connect(sortie);
      iAir = depuis ?? 0; finAir = ac.currentTime + .3;
    }
    if (finAir - ac.currentTime < 2.5) finAir = jouerAir(ac, fond, AIRS[iAir++ % AIRS.length], Math.max(finAir, ac.currentTime + .1));
  }
  function reveillerSon() {
    if (!ac) {
      ac = new AudioContext(); sortie = ac.createGain(); sortie.gain.value = gainVolume();
      sortie.connect(ac.createDynamicsCompressor()).connect(ac.destination); // évite la saturation à pleine puissance
    }
    ac.resume().then(() => { musique(); etat(); }); }

  // --- réseau ---
  function publier() {
    seq = Math.max(Date.now(), seq + 1); dernierEnvoi = Date.now();
    try { sessionStorage.setItem("noel", JSON.stringify(S)); } catch {}
    const J = {}; for (const id of ids()) { const j = S.J[id]; J[id] = [j.score, S.rep[id]?.a ?? -1, j.pts, rang(id)]; }
    const m = { n: seq, ph: S.ph, qi: S.qi, tot: QUESTIONS.length, J, X: S.exclus };
    if (["ask", "q", "rev"].includes(S.ph)) m.q = Q().q;
    if (["q", "rev"].includes(S.ph)) { m.r = Q().r; m.reste = Math.max(0, duree - (Date.now() - S.t0)); m.duree = duree; }
    if (S.ph == "rev") m.ok = Q().ok;
    envoyer(m);
  }
  function recevoir(m) {
    if (typeof m?.id != "string" || m.id.length > 40 || S.exclus.includes(m.id)) return;
    if (m.t == "join" && !S.J[m.id] && ids().length < 40) {
      const nom = String(m.nom ?? "").trim().slice(0, 14); if (!nom) return;
      S.J[m.id] = { nom, av: PERSOS[m.av] ? m.av : 0, score: 0, pts: 0 };
      son(880 + 60 * (ids().length % 8)); joueurs(); publier();
    } else if (m.t == "rep" && S.ph == "q" && m.qi == S.qi && S.J[m.id] && !S.rep[m.id] && Number.isInteger(m.a) && Q().r[m.a] != null) {
      S.rep[m.id] = { a: m.a, ms: Date.now() - S.t0 };
      son(1320, 0, .25, .06); compteur();
      if (ids().every(i => S.rep[i])) aller("rev"); else publier();
    }
  }

  // --- déroulé ---
  function aller(ph) {
    S.ph = ph; S.t0 = Date.now(); dernierTic = 0;
    if (ph == "ask") { S.rep = {}; son(523); son(784, .15); }
    if (ph == "rev") {
      for (const id of ids()) { const r = S.rep[id], j = S.J[id]; j.pts = r?.a === Q().ok ? 500 + Math.round(500 * Math.max(0, 1 - r.ms / duree)) : 0; j.score += j.pts; }
      [523, 659, 784, 1047].forEach((f, i) => son(f, i * .1, .8));
    }
    if (ph == "end") musique(0);
    dessiner(); publier();
  }
  function suite() {
    if (S.ph == "lobby") { if (ids().length) { S.qi = 0; aller("ask"); } }
    else if (S.ph == "ask") aller("q");
    else if (S.ph == "q") aller("rev");
    else if (S.ph == "rev") { if (S.qi + 1 < QUESTIONS.length) { S.qi++; aller("ask"); } else aller("end"); }
  }
  setInterval(() => {
    const e = Date.now() - S.t0;
    if (S.ph == "ask" && e >= SECONDES_LECTURE * 1000) aller("q");
    if (S.ph == "q") {
      const r = Math.ceil((duree - e) / 1000), s = document.querySelector(".secondes");
      if (s) s.textContent = Math.max(0, r);
      if (r <= 5 && r > 0 && r != dernierTic) { dernierTic = r; son(1047, 0, .12, .08); }
      if (e >= duree) aller("rev");
    }
    if (S.ph == "rev" && e >= SECONDES_REVELATION * 1000) suite();
    musique();
    if (Date.now() - dernierEnvoi > 1500) publier();
  }, 150);

  // --- affichage ---
  const cadeau = (t, i, extra = "") => `<div class="cadeau p${i % 4} ${extra}" data-i="${i}"><i class="ruban v"></i><i class="ruban h"></i>${noeud()}<div class="etiquette"><b>${"ABCDEFGHIJKLMN"[i]}</b><span>${esc(t)}</span></div><div class="votes"></div></div>`;
  const long = t => t.length > 44 ? "long" : "";
  const bouton = t => `<button class="suite" data-suite>${t}</button>`;
  function joueurs() {
    const z = document.querySelector(".arrivants"); if (!z) return;
    const la = new Set([...z.children].map(e => e.dataset.id));
    for (const id of ids()) if (!la.has(id)) z.insertAdjacentHTML("beforeend", `<button class="arrivant" data-id="${esc(id)}" title="Cliquer pour retirer">${perso(S.J[id].av)}<span>${esc(S.J[id].nom)}</span></button>`);
    z.classList.toggle("serre", ids().length > 10);
    const n = ids().length;
    document.querySelector(".combien").textContent = n ? `${n} dans la hotte` : "La hotte est vide, scannez !";
    document.querySelector("[data-suite]").disabled = !n;
  }
  function compteur() { const c = document.querySelector(".compteur"); if (c) c.textContent = `${Object.keys(S.rep).length} / ${ids().length} réponses`; }
  function dessiner() {
    document.body.dataset.ph = S.ph;
    if (S.ph == "lobby") {
      const qr = qrcode(0, "M"); qr.addData(lien); qr.make();
      app.innerHTML = `${guirlande()}<section class="accueil"><div class="gauche"><h1>Petit quiz de Noël</h1><p class="combien"></p><div class="arrivants"></div></div>
        <aside class="carte">${noeud()}<div class="qr">${qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true })}</div><p>Scanne avec ton téléphone</p><p class="code">ou tape le code <b>${S.code}</b><br>sur ${esc((location.host + location.pathname).replace(/\/$/, ""))}</p></aside></section>${traineau()}${bouton("Lancer le quiz")}`;
      joueurs();
    } else if (S.ph == "ask") {
      app.innerHTML = `<section class="annonce"><p class="numero">Question ${S.qi + 1} sur ${QUESTIONS.length}</p><h1 class="${long(Q().q)}">${esc(Q().q)}</h1></section>`;
    } else if (S.ph == "q" || S.ph == "rev") {
      const e = Date.now() - S.t0;
      if (S.ph == "q" || !document.querySelector(".question")) app.innerHTML = `<section class="question"><header><h1 class="${long(Q().q)}">${esc(Q().q)}</h1></header><div class="mesure"><div class="sucre"><i style="animation-duration:${duree}ms;animation-delay:-${e}ms"></i></div><b class="secondes"></b></div><div class="paquets ${Q().r.length > 4 ? "noms" : ""}">${Q().r.map((t, i) => cadeau(t, i)).join("")}</div><footer><span class="compteur"></span></footer></section>${bouton("Révéler")}`;
      compteur();
      if (S.ph == "rev") {
        document.querySelector(".question").classList.add("fini");
        document.querySelector(".secondes").textContent = "";
        document.querySelectorAll(".cadeau").forEach(c => {
          const i = +c.dataset.i; c.classList.add(i == Q().ok ? "bon" : "rate");
          c.querySelector(".votes").innerHTML = ids().filter(id => S.rep[id]?.a === i).map(id => `<i><span>${perso(S.J[id].av)}</span></i>`).join("");
        });
        const b = ids().filter(id => S.J[id].pts > 0).length;
        document.querySelector(".compteur").textContent = b == 0 ? "Personne. La honte est collective." : b == ids().length ? "Tout le monde a bon !" : `${b} sur ${ids().length} ont bon`;
        const b2 = document.querySelector("[data-suite]");
        b2.innerHTML = `<i style="animation-duration:${SECONDES_REVELATION}s;animation-delay:-${e}ms"></i><span>${S.qi + 1 < QUESTIONS.length ? "Question suivante" : "Voir le podium"}</span>`;
        b2.classList.add("retardateur");
      }
    } else {
      const c = classement(), marche = (id, p) => id ? `<div class="marche m${p}"><div class="haut">${perso(S.J[id].av)}<span>${esc(S.J[id].nom)}</span></div><div class="bloc p${[0, 0, 2, 3][p]}"><i class="ruban v"></i>${noeud()}<b>${p}</b><small>${S.J[id].score} pts</small></div></div>` : "";
      app.innerHTML = `<section class="final"><h1>${esc(S.J[c[0]].nom)} gagne le quiz de Noël !</h1><div class="podium">${marche(c[1], 2)}${marche(c[0], 1)}${marche(c[2], 3)}</div>${c.length > 3 ? `<p class="descendre">Descends pour voir la suite ↓</p>` : ""}</section>
        ${c.length > 3 ? `<section class="tableau"><h2>Et les autres…</h2><ol>${c.slice(3).map(id => `<li><b>${rang(id)}</b>${perso(S.J[id].av)}<span>${esc(S.J[id].nom)}</span><strong>${S.J[id].score} pts</strong></li>`).join("")}</ol></section>` : ""}<button class="suite" data-rejouer>Rejouer</button>`;
      scrollTo(0, 0);
    }
    document.querySelector(".etat")?.remove();
    app.insertAdjacentHTML("beforeend", `<p class="etat"></p>`); etat();
  }
  function etat() { const e = document.querySelector(".etat"); if (e) e.textContent = !relais ? "Connexion en cours…" : ac?.state != "running" ? "Clique n'importe où pour lancer la musique" : ""; }
  document.addEventListener("click", ev => {
    reveillerSon();
    if (!ev.target.closest(".volume")) ouvrirVolume(false);
    const b = ev.target.closest("button"); if (!b) return; b.blur();
    if ("suite" in b.dataset) suite();
    if ("rejouer" in b.dataset) { for (const id of ids()) Object.assign(S.J[id], { score: 0, pts: 0 }); S.rep = {}; S.qi = 0; aller("lobby"); }
    if (b.dataset.id) { delete S.J[b.dataset.id]; S.exclus.push(b.dataset.id); b.remove(); joueurs(); publier(); }
  });
  document.addEventListener("keydown", ev => {
    reveillerSon();
    if (ev.target == barre) return;
    if (ev.key == "m") reglerVolume(volume ? 0 : avantMuet);
    if (ev.key == "f") document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    if (S.ph != "end" && [" ", "Enter", "ArrowRight", "PageDown"].includes(ev.key)) { ev.preventDefault(); if (!ev.repeat) suite(); }
  });
  dessiner(); garderAllume();
  ouvrirSalon(S.code, true, recevoir, n => { relais = n; etat(); if (n) publier(); }).then(f => { envoyer = f; });
}
