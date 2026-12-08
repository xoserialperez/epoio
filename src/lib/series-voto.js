import { resolveParty } from './partidos.js';
export const grupo = c => resolveParty(c).grupo;
export const nomeGrupo = c => { const p=resolveParty(c); return p.grupo.startsWith('[') ? p.nome : p.grupo; };
// Ambigüidade: dúas candidaturas no mesmo grupo e convocatoria non se suman.
export function votosGrupo(candidaturas, key) {
  const matches = candidaturas.filter(c => grupo(c) === key);
  return matches.length === 1 ? matches[0].votos : null;
}
