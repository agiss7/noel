// Les téléphones et l'écran se parlent via deux relais publics en parallèle : si l'un tombe, l'autre suffit.
// Les messages sont chiffrés avec le code de la partie.
// shortcut: relais publics sans garantie de service, prendre un relais à soi si le jeu sert au-delà de la soirée.
const local = ["localhost", "127.0.0.1"].includes(location.hostname);
const RELAIS = local && new URLSearchParams(location.search).get("b")?.split(",") || ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"];

async function ouvrirSalon(code, estEcran, recevoir, surEtat = () => {}) {
  const enc = new TextEncoder(), dec = new TextDecoder();
  const hash = async t => new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(t)));
  const cle = await crypto.subtle.importKey("raw", await hash("cle-noel:" + code), "AES-GCM", false, ["encrypt", "decrypt"]);
  const base = "qn26/" + [...(await hash("salon-noel:" + code)).slice(0, 12)].map(b => b.toString(16).padStart(2, "0")).join("");
  const ecoute = base + (estEcran ? "/j" : "/e"), envoi = base + (estEcran ? "/e" : "/j");
  const clients = RELAIS.map(url => {
    const c = mqtt.connect(url, { reconnectPeriod: 1500, connectTimeout: 8000, keepalive: 20, queueQoSZero: false });
    c.on("connect", () => { c.subscribe(ecoute); etat(); });
    c.on("close", etat);
    c.on("error", () => {});
    c.on("message", async (_, m) => {
      let d;
      try { d = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: m.slice(0, 12) }, cle, m.slice(12)))); }
      catch { return; } // message étranger ou abîmé
      recevoir(d);
    });
    return c;
  });
  function etat() { surEtat(clients.filter(c => c.connected).length); }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) clients.forEach(c => c.connected || c.reconnect()); });
  return async d => {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, cle, enc.encode(JSON.stringify(d))));
    const m = new Uint8Array(12 + ct.length); m.set(iv); m.set(ct, 12);
    clients.forEach(c => c.connected && c.publish(envoi, mqtt.Buffer ? mqtt.Buffer.from(m) : m));
  };
}
async function garderAllume() { try { await navigator.wakeLock.request("screen"); } catch {} }
document.addEventListener("visibilitychange", () => document.hidden || garderAllume());
