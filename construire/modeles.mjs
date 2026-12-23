// Allège les modèles libres (CC0) et les range dans modeles/. Voir modeles/LISEZMOI.md pour les sources.
// SOURCES = dossier contenant m/*.glb (personnages, monstres) et tele/<paquet>/ (décors KayKit).
import { NodeIO, Logger } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { mergeDocuments, prune, dedup, resample, quantize, reorder, weld, joinPrimitives, textureCompress, unpartition } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp'; import fs from 'node:fs'; import path from 'node:path';
const S = process.env.SOURCES || 'sources', D = process.env.SORTIE || '../modeles';
await MeshoptEncoder.ready;
const io = new NodeIO().setLogger(new Logger(Logger.Verbosity.ERROR)).registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const court = (n) => n.split('|').at(-1);

async function ecrire(doc, nom, { motif = /.*/, texture = 256 } = {}) {
  doc.setLogger(new Logger(Logger.Verbosity.ERROR));
  await doc.transform(dedup(), prune({ keepLeaves: true, keepAttributes: false }), weld(), reorder({ encoder: MeshoptEncoder }), quantize({ pattern: motif, quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [texture, texture], quality: 92 }), unpartition());
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  await io.write(path.join(D, nom), doc); console.log(nom.padEnd(18), Math.round(fs.statSync(path.join(D, nom)).size / 1024), 'Ko');
}
function garderAnims(doc, noms, os = /./) {
  const vus = new Set();
  for (const a of doc.getRoot().listAnimations()) { const n = court(a.getName()); if (!noms.includes(n) || vus.has(n)) { for (const c of a.listChannels()) c.dispose(); for (const s of a.listSamplers()) s.dispose(); a.dispose(); continue; } vus.add(n); a.setName(n); for (const c of a.listChannels()) if (!os.test(c.getTargetNode()?.getName() || '')) { c.getSampler().dispose(); c.dispose(); } }
  for (const n of noms) if (!vus.has(n)) console.log('  animation absente :', n);
}

// --- Les gens : un seul squelette, tous les corps, têtes, coiffes et armes ---
const base = await io.read(`${S}/m/Knight.glb`), R = base.getRoot(), scene = R.listScenes()[0], os = Object.fromEntries(R.listNodes().map((n) => [n.getName(), n])), peau = R.listSkins()[0], ordre = peau.listJoints().map((j) => j.getName()).join();
const GENS = ['Barbarian', 'Mage', 'Rogue', 'Rogue_Hooded', 'Skeleton_Minion', 'Skeleton_Mage', 'Skeleton_Warrior', 'Skeleton_Rogue'];
garderAnims(base, ['Idle', '1H_Melee_Attack_Chop', '1H_Melee_Attack_Slice_Diagonal', '2H_Melee_Attack_Chop', 'Block', 'Block_Hit', 'Hit_A', 'Death_A', 'Cheer', 'Running_A', 'Walking_A', 'Spellcast_Shoot', 'Spellcast_Raise', 'Spellcast_Long', 'Sit_Floor_Idle', 'Sit_Chair_Idle', 'Lie_Idle', 'Lie_StandUp', 'Interact', 'Throw', 'Use_Item', '2H_Melee_Idle', 'Unarmed_Melee_Attack_Punch_A'], /^(?!.*(IK|control)).*$/);
await base.transform(resample());
for (const g of GENS) {
  const d = await io.read(`${S}/m/${g}.glb`); garderAnims(d, g === 'Skeleton_Mage' ? ['Skeletons_Awaken_Floor', 'Spellcast_Summon', 'Idle_Combat', 'Taunt'] : [], /^(?!.*(IK|control)).*$/); await d.transform(resample());
  const map = mergeDocuments(base, d), dr = d.getRoot(), N = (n) => map.get(n);
  if (dr.listSkins()[0].listJoints().map((j) => j.getName()).join() !== ordre) throw new Error(`squelette différent : ${g}`);
  for (const n of dr.listNodes()) if (n.getMesh()) {
    const x = N(n), p = n.getParentNode()?.getName(), nom = n.getName(), garde = g !== 'Rogue_Hooded' || nom === 'Rogue_Head_Hooded';
    if (!garde || (os[nom] && !n.getSkin())) { x.dispose(); continue; }
    if (n.getSkin()) { x.setSkin(peau); os.Rig.addChild(x); } else os[p].addChild(x);
  }
  for (const a of dr.listAnimations()) for (const c of N(a).listChannels()) { const cible = os[c.getTargetNode()?.getName()]; if (cible) c.setTargetNode(cible); else c.dispose(); }
  for (const s of dr.listScenes()) N(s).dispose(); for (const s of dr.listSkins()) N(s).dispose(); for (const n of dr.listNodes()) if (!n.getMesh()) N(n).dispose();
}
// Le corps, les bras et les jambes ne font plus qu'un ; la barbe du barbare devient une pièce à part.
const nomme = (re) => R.listNodes().filter((n) => n.getMesh() && re.test(n.getName()));
for (const g of ['Knight', 'Barbarian', 'Mage', 'Rogue', 'Skeleton_Minion', 'Skeleton_Mage', 'Skeleton_Warrior', 'Skeleton_Rogue']) {
  const l = nomme(new RegExp(`^${g}_(Body|ArmLeft|ArmRight|LegLeft|LegRight|Cloak|Jaw|Head|Skull)$`)).filter((n) => g.startsWith('Skeleton') || !/Head/.test(n.getName())), m = l[0].getMesh();
  const prims = l.flatMap((n) => n.getMesh().listPrimitives()), une = joinPrimitives(prims.map((p) => { p.setMaterial(prims[0].getMaterial()); return p; }));
  for (const p of m.listPrimitives()) m.removePrimitive(p); m.addPrimitive(une); l[0].setName(`${g}_Corps`); for (const n of l.slice(1)) n.dispose();
}
{ const n = nomme(/^Barbarian_Head$/)[0], p = n.getMesh().listPrimitives()[0], uv = p.getAttribute('TEXCOORD_0'), pos = p.getAttribute('POSITION'), ix = p.getIndices().getArray(), poil = [], reste = [];
  for (let i = 0; i < ix.length; i += 3) { const t = [ix[i], ix[i + 1], ix[i + 2]], u = t.reduce((s, k) => s + uv.getElement(k, [])[0], 0) / 3, y = t.reduce((s, k) => s + pos.getElement(k, [])[1], 0) / 3; (u > 0.125 && u < 0.25 && y < 1.55 ? poil : reste).push(...t); }
  console.log('barbe', poil.length / 3, 'triangles, visage', reste.length / 3);
  const b = p.clone(); b.setIndices(base.createAccessor().setType('SCALAR').setArray(new Uint16Array(poil)).setBuffer(R.listBuffers()[0])); p.setIndices(base.createAccessor().setType('SCALAR').setArray(new Uint16Array(reste)).setBuffer(R.listBuffers()[0]));
  os.Rig.addChild(base.createNode('Barbe').setMesh(base.createMesh('Barbe').addPrimitive(b)).setSkin(peau)); }
await ecrire(base, 'gens.glb', { motif: /^(NORMAL|TEXCOORD_\d|JOINTS_\d|WEIGHTS_\d)$/, texture: 256 });

// --- Les monstres ---
for (const [f, noms, ref] of [['loup', ['Attack', 'Death', 'Idle', 'Gallop', 'Idle_HitReact_Left', 'Walk']], ['araignee', ['Spider_Attack', 'Spider_Death', 'Spider_Idle', 'Spider_Walk']], ['orc', ['Idle', 'Weapon', 'Punch', 'HitReact', 'Death', 'Run', 'Wave']], ['demonbleu', ['Idle', 'Weapon', 'Punch', 'HitReact', 'Death', 'Run']], ['yeti', ['Idle', 'Weapon', 'Punch', 'HitReact', 'Death', 'Run']], ['geant', ['Idle', 'Attack', 'HitRecieve', 'Death', 'Walk']], ['fantome', ['Flying_Idle', 'Punch', 'Headbutt', 'HitReact', 'Death']], ['dragon1', ['Flying_Idle', 'Punch', 'Headbutt', 'HitReact', 'Death']], ['dragon2', ['Flying_Idle', 'Punch', 'Headbutt', 'HitReact', 'Death', 'Fast_Flying']]]) {
  const d = await io.read(`${S}/m/${f}.glb`); garderAnims(d, noms, /^(?!.*(_end|PoleTarget)).*$/); await d.transform(resample()); await ecrire(d, `${f}.glb`, { motif: /^(NORMAL|TEXCOORD_\d|JOINTS_\d|WEIGHTS_\d)$/ });
}

// --- Les décors : un fichier par paquet, un objet nommé par modèle ---
const DECORS = {
  donjon: ['dungeon', 'wall wall_arched wall_window_open wall_window_closed wall_shelves wall_pillar wall_gated wall_broken wall_cracked wall_doorway floor_wood_large floor_wood_large_dark floor_tile_large floor_tile_large_rocks floor_tile_small_broken_A floor_tile_small_weeds_A floor_dirt_large floor_dirt_large_rocky barrel_large barrel_small barrel_small_stack barrel_large_decorated keg keg_decorated box_large box_small_decorated crates_stacked torch_mounted torch_lit table_long table_long_decorated_A table_medium table_medium_decorated_A table_small shelf_large shelves shelf_small_candles pillar pillar_decorated column candle_triple rubble_large rubble_half sword_shield banner_shield_red bottle_A_green bottle_B_brown bottle_C_green coin_stack_large coin_stack_medium trunk_large_A chest chest_gold stool chair plate_food_A'],
  cimetiere: ['halloween', 'arch arch_gate coffin coffin_decorated crypt fence fence_gate fence_broken fence_pillar grave_A grave_B grave_A_destroyed gravestone gravemarker_A gravemarker_B post_skull post_lantern lantern_standing lantern_hanging shrine shrine_candles tree_dead_small tree_dead_medium tree_dead_large tree_pine_orange_small tree_pine_orange_medium tree_pine_orange_large ribcage skull skull_candle bone_A bone_B floor_dirt floor_dirt_grave path_A path_B bench'],
  carte: ['hexagone', 'hex_grass hex_water hex_river_A hex_river_A_curvy hex_road_A hex_road_B mountain_A mountain_B mountain_C mountain_A_grass_trees mountain_B_grass_trees mountain_C_grass hills_A hills_B_trees hills_C trees_A_large trees_A_medium trees_A_small trees_B_large trees_B_medium tree_single_A tree_single_B rock_single_A rock_single_B rock_single_C rock_single_D rock_single_E building_blacksmith_red building_tavern_red building_home_A_red building_home_B_red building_market_red building_windmill_red building_church_blue building_castle_blue building_mine_yellow building_bridge_A building_tower_A_blue building_well_red building_destroyed cloud_big cloud_small waterlily_A waterplant_A waterplant_B tent weaponrack resource_lumber resource_stone sack bucket_water wheelbarrow'],
  meubles: ['furniture', 'rug_rectangle_A rug_oval_A shelf_B_large_decorated armchair book_set'],
};
const tous = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? tous(path.join(d, f.name)) : [path.join(d, f.name)]));
for (const [nom, [dossier, liste]] of Object.entries(DECORS)) {
  const fichiers = tous(`${S}/tele/${dossier}`), doc = await io.read(fichiers.find((f) => /\.(gltf|glb)$/.test(f))); for (const s of doc.getRoot().listScenes()) s.dispose(); const sc = doc.createScene('decor');
  for (const k of liste.split(' ')) {
    const f = fichiers.find((x) => new RegExp(`^${k}(\\.gltf|\\.glb|\\.gltf\\.glb)$`).test(path.basename(x))); if (!f) { console.log('  absent :', k); continue; }
    const d = await io.read(f), map = mergeDocuments(doc, d), n = doc.createNode(k); for (const s of d.getRoot().listScenes()) { for (const x of s.listChildren()) n.addChild(map.get(x)); map.get(s).dispose(); } sc.addChild(n);
  }
  for (const a of doc.getRoot().listAnimations()) a.dispose();
  await ecrire(doc, `${nom}.glb`, { texture: 512 });
}
