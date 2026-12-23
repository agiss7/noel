// \n dans un texte = aller à la ligne.
// Pour changer une question : q = la question, r = les réponses, ok = numéro de la bonne réponse (on compte à partir de 0).
const SECONDES_LECTURE = 5;
const SECONDES_APRES_VOIX = 2; // pause après la lecture par le père Noël
const SECONDES_REPONSE = 30;
const SECONDES_REVELATION = 10;
const QUESTIONS = [
  { q: "À 21 h, que dit papi ?",
    r: ["Encore un petit dernier", "Qui veut jouer ?", "Au nüf ìns Bett !", "Je fais la vaisselle"], ok: 2, voix: "voix/1.mp3" },
  { q: "Combien de conquêtes papi a-t-il eues avant mamie ?",
    r: ["2, et il jure que c'est tout", "7, une par jour de la semaine", "15, après il a arrêté de compter", "Secret défense, mamie enquête encore"], ok: 3, voix: "voix/2.mp3" },
  { q: "Pourquoi papi ne veut plus monter au Mont Sainte-Odile ?",
    r: ["Les livres volés, c'était lui", "Les virages le rendent malade", "À la cantine, il n'y a que des légumes", "Banni pour somnambulisme"], ok: 0, voix: "voix/3.mp3" },
  { q: "La plus grosse bêtise de Jean-Marc ?",
    r: ["Un grand tatouage « Peace, man »", "Se laisser pousser les cheveux", "Une crête verte", "Une permanente chez la coiffeuse de mamie"], ok: 1, voix: "voix/4.mp3" },
  { q: "Le plus mauvais perdant aux jeux de société ?",
    r: ["Papi", "Mamie", "Francis", "Alain", "Élodie", "Jean-Marc", "Anne-Laure", "Joanne", "Andréa", "Violette", "Basile", "Rose", "Chloé", "Clément"], ok: 5, voix: "voix/5.mp3" },
  { q: "Clément à table, ado ou adulte ?\nMais en fait, il a quel âge ?",
    r: ["17 ans, il fait les blocus avec Basile", "23 ans, il veut une voiture de kéké", "24 ans : pas de voiture, mais un taf qui paie ses voyages", "30 ans, il parle déjà de sa retraite"], ok: 2, voix: "voix/6.mp3" },
  { q: "Basile au volant, on prévoit quoi ?",
    r: ["Un chapelet béni à Lourdes, offert par mamie", "Un casque intégral", "Un testament à jour", "Un sac à vomi par passager"], ok: 0, voix: "voix/7.mp3" },
  { q: "Si Jean-Marc perd ce quiz, il dira quoi ?",
    r: ["Bravo.", "La question était mal posée", "C'est le wifi qui bugue", "J'ai laissé gagner les petits"], ok: 1, voix: "voix/8.mp3" },
  { q: "Quel miracle mamie espère-t-elle toujours voir exaucé en allant à Lourdes ?",
    r: ["Jean-Marc bon perdant", "Papi végétarien la moitié de la semaine", "Un créneau réussi par Basile", "Les 3 : elle y retourne chaque année pour que ça s'exauce"], ok: 3, voix: "voix/9.mp3" },
  { q: "Et aujourd'hui, on fête quoi ?",
    r: ["La grève des lutins", "La journée mondiale des restes", "L'anniv de Jésus, qui n'a pas répondu à l'invite", "Le permis de Basile, avec un peu d'avance"], ok: 2, voix: "voix/10.mp3" },
];
