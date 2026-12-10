import { grupo } from './series-voto.js';
// Unha candidatura ausente é descoñecida; só se comparan grupos inequívocos.
export function compareCandidates(a, b) {
  const key = grupo;
  const groups = new Map();
  for (const [side, list] of [[0, a], [1, b]]) {
    for (const c of list) {
      const k = key(c);
      if (!groups.has(k)) groups.set(k, [[], []]);
      groups.get(k)[side].push(c);
    }
  }
  const out = [];
  for (const [identity, [left, right]] of groups) {
    const exemplar = left[0] ?? right[0];
    const { siglas, nome } = exemplar;
    // Duplicate identities cannot be matched reliably; keep every record visible.
    if (left.length <= 1 && right.length <= 1) out.push({siglas, nome, left: left[0] ?? null, right: right[0] ?? null});
    else {
      for (const c of left) out.push({siglas, nome, left:c, right:null});
      for (const c of right) out.push({siglas, nome, left:null, right:c});
    }
  }
  return out.sort((x,y) => Math.max(y.left?.votos ?? 0,y.right?.votos ?? 0)-Math.max(x.left?.votos ?? 0,x.right?.votos ?? 0) || x.siglas.localeCompare(y.siglas));
}
export function percentage(votes, valid) { return votes == null || valid == null || valid <= 0 ? null : votes * 100 / valid; }
export function delta(a, b) { return a == null || b == null ? null : b - a; }

