// Le compte joueur du studio (facultatif) : garde une copie de la partie sur le serveur, pour changer d'appareil.
// Le jeu marche entièrement sans. Notice : docs/compte-joueur.md du dépôt Studio.
const PB = '../pb/api', CLE = 'la-derniere-braise:compte', JOURNEE = 864e5;
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)); } catch { return null; } };
// { token, id, pseudo, date (du jeton), fiche, marque (de la copie connue), sale (pas encore envoyé), envoi (heure) }
export let compte = lire();
const garder = () => { try { if (compte) localStorage.setItem(CLE, JSON.stringify(compte)); else localStorage.removeItem(CLE); } catch { /* navigation privée */ } };

async function appel(chemin, methode = 'GET', corps) {
  const stop = new AbortController(), min = setTimeout(() => stop.abort(), 12000);
  try {
    const r = await fetch(PB + chemin, { method: methode, cache: 'no-store', signal: stop.signal, headers: { ...(corps ? { 'Content-Type': 'application/json' } : {}), ...(compte?.token ? { Authorization: compte.token } : {}) }, body: corps && JSON.stringify(corps) });
    const d = await r.json().catch(() => ({})); return { code: r.status, ok: r.ok, d };
  } catch { return { code: 0, ok: false, d: {} }; } finally { clearTimeout(min); }
}
const PANNE = 'Le serveur ne répond pas. Il dort la nuit : réessaie plus tard.';

// Renvoient null si tout va bien, sinon la phrase à montrer.
export async function connexion(pseudo, mdp) {
  const r = await appel('/collections/users/auth-with-password', 'POST', { identity: pseudo.trim(), password: mdp });
  if (!r.ok) return r.code === 400 ? 'Pseudo ou mot de passe incorrect.' : r.code === 429 ? 'Trop d’essais. Attends une minute.' : PANNE;
  compte = { token: r.d.token, id: r.d.record.id, pseudo: r.d.record.pseudo, date: Date.now(), fiche: null, marque: null, sale: true, envoi: null }; garder(); return null;
}
export async function inscription(pseudo, mdp) {
  if (!/^[\w-]{3,20}$/.test(pseudo.trim())) return 'Pseudo : 3 à 20 lettres sans accent, chiffres, - ou _.';
  if (mdp.length < 6) return 'Mot de passe : 6 caractères au moins.';
  const r = await appel('/collections/users/records', 'POST', { pseudo: pseudo.trim(), password: mdp, passwordConfirm: mdp });
  if (!r.ok) return r.d?.data?.pseudo ? 'Ce pseudo est déjà pris. Si c’est le tien, connecte-toi.' : r.code === 429 ? 'Trop d’essais. Attends une minute.' : r.code === 400 ? 'Le serveur refuse ce pseudo ou ce mot de passe.' : PANNE;
  return connexion(pseudo, mdp);
}
export function deconnexion() { compte = null; garder(); }
export function salir() { if (compte && !compte.sale) { compte.sale = true; garder(); } }

// La copie du serveur : { fiche } ou { fiche: null } s'il n'y en a pas ; { panne } ou { parti } sinon.
async function lointaine() {
  if (Date.now() - compte.date > JOURNEE) { const r = await appel('/collections/users/auth-refresh', 'POST'); if (!compte) return { parti: true }; if (r.ok) { compte.token = r.d.token; compte.date = Date.now(); garder(); } else if (r.code === 401 || r.code === 403) { deconnexion(); return { parti: true }; } else return { panne: true }; }
  const r = await appel('/collections/braise_parties/records?perPage=1&skipTotal=1'); if (!compte) return { parti: true };
  return r.ok ? { fiche: r.d.items?.[0] || null } : { panne: true };
}
function noter(f) { compte.fiche = f.id; compte.marque = f.marque; compte.envoi = Date.now(); }

// Met l'appareil et le serveur d'accord. `partie()` donne la partie d'ici, ou null.
// Renvoie { ok } | { prendre: partie } | { conflit: fiche } | { panne } | { parti }
let enCours = null;
export const accorder = (partie) => (enCours ||= accord(partie).finally(() => { enCours = null; }));
async function accord(partie) {
  if (!compte) return { parti: true };
  const l = await lointaine(); if (!l.fiche && l.fiche !== null) return l;
  const f = l.fiche, ici = partie();
  if (f && f.marque !== compte.marque) { if (!ici) return { prendre: f }; return compte.sale ? { conflit: f } : { prendre: f }; }
  if (!ici || !compte.sale) return { ok: true };
  return envoyer(ici, f);
}
export async function envoyer(partie, f) {
  if (!compte) return { parti: true };
  const marque = Math.random().toString(36).slice(2, 12).padEnd(10, '0') + Date.now().toString(36), corps = { partie, jour: partie.jour, marque };
  compte.sale = false; garder(); // ce qui change pendant l'envoi repartira au prochain
  const r = f ? await appel(`/collections/braise_parties/records/${f.id}?marque=${encodeURIComponent(f.marque)}`, 'PATCH', corps) : await appel('/collections/braise_parties/records', 'POST', { ...corps, user: compte.id });
  if (!compte) return { parti: true };
  if (!r.ok) { compte.sale = true; garder(); return { panne: true }; }
  noter(r.d); garder(); return { ok: true, envoye: true };
}
export function pris(f) { if (!compte) return; noter(f); compte.sale = false; garder(); }
