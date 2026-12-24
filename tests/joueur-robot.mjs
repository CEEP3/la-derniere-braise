// Un joueur robot pour vérifier l'équilibre. `adresse` = score moyen à la forge ; `plan` = façon de jouer.
// `audace` multiplie le risque de mort accepté : 1 = très prudent, 2.5 = joueur ordinaire qui tente sa chance.
import * as M from '../js/moteur.js';
import { OBJETS, CLIENTS, RARES, TOUS_METAUX, RUNES, GEMMES, VITRINE } from '../js/donnees.js';

export function jouer({ graine, jours = 40, adresse = 0.65, plan = 'mixte', audace = 1, magie = true, surJour }) {
  const e = M.nouvellePartie(graine), h = { graine: graine * 77 + 5 };
  const suivi = { croc: null, grumbar: null, soie: null, gorm: null, dragon: null, roi: null, mere: null, etage: 0, offres: 0, sorts: 0, morts: 0, commandes: 0, reste: 0, repartis: 0, clients: 0, vides: 0, forgeron: null };
  for (let j = 0; j < jours; j++) {
    const equipeur = plan !== 'vendeur';
    while (e.or > 45 && e.fer < 10 && !M.acheter(e, 'fer'));
    if (e.or >= 16 && e.fer < 4) M.acheter(e, 'fer');
    const argent = !!e.vaincus.gorm, acier = !!e.vaincus.grumbar, armures = !!e.vaincus.croc;
    while (acier && e.or > 120 && e.acier < 14 && !M.acheter(e, 'acier'));
    while (argent && e.or > 300 && e.argent < 10 && !M.acheter(e, 'argent'));
    const mithril = !!e.vaincus.roi; while (mithril && e.or > 500 && e.mithril < 10 && !M.acheter(e, 'mithril'));
    for (let i = 0; i < 6; i++) {
      const besoin = equipeur && e.heros.find((x) => !x.arme || !x.bouclier || (armures && !x.armure));
      const dispo = (t) => M.enReserve(e).filter((p) => p.type === t).length;
      const type = besoin ? (!besoin.arme ? (['mage', 'soigneur'].includes(besoin.metier) ? 'baton' : besoin.id % 2 ? 'epee' : 'hache') : !besoin.bouclier ? 'bouclier' : 'armure') : ['epee', 'hache', 'bouclier', ...(armures ? ['armure'] : [])].sort((a, b) => dispo(a) - dispo(b))[0];
      const score = Math.max(0, Math.min(1, adresse + (M.alea(h) - 0.5) * 0.35));
      const rare = equipeur && Object.keys(RARES).filter((k) => (e.tresor[k] || 0) >= 2).sort((a, b) => RARES[b].force - RARES[a].force)[0], bon = rare && (besoin || M.alea(h) < 0.5) && RARES[rare].force > (acier ? 1.32 : 1);
      const faite = M.forger(e, { type, style: 'solide', score, pommeau: 0, metal: bon && RARES[rare].force > (mithril ? 1.72 : 1) ? rare : mithril && e.mithril >= OBJETS[type].fer ? 'mithril' : argent && e.argent >= OBJETS[type].fer ? 'argent' : acier && e.acier >= OBJETS[type].fer ? 'acier' : 'fer' }); if (!faite) break; M.seconder(e, faite);
      if (equipeur) equiperTous(e);
    }
    for (const c of [...e.commandes]) { M.accepterCommande(e, c.id); for (const p of M.livrables(e, c)) if (e.commandes.includes(c) && M.livrer(e, c.id, p.id)?.prix) suivi.commandes++; }
    if (!M.embaucher(e)) e.apprentis.at(-1).neuf = true;
    for (const a of e.apprentis) if (!a.type) M.confier(e, a.id, ['epee', 'bouclier', 'hache'].find((t) => M.maitrise(e, t)) || null, 'fer');
    if (e.or > 150 && !M.embaucherForgeron(e)) suivi.forgeron = e.jour;
    M.ouvrir(e); suivi.clients += e.clients.length;
    while (e.clients.length) {
      const c = e.clients[0];
      const l = M.aVendre(e).filter((p) => p.type === c.objet && p.qualite >= CLIENTS[c.type].qmin).sort((a, b) => M.valeur(e, b) - M.valeur(e, a));
      const p = l.find((x) => M.valeur(e, x) <= c.budget) || l.at(-1);
      if (!p) { M.renvoyer(e); continue; }
      const r = M.proposer(e, p.id, 'juste');
      if (r.res === 'marchande') M.accepterContre(e); else if (r.res === 'non') M.renvoyer(e);
    }
    const reste = M.aVendre(e).length; suivi.reste += reste; suivi.repartis += e.comptoir.repartis; if (!reste) suivi.vides++;
    for (const k of ['fourneau', 'enclume', 'reserve', ...(e.rep >= VITRINE.rep ? ['vitrine'] : [])]) if (e.or > (M.prixOutil(e, k) ?? 1e9) + 60) M.ameliorer(e, k);
    if (e.offre) { suivi.offres++; M.accepterOffre(e); }
    for (const p of M.aVendre(e).sort((a, b) => M.prestige(e, b) - M.prestige(e, a))) if (M.exposees(e).length < e.outils.vitrine) M.exposer(e, p.id);
    if (magie && e.or > 90) for (const k of ['lumiere', 'glace', 'feu', 'foudre', 'tenebres']) if ((e.tresor[k] || 0) > 1 && M.nombreParchemins(e) < 6) M.ecrire(e, k);
    if (equipeur) {
      while (e.heros.length < Math.min(M.tailleEquipe(e) + 1, M.tailleGuilde(e)) && e.candidats.length && e.or >= M.prixRecrue(e, e.candidats[0]) + (e.heros.length ? 30 : 0)) M.recruter(e, e.candidats[0].id);
      equiperTous(e);
      for (const x of e.heros) for (const q of ['arme', 'bouclier']) { const p = x[q] && M.pieceDe(e, x[q]); if (!p) continue; const k = Object.keys(RUNES).find((r) => e.tresor[r]), g = Object.keys(GEMMES).find((r) => e.tresor[r]); if (!p.rune && k && e.or > 60) M.enchanter(e, p, k); if (!p.gemme && g) M.sertir(e, p, g); }
      for (const x of e.heros) { if (x.choixPassif) M.choisirPassif(e, x.id, x.choixPassif[0]); for (const y of M.elevesPossibles(e, x).slice(0, 1)) M.prendreEleve(e, x.id, y.id); for (const q of ['arme', 'bouclier', 'armure']) if (x[q] && M.pieceDe(e, x[q]).etat < 55) M.reparer(e, x[q]); }
      const prets = e.heros.filter((x) => !M.blesse(x) && x.arme).sort((a, b) => b.niv - a.niv || b.pv - a.pv).slice(0, M.tailleEquipe(e)).map((x) => x.id);
      let mieux = null;
      if (prets.length) for (const m of M.missions(e)) {
        if (M.empechement(e, m, prets)) continue;
        const s = M.estimer(e, m, prets, 'equilibre', 24), seuil = (m.unique ? 0.2 : 0.08) * audace;
        if (s.succes > 0.55 && s.mort <= seuil) { const v = (m.sansfin ? s.etage * 90 : m.or[0]) + m.rep * 5 + (m.unique ? 200 : 0); if (!mieux || v > mieux.v) mieux = { v, m }; }
      }
      if (mieux) {
        M.partir(e, mieux.m.id, prets, 'equilibre');
        const c = e.expedition; while (!c.fin) { if (c.decision) { if (M.fatiguee(c)) M.remonter(c); else M.descendre(c); continue; } const ev = M.avancer(c); if (magie && ev.some((x) => x.t === 'tombe' || (x.t === 'salle' && mieux.m.unique && c.salle === c.mission.salles.length - 1))) { const k = ['lumiere', 'glace', 'feu', 'foudre', 'tenebres', 'poison', 'arcane'].find((q) => e.parchemins[q] > 0); if (k && M.lancerParchemin(c, k, 0.75).length) { e.parchemins[k]--; suivi.sorts++; } } }
        const b = M.terminer(e); suivi.morts += b.morts.length; suivi.etage = Math.max(suivi.etage, b.etage || 0); if (mieux.m.sansfin) suivi.gouffres = (suivi.gouffres || 0) + 1;
        if (b.unique) suivi[b.unique] = e.jour - 1;
        surJour?.(e, b); continue;
      }
    }
    M.passerNuit(e); surJour?.(e, null);
  }
  return { e, suivi };
}
function equiperTous(e) {
  for (const x of e.heros) for (const q of ['arme', 'bouclier', 'armure']) {
    const force = (p) => p.qualite * 10 + (TOUS_METAUX[p.metal].force - 1) * 40 + p.etat / 20;
    const mieux = M.enReserve(e).filter((p) => OBJETS[p.type].emplacement === q && (q !== 'arme' || (p.type === 'baton') === (x.metier === 'mage' || (x.metier === 'soigneur' && p.type === 'baton')))).sort((a, b) => force(b) - force(a))[0];
    if (mieux && (!x[q] || force(mieux) > force(M.pieceDe(e, x[q])) + 5)) M.equiper(e, x.id, q, mieux.id);
  }
}
