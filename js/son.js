// Sons et musique fabriqués avec WebAudio (aucun fichier). Mélodie originale, tirée au hasard dans un mode ancien.
let ctx = null, sons = null, musique = null, minuteur = null;
let vol = { sons: 0.8, musique: 0.5 };

export function regler(v) { vol = { ...vol, ...v }; if (ctx) { sons.gain.setTargetAtTime(vol.sons, ctx.currentTime, 0.05); musique.gain.setTargetAtTime(vol.musique * 0.5, ctx.currentTime, 0.05); } }
export function reveiller() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      sons = ctx.createGain(); sons.connect(ctx.destination); musique = ctx.createGain(); musique.connect(ctx.destination);
      regler({}); jouerMusique();
    }
    if (ctx.state !== 'running' && !document.hidden) ctx.resume();
  } catch { ctx = null; }
}
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });

function note(f, d = 0.15, o = {}) {
  const t = ctx.currentTime + (o.a || 0), s = ctx.createOscillator(), g = ctx.createGain();
  s.type = o.type || 'triangle'; s.frequency.setValueAtTime(f, t); if (o.vers) s.frequency.exponentialRampToValueAtTime(o.vers, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.vol || 0.15, t + (o.att || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(g).connect(o.vers2 || sons); s.start(t); s.stop(t + d + 0.05);
}
function souffle(d = 0.3, filtre = 900, v = 0.2, a = 0) {
  const n = Math.floor(ctx.sampleRate * d), b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = filtre; f.Q.value = 0.7; g.gain.value = v; s.connect(f).connect(g).connect(sons); s.start(ctx.currentTime + a);
}
const S = {
  touche: () => note(320, 0.05, { vol: 0.06 }),
  marteau: () => { for (const [f, v] of [[1180, 0.14], [1770, 0.09], [2640, 0.06], [3510, 0.03]]) note(f * (0.98 + Math.random() * 0.04), 0.5, { type: 'sine', vol: v }); souffle(0.05, 2500, 0.3); },
  rate: () => { note(170, 0.16, { type: 'square', vol: 0.05 }); souffle(0.08, 600, 0.25); },
  feu: () => souffle(0.5, 420, 0.25),
  trempe: () => { souffle(1.2, 3600, 0.4); souffle(0.7, 900, 0.3); },
  or: () => { note(1320, 0.12, { type: 'sine', vol: 0.12 }); note(1760, 0.22, { type: 'sine', vol: 0.12, a: 0.07 }); },
  non: () => note(210, 0.2, { vers: 150, vol: 0.12 }),
  coup: () => { souffle(0.09, 700, 0.45); note(120, 0.1, { vers: 60, vol: 0.2 }); },
  frappe: () => { souffle(0.07, 2200, 0.25); note(700, 0.1, { type: 'sine', vol: 0.06 }); },
  brise: () => { souffle(0.3, 3000, 0.4); note(900, 0.3, { vers: 120, type: 'square', vol: 0.06 }); },
  sort: () => { [440, 660, 990, 1320].forEach((f, i) => note(f, 0.28, { type: 'sine', vol: 0.08, a: i * 0.04, vers: f * 1.5 })); souffle(0.4, 1500, 0.18); },
  impact: () => { souffle(0.16, 1100, 0.35); note(520, 0.2, { type: 'sine', vers: 140, vol: 0.12 }); },
  peur: () => { note(260, 0.8, { vers: 90, type: 'sawtooth', vol: 0.05 }); },
  tombe: () => note(200, 0.5, { vers: 55, vol: 0.25 }),
  mort: () => [220, 208, 165, 110].forEach((f, i) => note(f, 1.1, { type: 'sine', vol: 0.17, a: i * 0.42, att: 0.05 })),
  soin: () => [523, 659, 784].forEach((f, i) => note(f, 0.3, { type: 'sine', vol: 0.09, a: i * 0.07 })),
  gagne: () => [392, 523, 659, 784].forEach((f, i) => note(f, 0.4, { vol: 0.14, a: i * 0.12 })),
  niveau: () => [523, 659, 784, 1047].forEach((f, i) => note(f, 0.35, { vol: 0.12, a: i * 0.09 })),
  cor: () => { note(196, 0.7, { type: 'sawtooth', vol: 0.06, att: 0.08 }); note(294, 0.9, { type: 'sawtooth', vol: 0.06, a: 0.35, att: 0.08 }); },
};
export function jouer(n) { if (ctx && ctx.state === 'running' && vol.sons > 0) try { S[n]?.(); } catch { /* le son n'est jamais indispensable */ } }

const GAMME = [146.8, 164.8, 174.6, 196, 220, 246.9, 261.6, 293.7, 329.6, 349.2, 392]; // ré dorien
let degre = 4, temps = 0;
function jouerMusique() {
  clearInterval(minuteur);
  minuteur = setInterval(() => {
    if (ctx.state !== 'running' || vol.musique <= 0) return;
    if (temps % 8 === 0) { const b = [73.4, 65.4, 87.3, 98][Math.floor(temps / 8) % 4]; note(b, 3.2, { type: 'sine', vol: 0.2, att: 0.08, vers2: musique }); note(b * 1.5, 3, { type: 'sine', vol: 0.09, att: 0.1, vers2: musique }); }
    if (temps % 2 === 0 ? Math.random() < 0.72 : Math.random() < 0.28) { degre = Math.max(0, Math.min(GAMME.length - 1, degre + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)])); note(GAMME[degre] * 2, 1.1, { vol: 0.1, vers2: musique }); }
    temps++;
  }, 400);
}
