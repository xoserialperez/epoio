import { grupo } from './series-voto.js';

// Non se infire que unha candidatura ausente obtivese cero votos.
export function variacionCandidatura(candidatura, actual, anterior) {
  if (!actual || !anterior) return null;
  const key = grupo(candidatura);
  const presentes = actual.candidaturas.filter(c => grupo(c) === key);
  const previas = anterior.candidaturas.filter(c => grupo(c) === key);
  if (presentes.length !== 1 || previas.length !== 1) return null;
  const votosActual = presentes[0].votos;
  const votosAnterior = previas[0].votos;
  if (votosActual == null || votosAnterior == null) return null;
  const puntos = actual.votos_validos > 0 && anterior.votos_validos > 0
    ? 100 * votosActual / actual.votos_validos - 100 * votosAnterior / anterior.votos_validos
    : null;
  return { votos: votosActual - votosAnterior, puntos };
}
