// Un joueur robot pour vérifier l'équilibre. `adresse` = score moyen à la forge ; `plan` = façon de jouer.
import * as M from '../js/moteur.js';
import { OBJETS, CLIENTS, TAILLE_EQUIPE, TAILLE_GUILDE } from '../js/donnees.js';

export function jouer({ graine, jours = 40, adresse = 0.65, plan = 'mixte', surJour }) {
  const e = M.nouvellePartie(graine), h = { graine: graine * 77 + 5 };
  const suivi = { croc: null, grumbar: null, morts: 0, ventesParJour: [] };
  for (let j = 0; j < jours; j++) {
    const equipeur = plan !== 'vendeur';
    while (e.or > 45 && e.fer < 10 && !M.acheter(e, 'fer'));
    if (e.or >= 16 && e.fer < 4) M.acheter(e, 'fer');
    for (let i = 0; i < 6; i++) {
      const besoin = equipeur && e.heros.find((x) => !x.arme || !x.bouclier);
      const dispo = (t) => M.enReserve(e).filter((p) => p.type === t).length;
      const type = besoin ? (!besoin.arme ? 'epee' : 'bouclier') : ['epee', 'hache', 'bouclier'].sort((a, b) => dispo(a) - dispo(b))[0];
      const score = Math.max(0, Math.min(1, adresse + (M.alea(h) - 0.5) * 0.35));
      if (!M.forger(e, { type, style: 'solide', score, pommeau: 0 })) break;
      if (equipeur) equiperTous(e);
    }
    M.ouvrir(e);
    while (e.clients.length) {
      const c = e.clients[0];
      const l = M.aVendre(e).filter((p) => p.type === c.objet && p.qualite >= CLIENTS[c.type].qmin).sort((a, b) => M.valeur(e, b) - M.valeur(e, a));
      const p = l.find((x) => M.valeur(e, x) <= c.budget) || l.at(-1);
      if (!p) { M.renvoyer(e); continue; }
      const r = M.proposer(e, p.id, 'juste');
      if (r.res === 'marchande') M.accepterContre(e); else if (r.res === 'non') M.renvoyer(e);
    }
    for (const k of ['fourneau', 'enclume', 'reserve']) if (e.or > (M.prixOutil(e, k) ?? 1e9) + 60) M.ameliorer(e, k);
    if (equipeur) {
      while (e.heros.length < Math.min(3, TAILLE_GUILDE) && e.candidats.length && e.or >= M.prixRecrue(e, e.candidats[0]) + (e.heros.length ? 30 : 0)) M.recruter(e, e.candidats[0].id);
      equiperTous(e);
      for (const x of e.heros) { if (x.choixPassif) M.choisirPassif(e, x.id, x.choixPassif[0]); for (const q of ['arme', 'bouclier']) if (x[q] && M.pieceDe(e, x[q]).etat < 55) M.reparer(e, x[q]); }
      const prets = e.heros.filter((x) => !M.blesse(x) && x.arme).sort((a, b) => b.niv - a.niv || b.pv - a.pv).slice(0, TAILLE_EQUIPE).map((x) => x.id);
      let mieux = null;
      if (prets.length) for (const m of M.missions(e)) {
        if (M.empechement(e, m, prets)) continue;
        const s = M.estimer(e, m, prets, 'equilibre', 24), seuil = m.unique ? 0.2 : 0.08;
        if (s.succes > 0.55 && s.mort <= seuil) { const v = m.or[0] + m.rep * 5 + (m.unique ? 200 : 0); if (!mieux || v > mieux.v) mieux = { v, m }; }
      }
      if (mieux) {
        M.partir(e, mieux.m.id, prets, 'equilibre');
        const c = e.expedition; while (!c.fin) M.avancer(c);
        const b = M.terminer(e); suivi.morts += b.morts.length;
        if (b.unique) suivi[b.unique] = e.jour - 1;
        surJour?.(e, b); continue;
      }
    }
    M.passerNuit(e); surJour?.(e, null);
  }
  return { e, suivi };
}
function equiperTous(e) {
  for (const x of e.heros) for (const q of ['arme', 'bouclier']) {
    const force = (p) => p.qualite * 10 + p.etat / 20;
    const mieux = M.enReserve(e).filter((p) => OBJETS[p.type].emplacement === q).sort((a, b) => force(b) - force(a))[0];
    if (mieux && (!x[q] || force(mieux) > force(M.pieceDe(e, x[q])) + 5)) M.equiper(e, x.id, q, mieux.id);
  }
}
