// Fabrique icon-192.png et icon-512.png à partir des dessins du jeu (à relancer si le logo change).
import { chromium } from 'playwright';
import fs from 'node:fs';
const b = await chromium.launch(), p = await b.newPage(); await p.goto(process.env.ADRESSE);
for (const t of [192, 512]) {
  const u = await p.evaluate(async (t) => { const D = await import('./js/dessin.js'), k = document.createElement('canvas'); k.width = k.height = t; const c = k.getContext('2d'); c.scale(t / 200, t / 200); c.fillStyle = '#2a1719'; c.fillRect(0, 0, 200, 200); D.lueur(c, 100, 110, 130, '255,120,40', 0.85); D.flamme(c, 100, 162, 1.75, 1.1); D.dessinerPiece(c, { type: 'epee', style: 'lourd', qualite: 4, pommeau: 0, etat: 100 }, 100, 104, 1.05, Math.PI); return k.toDataURL(); }, t);
  fs.writeFileSync(`${process.env.SORTIE || '.'}/icon-${t}.png`, Buffer.from(u.split(',')[1], 'base64'));
}
await b.close();
