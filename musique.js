// Fond sonore : quatre airs traditionnels du domaine public, joués en boîte à musique.
// Une note = lettre + (, plus grave | ' plus aigu) + durée en temps. « - » = silence. bas = un accord par mesure.
const AIRS = [
  { nom: "Vive le vent", t: .34, m: 4, oct: 72, bas: "C C C C F C D G C C C C F C G C",
    n: "E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2 E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4" },
  { nom: "Mon beau sapin", t: .56, m: 3, oct: 72, lev: .5, bas: "C C G C C C G C C G G C C C G C",
    n: "G,.5 C.75 C.25 C1.5 D.5 E.75 E.25 E1.5 E.5 D.5 E.5 F1 B,1 D1 C1 -.5 G,.5 C.75 C.25 C1.5 D.5 E.75 E.25 E1.5 E.5 D.5 E.5 F1 B,1 D1 C1 -.5 G.5 G.5 E.5 A1.5 G.5 G.75 F.25 F1.5 F.5 F.5 D.5 G1.5 F.5 F.75 E.25 E1 -.5 G,.5 C.75 C.25 C1.5 D.5 E.75 E.25 E1.5 E.5 D.5 E.5 F1 B,1 D1 C1.5" },
  { nom: "We wish you a merry Christmas", t: .37, m: 3, oct: 72, lev: 1, bas: "C F D G E A d C C G F G C C d C",
    n: "G,1 C1 C.5 D.5 C.5 B,.5 A,1 A,1 A,1 D1 D.5 E.5 D.5 C.5 B,1 G,1 G,1 E1 E.5 F.5 E.5 D.5 C1 A,1 G,.5 G,.5 A,1 D1 B,1 C2 G,1 C1 C1 C1 B,2 B,1 C1 B,1 A,1 G,2 D1 E1 D1 C1 G1 G,1 G,.5 G,.5 A,1 D1 B,1 C3" },
  { nom: "Douce nuit", t: .6, m: 3, oct: 60, bas: "C C C C G G C C F F C C F F C C G G C C C G C C",
    n: "G1.5 A.5 G1 E3 G1.5 A.5 G1 E3 D'2 D'1 B3 C'2 C'1 G3 A2 A1 C'1.5 B.5 A1 G1.5 A.5 G1 E3 A2 A1 C'1.5 B.5 A1 G1.5 A.5 G1 E3 D'2 D'1 F'1.5 D'.5 B1 C'3 E'3 C'1 G1 E1 G1.5 F.5 D1 C6" },
];
const ACCORDS = { C: [48, 64, 67], F: [53, 65, 69], G: [43, 62, 67], D: [50, 66, 69], d: [50, 65, 69], E: [52, 64, 68], A: [45, 64, 69] };
const DEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, hz = n => 440 * 2 ** ((n - 69) / 12);

function clochette(ac, sortie, f, t, d, v) {
  for (const [m, g] of [[1, 1], [2, .28], [3.01, .1]]) {
    const o = ac.createOscillator(), a = ac.createGain();
    o.frequency.value = f * m; o.connect(a).connect(sortie);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v * g, t + .008); a.gain.exponentialRampToValueAtTime(.0001, t + d / Math.sqrt(m));
    o.start(t); o.stop(t + d);
  }
}
// Programme un air entier à partir de t0 et renvoie l'heure de fin.
function jouerAir(ac, sortie, air, t0) {
  let t = t0, temps = 0;
  for (const x of air.n.split(" ")) {
    const [, l, o, d] = x.match(/^([A-G-])([,']?)([\d.]+)$/);
    if (l != "-") clochette(ac, sortie, hz(air.oct + DEMI[l] + (o == "," ? -12 : o ? 12 : 0)), t, Math.max(1, d * air.t * 1.8), .16);
    t += d * air.t; temps += +d;
  }
  air.bas.split(" ").forEach((c, i) => {
    const b = t0 + ((air.lev || 0) + i * air.m) * air.t, [g, ...h] = ACCORDS[c];
    clochette(ac, sortie, hz(g), b, 1.8, .13);
    for (let k = 1; k < air.m; k++) h.forEach(n => clochette(ac, sortie, hz(n - 12 * (air.oct < 72)), b + k * air.t, .7, .035));
  });
  return t + 1.2;
}
