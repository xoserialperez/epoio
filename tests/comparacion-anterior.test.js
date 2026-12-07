import { test } from 'node:test';
import assert from 'node:assert/strict';
import { variacionCandidatura } from '../src/lib/comparacion-anterior.js';
const c = (siglas, votos, nome = siglas) => ({ siglas, nome, votos });
const resultado = (votos_validos, candidaturas) => ({ votos_validos, candidaturas });

test('compara votos e puntos porcentuais usando os votos válidos de cada convocatoria', () => {
  const actual = resultado(1200, [c('PP', 500)]);
  const anterior = resultado(1000, [c('PP', 450)]);
  const v = variacionCandidatura(actual.candidaturas[0], actual, anterior);
  assert.equal(v.votos, 50);
  assert.ok(Math.abs(v.puntos - (-3.3333333333)) < 1e-8);
});

test('recoñece series históricas e preserva votos cero', () => {
  const actual = resultado(100, [c('PP', 0)]);
  const anterior = resultado(100, [c('AP', 20)]);
  assert.deepEqual(variacionCandidatura(actual.candidaturas[0], actual, anterior), {votos: -20, puntos: -20});
});

test('non inventa datos ausentes nin resolve candidaturas ambiguas', () => {
  const actual = resultado(100, [c('PP', 20)]);
  assert.equal(variacionCandidatura(actual.candidaturas[0], actual, null), null);
  assert.equal(variacionCandidatura(actual.candidaturas[0], actual, resultado(100, [c('BNG', 20)])), null);
  assert.equal(variacionCandidatura(actual.candidaturas[0], actual, resultado(100, [c('PP', 10), c('AP', 10)])), null);
  assert.deepEqual(variacionCandidatura(actual.candidaturas[0], actual, resultado(null, [c('PP', 10)])), {votos: 10, puntos: null});
});
