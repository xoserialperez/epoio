import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ambitoConsultable,resolverAmbito} from '../src/lib/ambito.js';
const municipio={nivel:'municipio'},section={nivel:'seccion',distrito:'01',seccion:'0001',mesa:''},other={nivel:'seccion',distrito:'02',seccion:'0001',mesa:''},mesa={nivel:'mesa',distrito:'01',seccion:'001',mesa:'A'};
test('O ámbito consultable só inclúe municipio e sección',()=>{assert.equal(ambitoConsultable(municipio),true);assert.equal(ambitoConsultable(section),true);assert.equal(ambitoConsultable(mesa),false)});
test('Ligazóns antigas de mesa conducen á sección correcta, sen adiviñar se hai ambigüidade',()=>{assert.equal(resolverAmbito('mesa:01:001:A',[municipio,section,other]),'seccion:01:0001:');assert.equal(resolverAmbito('mesa:01:001:A',[municipio,section,{...section,seccion:'001'}]),'municipio');assert.equal(resolverAmbito('mesa:01:009:A',[municipio,section]),'municipio')});
