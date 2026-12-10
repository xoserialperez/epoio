import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { grupo, votosGrupo } from '../src/lib/series-voto.js';
test('agrupa variantes coñecidas sen asociar partidos distintos', () => {
  for (const [siglas, expected] of [['AP','AP / PP'],['PP_PARTIDO_POPULAR','AP / PP'],['BNG','BNG'],['B.N.G.','BNG'],['P_SDE_G_PSOE','PSOE / PSdeG'],['PS G/PSOE','PSOE / PSdeG']]) assert.equal(grupo({siglas,nome:''}),expected);
  for (const siglas of ['BNG-NONVERIFICADO','BNG-AGORA R','AP-PDP-UL','PSOE-PROG.']) assert.ok(grupo({siglas,nome:''}).startsWith('['));
  assert.notEqual(grupo({siglas:'PSP-US',nome:'Outro'}),'PSOE / PSdeG');
});
test('non suma coincidencias ambiguas nin converte ausencia en cero', () => {
 const cs=[{siglas:'AP',nome:'AP',votos:12},{siglas:'PP',nome:'PP',votos:8}];
 assert.equal(votosGrupo(cs,'AP / PP'),null);
 assert.equal(votosGrupo(cs,'BNG'),null);
 assert.equal(votosGrupo([{siglas:'PP',nome:'PP',votos:0}],'AP / PP'),0);
});

test('As cores de candidaturas sen catálogo son estables e non dependen da orde', async () => { const {corPartido}=await import('../src/lib/partidos.js'); const c={siglas:'XYZ',nome:'Candidatura local'}; assert.equal(corPartido(c),corPartido({...c})); });

test('Coalicións con siglas BNG mantéñense separadas do BNG en solitario', () => { for(const nome of ['BLOQUE NACIONALISTA GALEGO - GALEUSCA','BLOQUE NACIONALISTA GALEGO (EUROPA DOS POBOS-VERDES)','BLOQUE NACIONALISTA GALEGO - OS POBOS DECIDEN']) assert.notEqual(grupo({siglas:'BNG',nome}),'BNG'); });


test('BNG e as variantes de 2015 comparten serie e os nomes descoñecidos ignoran maiúsculas', () => {
 for (const c of [{siglas:'BNG',nome:'BLOQUE NACIONALISTA GALEGO-ASEMBLEAS ABERTAS'}, {siglas:'BNG-AA',nome:'Bloque Nacionalista Galego-Asembleas Abertas'}, {siglas:'Bloque Nacionalista Galego',nome:'Bloque Nacionalista Galego'}]) assert.equal(grupo(c),'BNG');
 assert.equal(grupo({siglas:'Exemplo',nome:'Candidatura Local'}),grupo({siglas:'EXEMPLO',nome:'CANDIDATURA LOCAL'}));
});
