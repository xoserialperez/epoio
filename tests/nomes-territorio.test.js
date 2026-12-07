import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nomeTerritorio} from '../src/lib/nomes-territorio.js';
const s={tipo_eleccion:'L',data:'2023-05-28',nivel:'seccion',distrito:'01',seccion:'0001',mesa:''};
const local={data_eleccion:'2023-05-28',tipo_eleccion:'Municipais',distrito:'01',seccion:'001',mesa:'A',local_electoral:'A Galiña Azul'};
test('O código mantense e o local identifícase como referencia de 2023',()=>{
 assert.equal(nomeTerritorio(s,[local],[s]),'Sección 01-0001 · A Galiña Azul (local de referencia: 2023)');
 assert.equal(nomeTerritorio({...s,tipo_eleccion:'G'},[local],[{...s,tipo_eleccion:'G'}]),'Sección 01-0001 · A Galiña Azul (local de referencia: 2023)');
 assert.equal(nomeTerritorio({...s,data:'2019-05-26'},[local],[{...s,data:'2019-05-26'}]),'Sección 01-0001 · A Galiña Azul (local de referencia: 2023)');
 assert.equal(nomeTerritorio({...s,nivel:'municipio'},[local],[s]),'Total municipal');
});
test('Non asigna locais cando a normalización produce ambigüidade',()=>{
 assert.equal(nomeTerritorio(s,[local],[s,{...s,seccion:'001'}]),'Sección 01-0001');
});
