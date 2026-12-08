import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nomeTerritorio} from '../src/lib/nomes-territorio.js';
const s={tipo_eleccion:'L',data:'2023-05-28',nivel:'seccion',distrito:'01',seccion:'0001',mesa:''};
const local={data_eleccion:'2023-05-28',tipo_eleccion:'Municipais',distrito:'01',seccion:'001',mesa:'A',local_electoral:'A Galiña Azul'};
test('Mostra a localidade xunto ao código e sinala a referencia histórica',()=>{
 assert.equal(nomeTerritorio(s,[local],[s]),'Sección 01-0001 · Portosanto');
 assert.equal(nomeTerritorio({...s,tipo_eleccion:'G'},[local],[{...s,tipo_eleccion:'G'}]),'Sección 01-0001 · Portosanto (referencia 2023)');
 assert.equal(nomeTerritorio({...s,nivel:'mesa',mesa:'A'},[local],[s]),'Mesa 01-0001-A · Portosanto');
 assert.equal(nomeTerritorio({...s,nivel:'municipio'},[local],[s]),'Total municipal');
});
test('Non asigna nomes cando os códigos son ambiguos ou falta a correspondencia',()=>{
 assert.equal(nomeTerritorio(s,[local],[s,{...s,seccion:'001'}]),'Sección 01-0001');
 assert.equal(nomeTerritorio(s,[],[s]),'Sección 01-0001');
 assert.equal(nomeTerritorio({...s,nivel:'mesa',mesa:'B'},[local],[s]),'Mesa 01-0001-B');
 assert.equal(nomeTerritorio({...s,tipo_eleccion:'G',nivel:'mesa',mesa:'A'},[local],[{...s,tipo_eleccion:'G'}]),'Mesa 01-0001-A');
});
test('A relación cobre as once seccións achegadas',()=>{
 for (const [distrito,seccion,nome] of [['01','001','Portosanto'],['01','002','A Seca'],['01','003','A Seca'],['01','004','Viñas'],['01','005','Campelo'],['01','006','Casa Rosada'],['01','007','Viñas'],['01','008','Viñas'],['02','001','Combarro'],['02','002','Samieira'],['02','003','Raxó']]) {
  const section={...s,distrito,seccion};
  assert.equal(nomeTerritorio(section,[{...local,distrito,seccion}],[section]),`Sección ${distrito}-${seccion} · ${nome}`);
 }
});
