import {test} from 'node:test';
import assert from 'node:assert/strict';
import {concelleiros,variacionEscanos,eleccionsConcelleiros} from '../src/lib/concelleiros.js';
test('O resultado oficial de 2023 suma a corporación, preservando cero e ausencia',()=>{
 const e=eleccionsConcelleiros['2023-05-28'];
 assert.equal(Object.values(e.resultados).reduce((a,b)=>a+b,0),e.total);
 assert.equal(concelleiros('2023-05-28',{siglas:'MXP',nome:'Movemento X Poio'}),0);
 assert.equal(concelleiros('2019-05-26',{siglas:'BNG',nome:'BNG'}),null);
});
test('Variación require ambos datos',()=>{
 assert.equal(variacionEscanos(3,5),-2);assert.equal(variacionEscanos(5,3),2);assert.equal(variacionEscanos(3,3),0);assert.equal(variacionEscanos(0,null),null);
});
