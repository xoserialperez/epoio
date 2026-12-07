// Agrupación explícita de candidaturas para comparar series históricas.
export function grupo(c) {
  const s = c.siglas.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, '');
  if (s === 'AP' || s.startsWith('APPDP') || s === 'PP' || s.startsWith('PPPARTIDOPOPULAR')) return 'AP / PP';
  if (s === 'BNG' || s.startsWith('BNG')) return 'BNG';
  if (s === 'PSOE' || s.startsWith('PSOEPROG') || s.startsWith('PSDEGPSOE') || s.startsWith('PSDGPSOE') || s.startsWith('PSGPSOE')) return 'PSOE / PSdeG';
  return JSON.stringify([c.siglas,c.nome]);
}
export function nomeGrupo(c) { const g=grupo(c); return g.startsWith('[') ? c.siglas : g; }
// Ambigüidade: dúas candidaturas no mesmo grupo e convocatoria non se suman.
export function votosGrupo(candidaturas, key) {
  const matches = candidaturas.filter(c => grupo(c) === key);
  return matches.length === 1 ? matches[0].votos : null;
}
