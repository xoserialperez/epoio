import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { grupo, votosGrupo } from '../src/lib/series-voto.js';
test('agrupa variantes coñecidas sen asociar partidos distintos', () => {
  for (const [siglas, expected] of [['AP','AP / PP'],['AP-PDP-UL','AP / PP'],['PP_PARTIDO_POPULAR','AP / PP'],['BNG_NOS_BNG_NOS_CANDIDATURA_GALEGA','BNG'],['BNG-AGORA R','BNG'],['P_SDE_G_PSOE','PSOE / PSdeG'],['PS G/PSOE','PSOE / PSdeG'],['PSOE-PROG.','PSOE / PSdeG']]) assert.equal(grupo({siglas,nome:''}),expected);
  assert.notEqual(grupo({siglas:'PSP-US',nome:'Outro'}),'PSOE / PSdeG');
});
test('non suma coincidencias ambiguas nin converte ausencia en cero', () => {
 const cs=[{siglas:'AP',nome:'AP',votos:12},{siglas:'PP',nome:'PP',votos:8}];
 assert.equal(votosGrupo(cs,'AP / PP'),null);
 assert.equal(votosGrupo(cs,'BNG'),null);
 assert.equal(votosGrupo([{siglas:'PP',nome:'PP',votos:0}],'AP / PP'),0);
});
