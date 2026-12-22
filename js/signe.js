// La justesse d'un signe tracé au doigt : part du modèle couverte × part du tracé qui suit le modèle.
export const semis = (l, n = 64) => { const d = l.slice(1).map((p, i) => Math.hypot(p[0] - l[i][0], p[1] - l[i][1])), tot = d.reduce((a, b) => a + b, 0) || 1, r = []; let i = 0, fait = 0; for (let k = 0; k < n; k++) { const but = tot * k / (n - 1); while (i < d.length - 1 && fait + d[i] < but) fait += d[i++]; const f = d[i] ? Math.min(1, (but - fait) / d[i]) : 0; r.push([l[i][0] + (l[i + 1][0] - l[i][0]) * f, l[i][1] + (l[i + 1][1] - l[i][1]) * f]); } return r; };
export function noterSigne(modele, trace, tol = 0.24) {
  if (trace.length < 2) return 0;
  const m = semis(modele), t = semis(trace), part = (a, b) => a.filter(([x, y]) => b.some(([u, v]) => Math.hypot(x - u, y - v) < tol)).length / a.length;
  return part(m, t) * part(t, m);
}
