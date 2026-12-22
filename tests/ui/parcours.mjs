// Parcours dans un vrai navigateur, en taille téléphone. ADRESSE = page du jeu ; CAPTURES = dossier des images.
import { chromium } from 'playwright';
import fs from 'node:fs';
const ADRESSE = process.env.ADRESSE || 'http://127.0.0.1:8765/', CAPT = process.env.CAPTURES || 'tests/ui/captures';
fs.mkdirSync(CAPT, { recursive: true });
const erreurs = [], b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await ctx.newPage();
p.on('pageerror', (x) => erreurs.push(x.message)); p.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
const photo = (n) => p.screenshot({ path: `${CAPT}/${n}.png` }), clic = (a, v) => p.click(v === undefined ? `[data-a="${a}"]` : `[data-a="${a}"][data-v="${v}"]`), dodo = (t) => p.waitForTimeout(t);
const verifier = (ok, quoi) => { if (!ok) erreurs.push(quoi); console.log(ok ? 'ok ' : 'KO ', quoi); };
const lire = (f, a) => p.evaluate(f, a);
await p.goto(ADRESSE); await dodo(700); await photo('01-accueil');
await clic('nouvelle'); await photo('02-lettre'); await clic('fermer'); await dodo(300); await photo('03-forge');

// Une pièce forgée vraiment au doigt
await clic('forger'); await dodo(500);
const etat = () => lire(() => document.querySelector('#plein canvas').__forge.etat());
await p.mouse.move(195, 500); await p.mouse.down(); await p.waitForFunction(() => document.querySelector('#plein canvas').__forge.etat().temp > 0.72, null, { polling: 16 }); await photo('04-chauffe'); await p.mouse.up();
await p.waitForFunction(() => document.querySelector('#plein canvas').__forge.etat().etape === 'marteau'); await dodo(300); await photo('05-marteau');
for (let i = 0; i < 6; i++) {
  await p.waitForFunction((n) => { const s = document.querySelector('#plein canvas').__forge.etat(); return s.etape !== 'marteau' || s.coup > n || (s.coup === n && s.dt > -0.05); }, i, { polling: 16 });
  const s = await etat(); if (s.etape !== 'marteau') break; if (s.coup === i) await p.mouse.click(s.point[0] * 390 / 360, s.point[1] * 390 / 360);
}
await p.waitForFunction(() => document.querySelector('#plein canvas').__forge.etat().etape === 'trempe'); await dodo(200); await photo('06-trempe');
await p.waitForFunction(() => Math.abs(document.querySelector('#plein canvas').__forge.etat().curseur - 0.62) < 0.08, null, { polling: 16 }); await p.mouse.click(195, 400); await dodo(500); await photo('07-fumee');
await p.waitForSelector('#nom-piece'); await p.fill('#nom-piece', '<b>Aube</b>-Rouge'); await photo('08-finition'); await p.click('[data-a="orner"][data-v$=":forme:2"]'); await p.click('[data-a="orner"][data-v$=":gravure:3"]'); await p.click('[data-a="orner"][data-v$=":garniture:2"]'); await dodo(250); await photo('08b-gravure'); verifier(await lire(() => { const q = __braise.e.pieces[0]; return q.forme === 2 && q.gravure === 3 && q.garniture === 2 && __braise.e.marque.epee.forme === 2; }), 'pièce personnalisée'); await clic('finir');
const forgee = await lire(() => __braise.e.pieces[0]); console.log('qualité obtenue', forgee.qualite); verifier(forgee.nom === '<b>Aube</b>-Rouge', 'pièce forgée et nommée'); verifier(await p.locator('#panneau .nom b').count() === 0, 'nom affiché sans HTML');
await lire(() => { const { M, e } = __braise; M.forger(e, { type: 'hache', style: 'lourd', score: 0.7, pommeau: 2 }); e.fer = 8; e.or = 200; __braise.rendre(); });

// Boutique
await clic('aller', 'boutique'); await clic('ouvrir'); await dodo(300); await photo('09-client');
await lire(() => { __braise.e.clients[0] = { type: 'garde', objet: 'hache', budget: 90, patience: 2, contre: null, allure: 77, dit: 'Test' }; __braise.rendre(); });
await p.click('#panneau .choix[data-a="marchandise"]'); await photo('10-prix'); await clic('proposer', 'haut'); await dodo(100); await photo('11-marchande');
if (await p.locator('[data-a="accepter"]').count()) await clic('accepter'); verifier(await lire(() => __braise.e.stats.ventes) === 1, 'une vente');
for (let i = 0; i < 9 && await p.locator('[data-a="renvoyer"]').count(); i++) await clic('renvoyer');

// Taverne
await clic('aller', 'taverne'); await dodo(200); await photo('12-taverne'); await p.click('[data-a="recruter"]'); await photo('13-apparence'); await p.fill('#nom-heros', 'Brunhilde'); await p.click('[data-a="look"][data-v$=":coiffure:2"]'); await p.click('[data-a="look-fini"]');
await p.click('[data-a="equiper"][data-v$=":arme"]'); await p.click('[data-a="donner"]'); await photo('14-heros'); await clic('fermer');
verifier(await lire(() => __braise.e.heros[0].nom === 'Brunhilde' && !!__braise.e.heros[0].arme), 'héroïne nommée et armée');
await lire(() => { const { M, e } = __braise; M.recruter(e, e.candidats[0].id); e.vivres = 6; e.boissons = 4; __braise.rendre(); }); await p.click('[data-a="servir"][data-v^="festin"]'); verifier(await lire(() => __braise.e.heros.every((h) => h.bravoure)), 'festin'); await dodo(200); await photo('15-guilde');

// Expédition facile, avec rechargement en plein combat
await clic('aller', 'missions'); await dodo(200); await photo('16-carte'); await clic('mission', 'croc'); await p.click('[data-a="membre"]'); verifier(await p.locator('[data-a="partir"]').isDisabled(), 'boss refusé sans niveau 2'); await photo('17-refus'); await clic('fermer');
await clic('mission', 'lisiere'); if (await p.locator('[data-a="membre"][aria-pressed="false"]').count()) await p.click('[data-a="membre"][aria-pressed="false"]'); await photo('18-depart'); await clic('partir'); await dodo(3500); await photo('19-combat');
await p.reload(); await dodo(300); await clic('continuer'); await dodo(1500); verifier(await p.locator('#x-fin').count() === 1, 'expédition reprise après rechargement');
await p.click('#x-fin'); await dodo(200); await photo('20-bilan'); await clic('matin'); verifier(await lire(() => __braise.e.jour) === 2, 'jour 2'); verifier(await lire(() => __braise.e.heros[0].niv) === 2, 'niveau 2 après une réussite');

// Une mort, la crypte, l'arme perdue, puis le boss
await lire(() => { const { M, e } = __braise; const h = e.heros[0]; h.pv = 17; M.partir(e, 'route', [h.id], 'audacieux'); while (!e.expedition.fin) M.avancer(e.expedition); M.terminer(e); e.bilan = null; __braise.rendre(); });
verifier(await lire(() => __braise.e.morts.length) === 1, 'mort définitive'); await clic('aller', 'taverne'); await clic('crypte'); await photo('21-crypte'); await p.click('.tombes button'); await p.fill('#epitaphe', 'Elle riait plus fort que les loups.'); await p.click('[data-a="bougie"]'); await photo('22-tombe'); await clic('fermer');
await clic('bestiaire'); await photo('23-bestiaire'); await clic('fermer'); await clic('aller', 'missions'); await p.evaluate(() => { document.querySelector('#panneau').scrollTop = 0; }); await photo('24-retrouver'); verifier(await p.locator('[data-v^="retrouver:"]').count() === 1, 'mission pour retrouver l’arme');
await lire(() => { const { M, e } = __braise; e.vaincus.croc = { jour: 3, par: ['Brunhilde'] }; e.or = 900; e.fer = 20; e.forgees = 0; if (e.heros.length < 2) M.recruter(e, e.candidats[0].id); for (const h of e.heros) { h.niv = 3; h.xp = 5; h.pv = M.pvMax(h); e.forgees = 0; M.equiper(e, h.id, 'arme', M.forger(e, { type: 'epee', style: 'lourd', score: 1, pommeau: 1 }).id); M.equiper(e, h.id, 'bouclier', M.forger(e, { type: 'bouclier', style: 'lourd', score: 0.9, pommeau: 3 }).id); } M.partir(e, 'mine', e.heros.map((h) => h.id), 'equilibre'); while (e.expedition.salle < 2 && !e.expedition.fin) M.avancer(e.expedition); __braise.rendre(); });
await lire(() => localStorage.setItem('la-derniere-braise', JSON.stringify(__braise.e))); await p.reload(); await dodo(300); await clic('continuer'); await dodo(3500); await photo('25-boss'); await p.click('#x-fin'); await dodo(200); await photo('26-bilan-boss'); await clic('matin');
// Forgeron, puis étal vide un jour de marché
await lire(() => { const { e } = __braise; e.rep = 40; e.or = 500; e.presage = e.affluence = 'marche'; __braise.rendre(); }); await clic('aller', 'forge'); await clic('embaucher-forgeron'); await p.locator('[data-a="forgeron"]').scrollIntoViewIfNeeded(); await dodo(300); await photo('29-forgeron'); verifier(await lire(() => !!__braise.e.forgeron), 'forgeron embauché');
await lire(() => { for (const p of __braise.e.pieces) p.garde = true; __braise.rendre(); }); await clic('aller', 'boutique'); await photo('29b-presage'); await clic('ouvrir'); await dodo(200); await photo('29c-foule'); await clic('fermer-boutique'); await photo('29d-soir'); verifier(await lire(() => __braise.e.comptoir.repartis) >= 6, 'clients repartis faute de stock'); await lire(() => { __braise.e.ouverte = false; });
// Lot 2 : acier, armure, commande, apprenti, mentor, bannière, équipe de 3
await lire(() => { const { M, e } = __braise; e.vaincus.grumbar ||= { jour: 4, par: ['X'] }; e.rep = 80; e.or = 2000; e.fer = 16; e.acier = 16; e.outils.reserve = 3; e.forgees = 0; e.maitrise.epee = 3; for (const p of e.pieces) p.garde = true; while (e.heros.length < 3) { const h = M.creerHeros(e, 1); e.heros.push(h); } e.heros[0].niv = 4; e.heros[0].xp = 8; e.commandes = [{ id: 9001, client: 'Dame Ysoline', type: 'armure', metal: 'acier', qmin: 1, nombre: 1, livrees: 0, duree: 3, limite: null, prise: false, prix: 240 }]; for (const h of e.heros) h.pv = M.pvMax(h); M.forger(e, { type: 'armure', style: 'solide', score: 0.7, metal: 'acier', pommeau: 3 }); __braise.rendre(); });
await clic('aller', 'forge'); await clic('metal', 'acier'); await photo('30-forge2'); await clic('embaucher'); await p.click('[data-a="modele"][data-v*=":epee:"]'); verifier(await lire(() => __braise.e.apprentis[0].type) === 'epee', 'apprenti au travail'); await p.locator('[data-a="modele"]').first().scrollIntoViewIfNeeded(); await dodo(300); await photo('31-apprenti');
await clic('aller', 'boutique'); await p.locator('.parchemin').scrollIntoViewIfNeeded(); await clic('commande'); await photo('32-commande'); await clic('livrer'); verifier(await lire(() => __braise.e.commandes.length) === 0, 'commande livrée');
await clic('aller', 'taverne'); await clic('guilde'); await p.fill('#nom-guilde', 'Les Tisons'); await clic('banniere', 'embleme:2'); await clic('banniere', 'couleur:2'); await dodo(250); await photo('33-banniere'); await clic('guilde-finie'); verifier(await lire(() => __braise.e.guilde.nom) === 'Les Tisons', 'bannière');
await lire(() => { const x = __braise.e.heros[2]; x.niv = 1; x.xp = 0; x.choixPassif = null; __braise.rendre(); }); await p.click(`[data-a="heros"][data-v="${await lire(() => __braise.e.heros[0].id)}"]`); await p.click('[data-a="eleve"]'); await dodo(250); await photo('34-mentor'); verifier(await lire(() => !!__braise.e.heros[0].eleve), 'mentor et élève'); await clic('fermer');
await clic('aller', 'missions'); await dodo(200); await photo('35-carte2'); for (const [n, q] of [['36-marais', 'marais'], ['37-soie', 'soie'], ['38-gorm', 'pont'], ['39-col', 'col']]) { await lire((q) => { const { M, e } = __braise; e.vaincus.soie ||= { jour: 5, par: [] }; if (q === 'soie') delete e.vaincus.soie; if (q === 'col') e.vaincus.gorm = { jour: 9, par: [] }; for (const h of e.heros) { h.pv = M.pvMax(h); h.niv = Math.max(h.niv, 1); } e.heros[0].niv = 5; e.expedition = null; M.partir(e, q, e.heros.slice(0, 3).map((h) => h.id), 'equilibre'); const c = e.expedition; for (const u of c.heros) u.pv = u.max = 400; while (c.salle < (q === 'soie' || q === 'pont' ? 2 : 1)) { for (const m of c.monstres) m.pv = Math.min(m.pv, 1); M.avancer(c); } localStorage.setItem('la-derniere-braise', JSON.stringify(e)); }, q); await p.reload(); await dodo(250); await clic('continuer'); await dodo(4200); await photo(n); await lire(() => { const e = __braise.e; e.expedition = null; localStorage.setItem('la-derniere-braise', JSON.stringify(e)); }); await p.reload(); await dodo(250); await clic('continuer'); }
for (const l of ['forge', 'boutique', 'taverne', 'missions']) { await clic('aller', l); await dodo(150); const large = await lire(() => document.documentElement.scrollWidth > innerWidth || document.querySelector('#panneau').scrollWidth > document.querySelector('#panneau').clientWidth); verifier(!large, `rien ne dépasse : ${l}`); await photo(`27-${l}`); }
await p.click('[data-a="reglages"]'); await clic('exporter'); const code = await p.inputValue('#code'); await p.fill('#code', 'nimporte quoi'); await clic('importer'); verifier(await lire(() => __braise.e.jour) > 2, 'mauvais code refusé'); await p.fill('#code', code); await clic('importer'); verifier(await p.locator('#voile').isHidden(), 'code valable accepté');
await p.setViewportSize({ width: 320, height: 568 }); await clic('aller', 'taverne'); await dodo(300); await photo('28-petit'); verifier(await lire(() => document.documentElement.scrollWidth <= innerWidth), 'petit téléphone');
// Une partie du lot 1 (en pleine expédition) s'ouvre dans la nouvelle version
await p.setViewportSize({ width: 390, height: 844 }); const v1 = fs.readFileSync('tests/partie-v1.json', 'utf8'); await lire((v) => localStorage.setItem('la-derniere-braise', v), v1); await p.reload(); await dodo(300); await clic('continuer'); await dodo(1500); await p.click('#x-fin'); await dodo(300); await clic('matin'); verifier(await lire(() => __braise.e.version) === 2, 'ancienne partie reprise'); for (const l of ['boutique', 'taverne', 'missions', 'forge']) await clic('aller', l);
await ctx.setOffline(true); await p.reload(); await dodo(500); verifier(await p.locator('#accueil').count() === 1, 'hors ligne');
await b.close(); if (erreurs.length) { console.error('ERREURS', erreurs); process.exit(1); } console.log('Parcours complet sans erreur.');
