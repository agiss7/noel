function lancerEcran() {
  document.body.className = "ecran";
  const app = document.getElementById("app"), ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const neuf = () => ({ code: [...crypto.getRandomValues(new Uint8Array(5))].map(b => ALPHA[b % 32]).join(""), ph: "lobby", qi: 0, t0: 0, J: {}, rep: {}, exclus: [] });
  let S; try { S = JSON.parse(sessionStorage.getItem("noel")); } catch {} S ||= neuf();
  let seq = 0, envoyer = () => {}, dernierEnvoi = 0, muet = false, dernierTic = 0, relais = 0;
  const lien = location.origin + location.pathname + location.search + "#" + S.code;
  const Q = () => QUESTIONS[S.qi], ids = () => Object.keys(S.J), duree = SECONDES_REPONSE * 1000;
  const classement = () => ids().sort((a, b) => S.J[b].score - S.J[a].score);
  const rang = id => 1 + ids().filter(x => S.J[x].score > S.J[id].score).length;

  // --- sons ---
  let ac;
  const son = (f, quand = 0, d = .5, v = .12) => {
    if (muet || !ac) return;
    for (const [m, g] of [[1, 1], [2.76, .35], [5.4, .12]]) {
      const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + quand;
      o.frequency.value = f * m; o.connect(a).connect(ac.destination);
      a.gain.setValueAtTime(v * g, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.start(t); o.stop(t + d);
    }
  };
  // « Vive le vent », mélodie de 1857
  const jingle = () => { let t = 0; for (const [f, d] of [[659, 1], [659, 1], [659, 2], [659, 1], [659, 1], [659, 2], [659, 1], [784, 1], [523, 1.5], [587, .5], [659, 4]]) { son(f, t, .9, .14); t += d * .24; } };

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
    if (ph == "end") jingle();
    dessiner(); publier();
  }
  function suite() {
    if (S.ph == "lobby") { if (ids().length) { S.qi = 0; aller("ask"); } }
    else if (S.ph == "ask") aller("q");
    else if (S.ph == "q") aller("rev");
    else if (S.ph == "rev") aller(S.qi + 1 < QUESTIONS.length ? "board" : "end");
    else if (S.ph == "board") { S.qi++; aller("ask"); }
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
    if (Date.now() - dernierEnvoi > 1500) publier();
  }, 150);

  // --- affichage ---
  const cadeau = (t, i, extra = "") => `<div class="cadeau p${i % 4} ${extra}" data-i="${i}"><i class="ruban v"></i><i class="ruban h"></i>${noeud()}<div class="etiquette"><b>${"ABCDEFGHIJKLMN"[i]}</b><span>${esc(t)}</span></div><div class="votes"></div></div>`;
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
      app.innerHTML = `${guirlande()}<section class="accueil"><div class="gauche"><h1>Qui connaît vraiment la famille ?</h1><p class="combien"></p><div class="arrivants"></div></div>
        <aside class="carte">${noeud()}<div class="qr">${qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true })}</div><p>Scanne avec ton téléphone</p><p class="code">ou tape le code <b>${S.code}</b><br>sur ${esc((location.host + location.pathname).replace(/\/$/, ""))}</p></aside></section>${bouton("Lancer le quiz")}`;
      joueurs();
    } else if (S.ph == "ask") {
      app.innerHTML = `<section class="annonce"><p class="numero">Question ${S.qi + 1} sur ${QUESTIONS.length}</p><h1>${esc(Q().q)}</h1></section>`;
    } else if (S.ph == "q" || S.ph == "rev") {
      const e = Date.now() - S.t0;
      if (S.ph == "q" || !document.querySelector(".question")) app.innerHTML = `<section class="question"><header><h1>${esc(Q().q)}</h1></header><div class="mesure"><div class="sucre"><i style="animation-duration:${duree}ms;animation-delay:-${e}ms"></i></div><b class="secondes"></b></div><div class="paquets ${Q().r.length > 4 ? "noms" : ""}">${Q().r.map((t, i) => cadeau(t, i)).join("")}</div><footer><span class="compteur"></span></footer></section>${bouton("Révéler")}`;
      compteur();
      if (S.ph == "rev") {
        document.querySelector(".question").classList.add("fini");
        document.querySelector(".secondes").textContent = "";
        document.querySelectorAll(".cadeau").forEach(c => {
          const i = +c.dataset.i; c.classList.add(i == Q().ok ? "bon" : "rate");
          c.querySelector(".votes").innerHTML = ids().filter(id => S.rep[id]?.a === i).map(id => `<span title="${esc(S.J[id].nom)}">${perso(S.J[id].av)}<em>${esc(S.J[id].nom)}</em></span>`).join("");
        });
        document.querySelectorAll(".votes").forEach(v => v.classList.toggle("beaucoup", v.children.length > 4));
        const b = ids().filter(id => S.J[id].pts > 0).length;
        document.querySelector(".compteur").textContent = b == 0 ? "Personne. La honte est collective." : b == ids().length ? "Tout le monde a bon !" : `${b} sur ${ids().length} ont bon`;
        document.querySelector("[data-suite]").textContent = S.qi + 1 < QUESTIONS.length ? "Voir le classement" : "Voir le podium";
      }
    } else if (S.ph == "board") {
      app.innerHTML = `${guirlande()}<section class="tableau"><h1>Classement</h1><ol class="${ids().length > 7 ? "deux" : ""}" style="--l:${Math.ceil(ids().length / 2)}">${classement().map(id => `<li><b>${rang(id)}</b>${perso(S.J[id].av)}<span>${esc(S.J[id].nom)}</span>${S.J[id].pts ? `<em>+${S.J[id].pts}</em>` : ""}<strong>${S.J[id].score}</strong></li>`).join("")}</ol></section>${bouton(S.qi + 2 == QUESTIONS.length ? "Dernière question" : "Question suivante")}`;
    } else {
      const c = classement(), marche = (id, p) => id ? `<div class="marche m${p}"><div class="haut">${perso(S.J[id].av)}<span>${esc(S.J[id].nom)}</span></div><div class="bloc p${[0, 0, 2, 3][p]}"><i class="ruban v"></i>${noeud()}<b>${p}</b><small>${S.J[id].score} pts</small></div></div>` : "";
      app.innerHTML = `<section class="final"><h1>${esc(S.J[c[0]].nom)} connaît vraiment la famille</h1><div class="podium">${marche(c[1], 2)}${marche(c[0], 1)}${marche(c[2], 3)}</div><p class="reste">${c.slice(3).map((id, i) => `${i + 4}. ${esc(S.J[id].nom)}`).join("   ")}</p></section><button class="suite" data-rejouer>Rejouer</button>`;
    }
    document.querySelector(".etat")?.remove();
    app.insertAdjacentHTML("beforeend", `<p class="etat"></p>`); etat();
  }
  function etat() { const e = document.querySelector(".etat"); if (e) e.textContent = relais ? "" : "Connexion en cours…"; }
  document.addEventListener("click", ev => {
    ac ||= new AudioContext();
    const b = ev.target.closest("button"); if (!b) return; b.blur();
    if ("suite" in b.dataset) suite();
    if ("rejouer" in b.dataset) { for (const id of ids()) Object.assign(S.J[id], { score: 0, pts: 0 }); S.rep = {}; S.qi = 0; aller("lobby"); }
    if (b.dataset.id) { delete S.J[b.dataset.id]; S.exclus.push(b.dataset.id); b.remove(); joueurs(); publier(); }
  });
  document.addEventListener("keydown", ev => {
    ac ||= new AudioContext();
    if (ev.key == "m") muet = !muet;
    if (ev.key == "f") document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    if ([" ", "Enter", "ArrowRight", "PageDown"].includes(ev.key)) { ev.preventDefault(); if (!ev.repeat) suite(); }
  });
  dessiner(); garderAllume();
  ouvrirSalon(S.code, true, recevoir, n => { relais = n; etat(); if (n) publier(); }).then(f => { envoyer = f; });
}
