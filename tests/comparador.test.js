import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareCandidates, percentage, delta } from '../src/lib/comparador.js';
const c=(siglas,nome,votos)=>({siglas,nome,votos});
test('correspondencia exacta, ausencias e candidaturas con siglas iguais',()=>{
 const rows=compareCandidates([c('X','Unha',100),c('X','Outra',10),c('Y','Só A',0)],[c('X','Unha',120),c('X','Outra',20),c('Z','Só B',5)]);
 assert.equal(rows.length,4);
 assert.equal(rows.find(r=>r.nome==='Unha').right.votos,120);
 assert.equal(rows.find(r=>r.nome==='Só A').left.votos,0);
 assert.equal(rows.find(r=>r.nome==='Só A').right,null);
 assert.equal(rows.find(r=>r.nome==='Só B').left,null);
});
test('non asociar identidades duplicadas e calcular puntos sen confundir cero e ausencia',()=>{
 const rows=compareCandidates([c('X','Nome',1),c('X','Nome',2)],[c('X','Nome',3)]);
 assert.equal(rows.length,3); assert.ok(rows.every(r=>!r.left||!r.right));
 assert.equal(percentage(0,100),0);assert.equal(percentage(2,0),null);assert.equal(percentage(undefined,100),null);
 assert.equal(delta(20,25),5);assert.equal(delta(null,25),null);
});
