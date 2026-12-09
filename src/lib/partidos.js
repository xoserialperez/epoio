// Só equivalencias explícitas; as coalicións non verificadas quedan independentes.
const catalogo = [
  { id:'pp', nome:'PP', grupo:'AP / PP', cor:'#326ca2', alias:['PP','P.P.','PP_PARTIDO_POPULAR'] },
  { id:'ap', nome:'AP', grupo:'AP / PP', cor:'#326ca2', alias:['AP'] },
  { id:'bng', nome:'BNG', grupo:'BNG', cor:'#287b90', alias:['BNG','B.N.G.'] },
  { id:'psoe', nome:'PSdeG-PSOE', grupo:'PSOE / PSdeG', cor:'#b13442', alias:['PSOE','P.S.O.E.','PSDEG-PSOE','P_SDE_G_PSOE','PS G/PSOE','PSG-PSOE','PSDG-PSOE'] },
  { id:'indep1987', nome:'IP.', grupo:null, cor:'#6f6354', alias:['IP.'] },
  { id:'png', nome:'PNG', grupo:null, cor:'#61784b', alias:['PNG'] },
  { id:'avpoio', nome:'AVPOIO', grupo:null, cor:'#8a6743', alias:['AVPOIO'] },
  { id:'cng', nome:'CNG', grupo:null, cor:'#347c77', alias:['CNG'] },
  { id:'vpu', nome:'VPU', grupo:null, cor:'#6f6354', alias:['VPU'] },
  { id:'psgeg', nome:'PSG-EG', grupo:null, cor:'#93475a', alias:['PSG-EG'] },
  { id:'eu', nome:'EU', grupo:null, cor:'#84475d', alias:['EU'] },
  { id:'dg', nome:'DG', grupo:null, cor:'#5e6890', alias:['DG'] },
  { id:'apoio', nome:'aPOIO', grupo:null, cor:'#725692', alias:['aPOIO'] },
  { id:'sonpoio', nome:'SON DE POIO', grupo:null, cor:'#57734a', alias:['SON DE POIO'] },
  { id:'cxgcctt', nome:'CxG-CCTT', grupo:null, cor:'#776341', alias:['CxG-CCTT'] },
  { id:'cds', nome:'CDS', grupo:null, cor:'#64498c', alias:['CDS','C.D.S.'] },
  { id:'idep', nome:'I DE P', grupo:null, cor:'#80672b', alias:['I DE P'] },
  { id:'mxp', nome:'MXP', grupo:null, cor:'#80672b', alias:['MXP'] }
];
const normalizar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const indice = new Map();
for (const p of catalogo) for (const alias of p.alias) { const k=normalizar(alias); if(indice.has(k) && indice.get(k)!==p) throw new Error(`Alias duplicado: ${alias}`); indice.set(k,p); }
export function resolveParty(c) {
  // As mesmas siglas apareceron en coalicións distintas; non atribuír os seus votos nin escanos ao BNG en solitario.
  const coalicionsBng = new Set([
    'BLOQUE NACIONALISTA GALEGO - GALEUSCA',
    'BLOQUE NACIONALISTA GALEGO (EUROPA DOS POBOS-VERDES)',
    'BLOQUE NACIONALISTA GALEGO - OS POBOS DECIDEN',
    'BLOQUE NACIONALISTA GALEGO-ASEMBLEAS ABERTAS'
  ].map(normalizar));
  const coalicion=normalizar(c.siglas)==='BNG' && coalicionsBng.has(normalizar(c.nome));
  if (coalicion && normalizar(c.nome)===normalizar('BLOQUE NACIONALISTA GALEGO-ASEMBLEAS ABERTAS')) return {id:'bngaa',nome:c.nome,grupo:JSON.stringify([c.siglas,c.nome]),cor:'#287b90',originalName:c.nome};
  const p=coalicion ? undefined : indice.get(normalizar(c.siglas));
  if (p) return {...p, grupo:p.grupo || JSON.stringify([c.siglas,c.nome]), originalName:c.nome};
  const cores=['#6c4a78','#7a5528','#315f73','#82614c','#536733','#874f5a','#325f52','#5d587c'];
  const chave=JSON.stringify([c.siglas,c.nome]);
  let hash=0; for (const letra of chave) hash=(hash*31+letra.codePointAt(0))>>>0;
  return {id:null,nome:coalicion ? c.nome : c.siglas,grupo:chave,cor:cores[hash%cores.length],originalName:c.nome};
}
export const corPartido = c => resolveParty(c).cor;
