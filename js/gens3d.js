// Les personnages et les monstres en volume. Tous partagent la même interface :
// { racine, haut, maj(dt), jouer(geste, vitesse), poser(geste), tenir(pièces) }.
import { T, modeles, maille, mat, lumineux, halo, boite } from './monde.js';
import { fabriquer, epaulieres } from './pieces3d.js';
import { TEINTES, nuance } from './dessin.js';
import { APPARENCE, POMMEAUX, RUNES } from './donnees.js';

let gabarits = null, os = null, clips = null;
function preparer() {
  gabarits = {}; const g = modeles.gens; g.scene.updateMatrixWorld(true);
  g.scene.traverse((o) => { if (o.isMesh) gabarits[o.name] = o; if (o.name === 'Rig') os = o; });
  clips = Object.fromEntries(g.animations.map((a) => [a.name, a]));
}
// Une copie du squelette seul, sans les corps.
function squelette() { const copier = (o) => { const c = o.isBone ? new o.constructor() : new T.Object3D(); c.name = o.name; c.position.copy(o.position); c.quaternion.copy(o.quaternion); c.scale.copy(o.scale); for (const e of o.children) if (!e.isMesh) c.add(copier(e)); return c; }; return copier(os); }

// --- Recolorer : chaque matière est une case d'un petit damier (8 × 4), en dégradé du clair au sombre ---
const peintures = new Map();
const melange = (c, d, k) => new T.Color(c).lerp(new T.Color(d), k);
function peindre(source, cle, cases, o = {}) {
  const k = `${source}|${cle}`; if (peintures.has(k)) return peintures.get(k);
  const img = gabarits[source].material.map.image, S = 128, t = document.createElement('canvas'); t.width = t.height = S; const c = t.getContext('2d'); c.drawImage(img, 0, 0, S, S);
  for (const [x, y, hex, sombre = 0.42] of cases) { const g = c.createLinearGradient(0, y * S / 4, 0, (y + 1) * S / 4); g.addColorStop(0, `#${melange(hex, '#ffffff', 0.12).getHexString()}`); g.addColorStop(1, `#${melange(hex, o.peau && y === 0 && x === 0 ? '#d0603a' : '#120a14', o.peau && y === 0 && x === 0 ? 0.2 : sombre).getHexString()}`); c.fillStyle = g; c.fillRect(x * S / 8, y * S / 4, S / 8, S / 4); }
  const tx = new T.CanvasTexture(t); tx.colorSpace = T.SRGBColorSpace; tx.flipY = false; tx.magFilter = T.LinearFilter; tx.generateMipmaps = false; tx.minFilter = T.LinearFilter;
  const m = new T.MeshStandardMaterial({ map: tx, roughness: o.rugueux ?? 0.78, metalness: o.metal ?? 0, color: o.voile || '#ffffff' });
  if (peintures.size > 140) { const [vieux, x] = peintures.entries().next().value; x.map.dispose(); x.dispose(); peintures.delete(vieux); } peintures.set(k, m); return m;
}
const CORPS = { guerrier: 'Barbarian', forgeron: 'Barbarian', rodeur: 'Rogue', apprenti: 'Rogue', soigneur: 'Mage', mage: 'Mage', armure: 'Knight' };
const TETE = { court: 'Knight_Head', long: 'Rogue_Head', tresses: 'Mage_Head', crete: 'Barbarian_Head', capuche: 'Rogue_Head_Hooded', chauve: 'Barbarian_Head' };
const GESTES = { attente: 'Idle', garde: '2H_Melee_Idle', coup: '1H_Melee_Attack_Chop', taille: '1H_Melee_Attack_Slice_Diagonal', lourd: '2H_Melee_Attack_Chop', touche: 'Hit_A', bloque: 'Block_Hit', mort: 'Death_A', joie: 'Cheer', course: 'Running_A', marche: 'Walking_A', sort: 'Spellcast_Shoot', leve: 'Spellcast_Raise', incante: 'Spellcast_Long', assis: 'Sit_Floor_Idle', chaise: 'Sit_Chair_Idle', couche: 'Lie_Idle', debout: 'Lie_StandUp', travaille: 'Interact', jette: 'Throw', boit: 'Use_Item', eveil: 'Skeletons_Awaken_Floor', appel: 'Spellcast_Summon', poing: 'Unarmed_Melee_Attack_Punch_A' };

// Le moteur de gestes commun : une boucle de fond, et des gestes qui passent par-dessus.
function animateur(a, racine, clip) {
  const m = new T.AnimationMixer(racine); let fond = null, geste = null; const act = (n) => { const c = clip(n); return c && m.clipAction(c); };
  Object.assign(a, { mixer: m, vitesse: 1, temps: 0,
    poser(n, fondu = 0.25) { if (a.pose === n) return; a.pose = n; const x = act(n); if (!x) return; x.reset().setLoop(T.LoopRepeat).setEffectiveWeight(1).play(); if (fond && fond !== x) { if (fondu) fond.crossFadeTo(x, fondu); else fond.stop(); } if (geste) { geste.fadeOut(0.15); geste = null; } fond = x; if (!fondu) m.update(Math.random() * 0.4); },
    jouer(n, v = 1, reste = false) { const x = act(n); if (!x || x === fond) return; if (geste && geste !== x) geste.fadeOut(0.08); x.reset().setLoop(T.LoopOnce).setEffectiveTimeScale(v).setEffectiveWeight(1); x.clampWhenFinished = reste; x.fadeIn(0.07).play(); fond?.setEffectiveWeight(1).fadeOut(0.07); geste = x; geste.reste = reste; },
    maj(dt) { a.temps += dt; m.update(dt * a.vitesse); if (geste && !geste.reste && geste.time >= geste.getClip().duration - 0.14) { geste.fadeOut(0.13); geste = null; if (fond) { fond.enabled = true; fond.setEffectiveWeight(1).fadeIn(0.13); } } a.vivre?.(dt); } });
  return a;
}

export function personnage(o) {
  if (!gabarits) preparer();
  const racine = new T.Group(), rig = squelette(), B = {}; rig.traverse((x) => { if (x.name) B[x.name] = x; }); racine.add(rig); rig.rotation.copy(os.rotation);
  const a = { racine, B, haut: 2.3 * (o.echelle || 1), tenues: {} }; let sk = null;
  const peau = (nom, m) => { const s = gabarits[nom]; if (!s) { console.warn('corps absent', nom); return null; } sk ||= new T.Skeleton(s.skeleton.bones.map((b) => B[b.name]), s.skeleton.boneInverses); const x = new T.SkinnedMesh(s.geometry, m || s.material); x.bind(sk, s.bindMatrix); x.castShadow = true; x.receiveShadow = true; x.frustumCulled = false; x.name = nom; rig.add(x); return x; };
  const mettre = (nom, m) => { const s = gabarits[nom]; if (!s) return null; const x = new T.Mesh(s.geometry, m || s.material); x.position.copy(s.position); x.quaternion.copy(s.quaternion); x.scale.copy(s.scale); x.castShadow = true; B[s.parent.name].add(x); return x; };
  Object.assign(a, { peau, mettre }); animateur(a, rig, (n) => clips[GESTES[n]]); rig.updateMatrixWorld(true);
  a.dansMain = (cote, objet, nom = cote) => { if (a.tenues[nom]) a.tenues[nom].removeFromParent(); a.tenues[nom] = objet; if (objet) B[`handslot${cote}`].add(objet); };
  a.tenir = ({ arme, bouclier }) => {
    const c = JSON.stringify([arme && signe(arme), bouclier && signe(bouclier)]); if (a.cleT === c) return; a.cleT = c;
    let x = null; if (arme) { x = fabriquer(arme); x.rotation.y = Math.PI; x.scale.setScalar(arme.type === 'baton' ? 0.98 : 1.06); if (arme.type === 'hache') x.rotation.y = 0; } a.dansMain('r', x);
    let y = null; if (bouclier) { y = fabriquer(bouclier); y.position.set(0, 0.02, 0.15); y.scale.setScalar(0.86); } a.dansMain('l', y);
  };
  if (o.echelle) racine.scale.setScalar(o.echelle);
  return a;
}
export const signe = (p) => [p.id, p.type, p.style, p.metal, p.qualite, p.pommeau, p.forme, p.garniture, p.monture, p.teinte, p.gemme, p.rune].join('.');

// Un membre de la guilde (ou le forgeron, un apprenti) : son allure, son armure, son rang.
export function heros(h, { arme, bouclier, armure, echelle } = {}) {
  const A = h.app, L = (k) => APPARENCE[k][A[k]] ?? APPARENCE[k][0], pc = L('peau'), ch = L('cheveux'), te = L('tenue'), clair = `#${melange(te, '#ffffff', 0.35).getHexString()}`, sombre = `#${melange(te, '#000000', 0.35).getHexString()}`;
  const a = personnage({ echelle: (echelle || 1) * (h.metier === 'apprenti' ? 0.82 : h.metier === 'forgeron' ? 1.08 : 1) }), type = armure ? 'armure' : h.metier, C = CORPS[type] || 'Rogue', cle = `${A.peau}|${A.cheveux}|${A.tenue}|${h.metier}`;
  const base = [[0, 0, pc], [6, 3, pc, 0.2], [7, 3, pc, 0.2]];
  let corps;
  if (C === 'Knight') { const t = TEINTES[armure.metal || 'fer'][armure.qualite], s = nuanceHex(t, -55), P = POMMEAUX[armure.pommeau || 0]; corps = peindre('Knight_Corps', `${cle}|${armure.metal}${armure.qualite}${armure.pommeau}`, [...base, [3, 0, t], [7, 0, t], [2, 1, t], [3, 1, t], [4, 0, s], [7, 1, s], [0, 1, P], [2, 2, P], [5, 0, sombre], [6, 0, sombre]], { peau: 1, rugueux: 0.42, metal: 0.35 }); }
  else if (C === 'Barbarian') corps = peindre('Barbarian_Corps', cle, [...base, [0, 1, te], [1, 1, te], [2, 2, te], ...(h.metier === 'forgeron' ? [[2, 1, '#3a2a22'], [0, 2, '#3a2a22']] : [])], { peau: 1 });
  else if (C === 'Mage') corps = peindre('Mage_Corps', cle, h.metier === 'soigneur' ? [...base, [0, 1, '#efe6d2', 0.25], [1, 1, '#efe6d2', 0.25], [7, 1, te], [3, 0, te], [3, 1, te], [5, 0, te], [2, 1, te]] : [...base, [0, 1, te], [1, 1, te], [7, 1, sombre], [3, 0, '#d6a13c'], [3, 1, '#d6a13c'], [5, 0, clair]], { peau: 1 });
  else corps = peindre('Rogue_Corps', cle, [...base, [0, 1, te], [1, 1, clair], [1, 2, clair], [3, 2, clair]], { peau: 1 });
  a.peau(`${C}_Corps`, corps);
  const co = APPARENCE.coiffure[A.coiffure], tete = TETE[co], src = tete.startsWith('Rogue') ? 'Rogue_Corps' : tete.startsWith('Mage') ? 'Mage_Corps' : tete.startsWith('Knight') ? 'Knight_Corps' : 'Barbarian_Corps';
  const visage = (s) => peindre(s, `t${A.peau}|${A.cheveux}|${s === 'Rogue_Corps' ? A.tenue : ''}`, [...base, [1, 0, ch], ...(s === 'Rogue_Corps' ? [[0, 1, te], [1, 1, clair], [1, 2, te], [3, 2, clair]] : [])], { peau: 1, rugueux: 0.7 });
  a.peau(tete, visage(src));
  if (A.barbe) a.peau('Barbe', visage('Barbarian_Corps'));
  if (co === 'crete') for (let i = 0; i < 7; i++) { const x = maille(new T.ConeGeometry(0.12, 0.42 + Math.sin(i / 6 * Math.PI) * 0.2, 4), mat(ch, { roughness: 0.8 }), 0, 0.98 + Math.sin(i / 6 * Math.PI) * 0.16, 0.42 - i * 0.15, (i - 2.5) * -0.24, 0, 0); a.B.head.add(x); }
  if (h.metier === 'mage' && co !== 'capuche') a.mettre('Mage_Hat', peindre('Mage_Corps', `chapeau${A.tenue}`, [[0, 1, te], [1, 1, te], [5, 0, '#d6a13c'], [7, 1, sombre]], {}));
  if (h.metier === 'forgeron') a.dansMain('r', marteau());
  if (h.niv >= 4) a.mettre(`${C}_Cape`, peindre(`${C}_Corps`, `cape${h.niv}${A.tenue}`, [[0, 1, h.niv >= 5 ? '#8c1f2a' : sombre], [1, 1, h.niv >= 5 ? '#8c1f2a' : sombre], [2, 1, h.niv >= 5 ? '#8c1f2a' : sombre], [1, 2, h.niv >= 5 ? '#8c1f2a' : sombre], [2, 2, h.niv >= 5 ? '#8c1f2a' : sombre], [6, 0, sombre], [7, 0, sombre]], {}));
  if (armure) { epaulieres(armure, 0.82).forEach((x, i) => { const u = a.B[`upperarm${i ? 'l' : 'r'}`].position; x.position.set(u.x * 1.12, u.y + 0.1, u.z); a.B.chest.add(x); }); if (armure.rune) { const l = halo(RUNES[armure.rune].coul, 1.9, 0.28); l.position.y = 0.2; a.B.chest.add(l); } }
  a.tenir({ arme, bouclier }); a.poser('attente', 0); return a;
}
function nuanceHex(c, n) { const m = nuance(c, n).match(/\d+/g).map(Number); return `#${m.map((v) => v.toString(16).padStart(2, '0')).join('')}`; }
export function marteau(s = 1) { const g = new T.Group(); g.add(maille(new T.CylinderGeometry(0.04, 0.05, 0.9, 6), mat('#7a4c2a'), 0, 0.28, 0), maille(new T.BoxGeometry(0.44, 0.24, 0.24), mat('#8d969e', { metalness: 0.8, roughness: 0.35 }), 0, 0.74, 0)); g.scale.setScalar(s); return g; }

// Les gens de passage à la boutique.
export function client(c) {
  const n = c.allure || 0, P = APPARENCE.peau[n % 5], C = APPARENCE.cheveux[(n >> 2) % 7], te = [...APPARENCE.tenue, '#a0522d'][(n >> 3) % 7], a = personnage({}), base = [[0, 0, P], [1, 0, C], [6, 3, P, 0.2], [7, 3, P, 0.2]], f = (s, k, l = [], o = {}) => peindre(s, `c${k}${n % 5}${(n >> 2) % 7}${te}`, [...base, ...l], { peau: 1, ...o });
  if (c.type === 'garde') { a.peau('Knight_Corps', f('Knight_Corps', 'g', [[0, 1, '#2f4a7a'], [2, 2, '#2f4a7a']], { metal: 0.3, rugueux: 0.45 })); a.peau('Knight_Head', f('Knight_Corps', 'gt')); a.mettre('Knight_Helmet'); a.mettre('Badge_Shield'); }
  else if (c.type === 'noble') { a.peau('Mage_Corps', f('Mage_Corps', 'n', [[0, 1, '#7a1f3a'], [1, 1, '#7a1f3a'], [7, 1, '#d6a13c'], [3, 0, '#e8c05a'], [3, 1, '#e8c05a'], [5, 0, '#d6a13c'], [2, 1, '#3a2450'], [1, 2, '#3a2450']])); a.peau(n % 2 ? 'Rogue_Head' : 'Mage_Head', f(n % 2 ? 'Rogue_Corps' : 'Mage_Corps', 'nt')); a.mettre('Mage_Cape', f('Mage_Corps', 'n')); }
  else if (c.type === 'envoye') { a.peau('Mage_Corps', f('Mage_Corps', 'v', [[0, 1, '#1f3f7a'], [1, 1, '#1f3f7a'], [7, 1, '#d6a13c'], [3, 0, '#e8c05a'], [3, 1, '#e8c05a'], [5, 0, '#d6a13c'], [2, 1, '#e9e4d6'], [1, 2, '#e9e4d6']])); a.peau(n % 2 ? 'Rogue_Head' : 'Mage_Head', f(n % 2 ? 'Rogue_Corps' : 'Mage_Corps', 'vt')); a.mettre('Mage_Cape', f('Mage_Corps', 'v')); }
  else if (c.type === 'erudit') { const r = f('Mage_Corps', 'e', [[0, 1, '#24506a'], [1, 1, '#24506a'], [7, 1, '#d8d2c4'], [5, 0, '#d8d2c4']]); a.peau('Mage_Corps', r); a.peau('Mage_Head', f('Mage_Corps', 'et', [[1, 0, '#d9d4cc']])); a.mettre('Mage_Hat', r); a.mettre('Spellbook'); a.peau('Barbe', f('Barbarian_Corps', 'eb', [[1, 0, '#d9d4cc']])); }
  else { a.peau('Rogue_Corps', f('Rogue_Corps', 'f', [[0, 1, te], [1, 1, '#d8b98a'], [1, 2, '#d8b98a'], [3, 2, '#d8b98a']])); a.peau(['Knight_Head', 'Rogue_Head', 'Barbarian_Head'][n % 3], f(['Knight_Corps', 'Rogue_Corps', 'Barbarian_Corps'][n % 3], 'ft')); if (n % 4 === 0) a.peau('Barbe', f('Barbarian_Corps', 'fb')); if (n % 3 === 2) { const p = mat('#d9b45c', { roughness: 1 }), h = new T.Group(); h.add(maille(new T.CylinderGeometry(0.82, 0.9, 0.05, 12), p, 0, 0.98, 0), maille(new T.CylinderGeometry(0.36, 0.5, 0.34, 10), p, 0, 1.14, 0)); a.B.head.add(h); } }
  return a;
}

// --- Les monstres ---
const lin = (c, f = 1) => new T.Color(c).multiplyScalar(f);
// fichier, hauteur voulue, teintes par matière, et le nom des gestes dans le modèle.
const Q = { attente: 'Idle', coup: 'Weapon', touche: 'HitReact', mort: 'Death', course: 'Run' }, VOL = { attente: 'Flying_Idle', coup: 'Punch', touche: 'HitReact', mort: 'Death', course: 'Flying_Idle', souffle: 'Headbutt' };
const BETES = {
  loup: { f: 'loup', h: 1.55, g: { attente: 'Idle', coup: 'Attack', touche: 'Idle_HitReact_Left', mort: 'Death', course: 'Gallop' }, t: { Main: '#6d7078', Main_Light: '#a9a9ad' } },
  croc: { f: 'loup', h: 3, g: { attente: 'Idle', coup: 'Attack', touche: 'Idle_HitReact_Left', mort: 'Death', course: 'Gallop' }, t: { Main: '#cfd6e0', Main_Light: '#f4f7fb' }, yeux: '#ff3020' },
  gobelin: { f: 'demonbleu', h: 1.55, g: Q, t: { Demon_Main: '#6f9a34', main: '#6f9a34' }, principal: '#6f9a34' },
  brute: { f: 'orc', h: 2.6, g: Q, t: { Orc_Main: '#5f8a3a', Orc_Secondary: '#3a5a28', Orc_Hair: '#7a2a1c', Belt: '#7a4a2a', Wood: '#8a5a34', Metal: '#9aa2aa' } },
  grumbar: { f: 'orc', h: 3.5, g: Q, t: { Orc_Main: '#8aa03a', Orc_Secondary: '#5b6a22', Orc_Hair: '#c9302a', Belt: '#8c2f2f', Wood: '#5a3822', Metal: '#c9ced6' }, couronne: true },
  ombre: { f: 'fantome', h: 2.5, g: VOL, t: { Ghost_Main: '#2a1740' }, aura: '#7a3aff', yeux2: '#d9b8ff' },
  spectre: { f: 'fantome', h: 2.4, g: VOL, t: { Ghost_Main: '#8fd8e0' }, aura: '#7ff0ff', voile: 0.72, lueur: 0.35 },
  araignee: { f: 'araignee', h: 1.25, g: { attente: 'Spider_Idle', coup: 'Spider_Attack', touche: 'Spider_Walk', mort: 'Spider_Death', course: 'Spider_Walk' }, t: { Material: '#6d8a45', 'Material001': '#ff4a30', 'Material.001': '#ff4a30' } },
  soie: { f: 'araignee', h: 2.5, g: { attente: 'Spider_Idle', coup: 'Spider_Attack', touche: 'Spider_Walk', mort: 'Spider_Death', course: 'Spider_Walk' }, t: { Material: '#8a5ab8', 'Material001': '#ff70d0', 'Material.001': '#ff70d0' }, couronne: true, aura: '#c070ff' },
  trollin: { f: 'yeti', h: 2.7, g: { ...Q, coup: 'Punch' }, t: { Yeti_Main: '#6d8f7a', Yeti_Secondary: '#3d6a5e' } },
  gorm: { f: 'yeti', h: 4, g: { ...Q, coup: 'Punch' }, t: { Yeti_Main: '#7d8a5a', Yeti_Secondary: '#56604a', Tongue: '#8a2a3a' } },
  golem: { f: 'geant', h: 2.9, g: { attente: 'Idle', coup: 'Attack', touche: 'HitRecieve', mort: 'Death', course: 'Walk' }, voileT: '#8fb0d8', cristaux: true },
  dragonnet: { f: 'dragon1', h: 2.1, g: VOL, t: { Dragon_Main: '#c4502a', Dragon_Secondary: '#6a2a3a', Dragon_Horn: '#e8dcc0' } },
  dragon: { f: 'dragon2', h: 4, g: VOL, t: { Dragon_Main: '#b0281c', Dragon_Secondary: '#f0a03a', Dragon_Horn: '#2b2228' }, aura: '#ff6a20' },
  wyverne: { f: 'dragon1', h: 2.5, g: VOL, t: { Dragon_Main: '#2f7f8c', Dragon_Secondary: '#c8e8a0', Dragon_Horn: '#20303c' } },
  mere: { f: 'dragon2', h: 4.7, g: VOL, t: { Dragon_Main: '#3a2c40', Dragon_Secondary: '#ff7a24', Dragon_Horn: '#ffd9a0' }, aura: '#ff4a10', couronne: false },
  sentinelle: { f: 'geant', h: 3, g: { attente: 'Idle', coup: 'Attack', touche: 'HitRecieve', mort: 'Death', course: 'Walk' }, voileT: '#c8854a', cuivre: true },
};
export function monstre(k, { chef = false } = {}) {
  let a;
  if (k === 'rat') a = rat();
  else if (BETES[k]) a = bete(BETES[k]);
  else a = humain(k);
  if (chef) { a.racine.scale.multiplyScalar(1.22); a.haut *= 1.22; a.aura = halo('#ff4a20', 3.4, 0.4); a.aura.position.y = a.haut * 0.45 / a.racine.scale.y; a.racine.add(a.aura); }
  a.poser('attente', 0); return a;
}
function bete(b) {
  const m = modeles[b.f], o = T.clonerSquelette(m.scene), racine = new T.Group(), a = { racine, haut: b.h }; racine.add(o);
  o.traverse((x) => { if (!x.isMesh) return; x.castShadow = true; x.frustumCulled = false; const f = (q) => { const n = q.clone(); const c = b.t?.[q.name]; if (c) n.color.set(c); else if (b.principal && /Main/.test(q.name)) n.color.set(b.principal); else if (b.voileT) n.color.set(b.voileT).multiplyScalar(2.4); else n.color.multiplyScalar(1.7); n.roughness = 0.75; n.metalness = 0; if (/Eye_White/.test(q.name)) { n.color.set('#f4f0e4'); if (b.yeux2) n.emissive = lin(b.yeux2, 1.4); } if (b.yeux && /Eyes/.test(q.name)) n.emissive = lin(b.yeux, 2); if (b.voile) { n.transparent = true; n.opacity = b.voile; } if (b.lueur && c) n.emissive = lin(c, b.lueur); return n; }; x.material = Array.isArray(x.material) ? x.material.map(f) : f(x.material); });
  animateur(a, o, (n) => m.animations.find((c) => c.name === b.g[n]) || (n === 'joie' ? m.animations.find((c) => c.name === b.g.attente) : null)); a.poser('attente', 0); a.mixer.update(0.1);
  const B = boite(o), e = b.h / (B.max.y - Math.min(0, B.min.y)); o.scale.multiplyScalar(e); if (b.g !== VOL) o.position.y = -B.min.y * e; else o.position.y = Math.max(0, 0.2 - B.min.y * e);
  const os = (re) => { let r = null; o.traverse((x) => { if (!r && x.isBone && re.test(x.name)) r = x; }); return r; };
  if (b.couronne) { const t = os(/^Head$/) || os(/head/i) || o, c = couronne(), v = new T.Vector3(); o.updateMatrixWorld(true); t.getWorldScale(v); c.scale.setScalar(b.h * 0.17 / v.x); const p = new T.Vector3(0, 0, 0); if (b.f === 'araignee') { racine.add(c); c.scale.setScalar(0.42); c.position.set(0, b.h * 0.98, 0.35); } else { t.add(c); p.set(0, b.h * 0.94, 0.1); t.worldToLocal(p); c.position.copy(p); const q = new T.Quaternion(); t.getWorldQuaternion(q); c.quaternion.copy(q.invert()); } }
  if (b.cristaux) { const t = os(/body|torso|chest|abdomen/i) || o, v = new T.Vector3(); o.updateMatrixWorld(true); t.getWorldScale(v); const q = new T.Quaternion(); t.getWorldQuaternion(q); q.invert(); for (let i = 0; i < 9; i++) { const c = ['#66e0ff', '#c070ff', '#ff70b0'][i % 3], x = maille(new T.OctahedronGeometry(0.2 + (i % 3) * 0.09, 0), mat(c, { emissive: c, emissiveIntensity: 0.7, roughness: 0.1 })), p = new T.Vector3(Math.sin(i * 2.4) * 0.75, b.h * (0.62 + (i % 4) * 0.09), -0.35 + Math.cos(i * 1.7) * 0.35); t.worldToLocal(p); x.position.copy(p); x.quaternion.copy(q); x.scale.set(1 / v.x, 2.1 / v.y, 1 / v.z); t.add(x); } }
  if (b.cuivre) { // des plaques, des rouages et un cœur qui luit
    const t = os(/body|torso|chest|abdomen/i) || o, v = new T.Vector3(), q = new T.Quaternion(), or = mat('#e0a45a', { metalness: 0.85, roughness: 0.3 }), nuit = mat('#4a3428', { metalness: 0.7, roughness: 0.45 }); o.updateMatrixWorld(true); t.getWorldScale(v); t.getWorldQuaternion(q); q.invert();
    const fixer = (x, X, Y, Z) => { const g = new T.Group(), p = new T.Vector3(X, Y, Z); t.worldToLocal(p); g.position.copy(p); g.quaternion.copy(q); g.scale.set(1 / v.x, 1 / v.y, 1 / v.z); g.add(x); t.add(g); }, roue = (r) => { const g = new T.Group(); g.add(maille(new T.CylinderGeometry(r, r, 0.12, 14), or, 0, 0, 0, Math.PI / 2), maille(new T.CylinderGeometry(r * 0.45, r * 0.45, 0.16, 10), nuit, 0, 0, 0, Math.PI / 2)); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.add(maille(new T.BoxGeometry(0.16, 0.16, 0.12), or, Math.cos(a) * r, Math.sin(a) * r, 0, 0, 0, a)); } return g; };
    fixer(maille(new T.IcosahedronGeometry(0.2, 2), lumineux('#5af0ff', 1.6)), 0, b.h * 0.6, 0.62); fixer(maille(new T.TorusGeometry(0.27, 0.07, 6, 16), or), 0, b.h * 0.6, 0.58); fixer(roue(0.42), -0.75, b.h * 0.78, 0.1); fixer(roue(0.34), 0.78, b.h * 0.8, 0.1); const l = halo('#5af0ff', 1.6, 0.5); fixer(l, 0, b.h * 0.6, 0.75);
  }
  if (b.aura) { const h = halo(b.aura, b.h * 1.5, 0.35); h.position.y = b.h * 0.5; racine.add(h); }
  return a;
}
export function couronne(c = '#ffc53a') { const g = new T.Group(), m = mat(c, { metalness: 0.9, roughness: 0.25, emissive: c, emissiveIntensity: 0.12 }); g.add(maille(new T.CylinderGeometry(0.92, 0.85, 0.42, 10, 1, true), new T.MeshStandardMaterial({ color: c, metalness: 0.9, roughness: 0.25, side: T.DoubleSide, emissive: c, emissiveIntensity: 0.12 }))); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.add(maille(new T.ConeGeometry(0.22, 0.6, 4), m, Math.cos(a) * 0.88, 0.45, Math.sin(a) * 0.88), maille(new T.IcosahedronGeometry(0.12, 0), mat(i % 2 ? '#e0344a' : '#3f7df0', { emissive: i % 2 ? '#e0344a' : '#3f7df0', emissiveIntensity: 0.5 }), Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95)); } return g; }
function humain(k) {
  const E = { bandit: 1.05, squelette: 1, gardien: 1.28, necromant: 1.1, roi: 1.75 }[k] || 1, a = personnage({ echelle: E }), yeux = (n, c) => { const x = a.peau(n, lumineux(c, 1.8)); if (x) x.castShadow = false; };
  if (k === 'bandit') { const c = [[0, 0, '#c98f63'], [0, 1, '#3a2f36'], [1, 1, '#6b2a2a'], [1, 2, '#3a2f36'], [3, 2, '#6b2a2a'], [5, 0, '#4a3020'], [6, 0, '#3a2418']], m = peindre('Rogue_Corps', 'bandit', c, { peau: 1 }); a.peau('Rogue_Corps', m); a.peau('Rogue_Head_Hooded', m); a.mettre('Rogue_Cape', m); a.mettre('Knife'); a.mettre('Round_Shield'); }
  else if (k === 'squelette') { a.peau('Skeleton_Minion_Corps'); yeux('Skeleton_Minion_Eyes', '#7fe8ff'); a.mettre('1H_Sword'); }
  else if (k === 'necromant') { a.peau('Skeleton_Mage_Corps', peindre('Skeleton_Mage_Corps', 'necro', [])); yeux('Skeleton_Mage_Eyes', '#9dff5a'); a.mettre('Skeleton_Mage_Hat'); a.tenir({ arme: { type: 'baton', qualite: 3, metal: 'os', forme: 0, monture: 1, teinte: 4, pommeau: 2, garniture: 1, style: 'solide', rune: 'poison' } }); }
  else { a.peau('Skeleton_Warrior_Corps'); yeux('Skeleton_Warrior_Eyes', k === 'roi' ? '#5ab4ff' : '#ff9a3a');
    if (k === 'roi') { const c = couronne(); c.scale.setScalar(0.56); c.position.set(0, 0.98, 0); a.B.head.add(c); a.mettre('Knight_Cape', peindre('Knight_Corps', 'roi', [[0, 1, '#2a1a4a'], [2, 2, '#2a1a4a']])); a.tenir({ arme: { type: 'epee', qualite: 4, metal: 'obsidienne', forme: 3, monture: 3, teinte: 0, pommeau: 3, garniture: 1, style: 'lourd', rune: 'tenebres' } }); const h = halo('#4a80ff', 4, 0.35); h.position.y = 1.1; a.racine.add(h); }
    else { a.mettre('Skeleton_Warrior_Helmet'); a.mettre('1H_Axe'); a.mettre('Spike_Shield'); } }
  a.gesteCoup = k === 'necromant' ? 'sort' : k === 'roi' ? 'lourd' : 'coup'; return a;
}
// Le rat n'existe pas en modèle libre : il est fait de formes simples, animées à la main.
function rat() {
  const racine = new T.Group(), c = new T.Group(), a = { racine, haut: 1.05, temps: Math.random() * 5, coupT: 0, toucheT: 0, mortT: 0 }, poil = mat('#7d6a5c', { roughness: 1 }), rose = mat('#d98f8a'), noir = mat('#2a1d1a'), S = new T.IcosahedronGeometry(1, 2); racine.add(c);
  const b = maille(S, poil, 0, 0.42, -0.1); b.scale.set(0.42, 0.38, 0.62); const t = new T.Group(); t.position.set(0, 0.52, 0.5); const cr = maille(S, poil, 0, 0, 0.05); cr.scale.set(0.27, 0.25, 0.32); const mu = maille(new T.ConeGeometry(0.17, 0.36, 7), poil, 0, -0.04, 0.38, Math.PI / 2); t.add(cr, mu, maille(new T.IcosahedronGeometry(0.06, 1), rose, 0, -0.03, 0.57));
  for (const d of [-1, 1]) { const o = maille(new T.CylinderGeometry(0.15, 0.15, 0.04, 10), rose, d * 0.2, 0.24, -0.02, Math.PI / 2, 0, d * 0.3); t.add(o, maille(new T.IcosahedronGeometry(0.045, 1), lumineux('#ff4a2a', 1.4), d * 0.13, 0.07, 0.3), maille(new T.BoxGeometry(0.035, 0.12, 0.02), mat('#f4ecd8'), d * 0.025, -0.15, 0.47)); }
  const pattes = []; for (const [x, z] of [[-0.24, 0.28], [0.24, 0.28], [-0.27, -0.4], [0.27, -0.4]]) { const p = new T.Group(); p.position.set(x, 0.3, z); p.add(maille(new T.CylinderGeometry(0.075, 0.055, 0.28, 6), poil, 0, -0.14, 0), maille(new T.BoxGeometry(0.11, 0.05, 0.19), rose, 0, -0.28, 0.04)); pattes.push(p); c.add(p); }
  const queue = maille(new T.TubeGeometry(new T.CatmullRomCurve3([[0, 0, 0], [0.12, -0.12, -0.35], [-0.08, -0.1, -0.7], [0.14, 0.12, -1.05]].map((v) => new T.Vector3(...v))), 16, 0.045, 5), rose, 0, 0.4, -0.62); c.add(b, t, queue, maille(new T.BoxGeometry(0.02, 0.02, 0.02), noir)); c.scale.setScalar(1.25);
  return Object.assign(a, { poser() {}, jouer(n) { if (n === 'coup') a.coupT = 1; else if (n === 'touche') a.toucheT = 1; else if (n === 'mort') a.mortT = 0.01; }, vitesse: 1, maj(dt) { a.temps += dt; const t0 = a.temps; a.coupT = Math.max(0, a.coupT - dt * 2.6 * a.vitesse); a.toucheT = Math.max(0, a.toucheT - dt * 4); if (a.mortT) a.mortT = Math.min(1, a.mortT + dt * 3); queue.rotation.y = Math.sin(t0 * 4) * 0.35; t.rotation.x = Math.sin(t0 * 7) * 0.05 - Math.sin(a.coupT * Math.PI) * 0.5; t.position.y = 0.52 + Math.sin(t0 * 3) * 0.02; b.scale.y = 0.38 + Math.sin(t0 * 3) * 0.012; c.position.y = Math.sin(a.coupT * Math.PI) * 0.5; c.rotation.x = -Math.sin(a.coupT * Math.PI) * 0.35; c.rotation.z = a.toucheT * Math.sin(t0 * 40) * 0.15 + a.mortT * Math.PI; if (a.mortT) c.position.y = a.mortT * 0.8; pattes.forEach((p, i) => { p.rotation.x = Math.sin(t0 * 9 + i * 1.6) * 0.12 * (1 - a.mortT) + a.mortT * 0.6; }); } });
}
