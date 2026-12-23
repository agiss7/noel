function lancerTelephone(code) {
  document.body.className = "tel";
  const app = document.getElementById("app"), cleStock = "noel-" + code;
  let moi = null; try { moi = JSON.parse(localStorage.getItem(cleStock)); } catch {}
  let av = moi?.av ?? 0, E = null, vu = 0, envoyer = () => {}, choix = null, cle = "", fin = 0;
  const debut = Date.now(), dedans = () => moi && E?.J[moi.id];

  function formulaire() {
    app.innerHTML = `${guirlande()}<form class="entree"><h1>Petit quiz de Noël</h1><label for="nom">Ton prénom</label><input id="nom" maxlength="14" autocomplete="given-name" enterkeyhint="go" required value="${esc(moi?.nom ?? "")}">
      <fieldset><legend>Ton personnage</legend><div class="choix">${PERSOS.map((p, i) => `<label><input type="radio" name="av" value="${i}" ${i == av ? "checked" : ""}>${perso(i)}</label>`).join("")}</div></fieldset><button>Rejoindre</button></form>`;
    app.querySelector("form").onsubmit = e => {
      e.preventDefault();
      const nom = app.querySelector("#nom").value.trim(); if (!nom) return;
      moi = { id: [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16)).join("-"), nom, av: +app.querySelector("[name=av]:checked").value };
      try { localStorage.setItem(cleStock, JSON.stringify(moi)); } catch {}
      garderAllume(); envoyer({ t: "join", ...moi }); dessiner();
    };
  }
  const message = (t, s = "", c = "") => { fondEcran(c); app.innerHTML = `<section class="attente ${c}">${(c == "perdu" ? persoCasse : perso)(moi.av)}<h1>${t}</h1><p>${s}</p></section>`; };
  // Le fond de toute la page change, barres du navigateur comprises.
  function fondEcran(c = "") {
    document.body.dataset.res = c;
    document.querySelector("[name=theme-color]").content = { perdu: "#c4240f", bon: "#1f8a55" }[c] || (document.body.dataset.ph == "lobby" ? "#fff4e0" : "#0b4a38");
  }
  const place = r => r == 1 ? "1er" : r + "e";

  function dessiner() {
    if (moi && E?.X.includes(moi.id)) { moi = null; try { localStorage.removeItem(cleStock); } catch {} cle = ""; }
    const j = dedans(), k = !moi ? "form" : !j ? "entre" : [E.ph, E.qi, j[1], choix?.qi == E.qi ? choix.a : -1].join();
    if (k == cle) return; cle = k;
    document.body.dataset.ph = moi && j ? E.ph : "lobby";
    fondEcran();
    if (!moi) return formulaire();
    if (!j) return message("On te cherche une place…", `Partie ${esc(code)}`);
    const donne = j[1] >= 0 ? j[1] : choix?.qi == E.qi ? choix.a : -1;
    if (E.ph == "lobby") message(`C'est bon, ${esc(moi.nom)} !`, "Garde cette page ouverte et regarde l'écran.");
    else if (E.ph == "ask") app.innerHTML = `<section class="attente"><p>Question ${E.qi + 1} sur ${E.tot}</p><h1>${esc(E.q)}</h1></section>`;
    else if (E.ph == "q" && donne >= 0) message("C'est emballé !", `Ta réponse : ${esc(E.r[donne])}`);
    else if (E.ph == "q") {
      app.innerHTML = `<section class="jeu"><h1>${esc(E.q)}</h1><div class="sucre"><i style="animation-duration:${E.duree}ms;animation-delay:-${E.duree - E.reste}ms"></i></div><div class="boutons ${E.r.length > 4 ? "noms" : ""}">${E.r.map((t, i) => `<button class="p${i % 4}" data-a="${i}"><span><b>${"ABCDEFGHIJKLMN"[i]}</b>${esc(t)}</span></button>`).join("")}</div></section>`;
      app.querySelectorAll("[data-a]").forEach(b => b.onclick = () => { choix = { qi: E.qi, a: +b.dataset.a }; navigator.vibrate?.(30); envoyer({ t: "rep", id: moi.id, ...choix }); dessiner(); });
    }
    else if (E.ph == "rev") j[2] ? message(`+${j[2]} points`, "Bien vu !", "bon") : message(j[1] < 0 ? "Trop tard !" : "Raté !", `C'était : ${esc(E.r[E.ok])}`, "perdu");
    else if (!fin) { message("C'est fini !", "Regarde l'écran, le podium arrive…"); setTimeout(() => { fin = 1; cle = ""; dessiner(); }, 4500); }
    else message(j[3] == 1 ? "Tu as gagné !" : `Tu finis ${place(j[3])}`, `${j[0]} points`, j[3] == 1 ? "bon" : "");
  }
  dessiner();
  ouvrirSalon(code, false, m => {
    if (!(m?.n > (E?.n ?? 0)) || !m.J || !m.X) return;
    E = m; vu = Date.now(); alerte(""); dessiner();
  }).then(f => envoyer = f);
  function alerte(t) { let a = document.querySelector(".alerte"); if (!t) return a?.remove(); if (!a) { a = document.createElement("p"); a.className = "alerte"; a.setAttribute("role", "status"); document.body.append(a); } a.textContent = t; }
  // Tant que l'écran n'a pas confirmé, on renvoie : un message perdu ne bloque personne.
  setInterval(() => {
    const j = dedans();
    if (moi && !j) envoyer({ t: "join", ...moi });
    else if (j && E.ph == "q" && choix?.qi == E.qi && j[1] < 0) envoyer({ t: "rep", id: moi.id, ...choix });
    if (E?.ph == "lobby") { choix = null; fin = 0; }
    if (!vu && Date.now() - debut > 12000) alerte("Aucune partie trouvée avec ce code. L'écran est bien allumé ?");
    else if (vu && Date.now() - vu > 7000) alerte("Connexion perdue, on réessaie…");
  }, 1200);
}
function demanderCode() {
  document.body.className = "tel"; document.body.dataset.ph = "lobby";
  document.getElementById("app").innerHTML = `${guirlande()}<form class="entree"><h1>Petit quiz de Noël</h1><label for="code">Le code affiché à l'écran</label><input id="code" maxlength="5" autocomplete="off" autocapitalize="characters" required><button>C'est parti</button><p>Tu animes ? Ouvre ce lien sur l'ordinateur relié au projecteur.</p></form>`;
  document.querySelector("form").onsubmit = e => { e.preventDefault(); location.hash = document.querySelector("#code").value.trim().toUpperCase(); };
}
