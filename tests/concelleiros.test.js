import {test} from 'node:test';
import assert from 'node:assert/strict';
import {concelleiros,variacionEscanos,eleccionsConcelleiros} from '../src/lib/concelleiros.js';
test('O resultado oficial de 2023 suma a corporación, preservando cero e ausencia',()=>{
 const e=eleccionsConcelleiros['2023-05-28'];
 assert.equal(Object.values(e.resultados).reduce((a,b)=>a+b,0),e.total);
 assert.equal(concelleiros('2023-05-28',{siglas:'MXP',nome:'Movemento X Poio'}),0);
 assert.equal(concelleiros('1980-01-01',{siglas:'BNG',nome:'BNG'}),null);
});
test('Variación require ambos datos',()=>{
 assert.equal(variacionEscanos(3,5),-2);assert.equal(variacionEscanos(5,3),2);assert.equal(variacionEscanos(3,3),0);assert.equal(variacionEscanos(0,null),null);
});

test('As actas oficiais incorporadas suman o total de cada corporación',()=>{ for(const [data,e] of Object.entries(eleccionsConcelleiros)) if(data!=='1987-06-10') assert.equal(Object.values(e.resultados).reduce((a,b)=>a+b,0),e.total); assert.equal(concelleiros('2007-05-27',{siglas:'I DE P',nome:'INDEPENDIENTES DE POIO'}),0); assert.equal(concelleiros('2003-05-25',{siglas:'CDS',nome:'CENTRO DEMOCRATICO SOCIAL'}),1); });

test('O resultado da coalición de 2015 non se atribúe ao BNG en solitario',()=>{ const coalicion={siglas:'BNG',nome:'BLOQUE NACIONALISTA GALEGO-ASEMBLEAS ABERTAS'}; assert.equal(concelleiros('2015-05-24',coalicion),7); assert.equal(concelleiros('2015-05-24',{siglas:'BNG',nome:'BLOQUE NACIONALISTA GALEGO'}),null); assert.equal(concelleiros('2019-05-26',{siglas:'aPOIO',nome:'AVANTE POIO-MAREAS LOCAIS'}),1); });

test('As formacións de 1991 e as formacións locais semellantes son independentes',()=>{ assert.equal(concelleiros('1991-05-26',{siglas:'CNG',nome:'CONVERXENCIA NACIONALISTA GALEGA'}),4); assert.equal(concelleiros('1991-05-26',{siglas:'BNG',nome:'BLOQUE NACIONALISTA GALEGO'}),2); assert.equal(concelleiros('1999-06-13',{siglas:'AVPOIO',nome:'ALTERNATIVA VECIÑAL DE POIO'}),1); assert.equal(concelleiros('1999-06-13',{siglas:'aPOIO',nome:'AVANTE POIO-MAREAS LOCAIS'}),null); });

test('O escano disputado de 1987 non se atribúe e os outros 16 son coñecidos',()=>{ const e=eleccionsConcelleiros['1987-06-10']; assert.equal(Object.values(e.resultados).reduce((a,b)=>a+(b??0),0),16); assert.equal(concelleiros('1987-06-10',{siglas:'PSDG-PSOE',nome:'PSOE'}),null); assert.equal(concelleiros('1987-06-10',{siglas:'PSG-EG',nome:'PSG-EG'}),null); assert.equal(concelleiros('1987-06-10',{siglas:'IP.',nome:'PARTIDO POLITICO INDEPENDIENTE DE POYO'}),7); });

test('As agrupacións con siglas iguais de 1979 son candidaturas diferentes',()=>{ assert.equal(concelleiros('1979-04-03',{siglas:'Electores /',nome:'Agrupación de Electores 1'}),4); assert.equal(concelleiros('1979-04-03',{siglas:'Electores /',nome:'Agrupación de Electores 2'}),0); assert.equal(concelleiros('1979-04-03',{siglas:'Electores /',nome:'Sen identificar'}),null); assert.equal(concelleiros('1983-05-08',{siglas:'CIGA',nome:'Converxencia de Independentes de Galicia'}),3); });
