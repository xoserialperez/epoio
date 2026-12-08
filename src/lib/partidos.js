// Só equivalencias explícitas; as coalicións non verificadas quedan independentes.
const catalogo = [
  { id:'pp', nome:'PP', grupo:'AP / PP', cor:'#326ca2', alias:['PP','P.P.','PP_PARTIDO_POPULAR'] },
  { id:'ap', nome:'AP', grupo:'AP / PP', cor:'#326ca2', alias:['AP'] },
  { id:'bng', nome:'BNG', grupo:'BNG', cor:'#287b90', alias:['BNG','B.N.G.'] },
  { id:'psoe', nome:'PSdeG-PSOE', grupo:'PSOE / PSdeG', cor:'#b13442', alias:['PSOE','P.S.O.E.','PSDEG-PSOE','P_SDE_G_PSOE','PS G/PSOE','PSG-PSOE','PSDG-PSOE'] },
  { id:'cds', nome:'CDS', grupo:null, cor:'#64498c', alias:['CDS','C.D.S.'] },
  { id:'idep', nome:'I DE P', grupo:null, cor:'#80672b', alias:['I DE P'] },
  { id:'mxp', nome:'MXP', grupo:null, cor:'#80672b', alias:['MXP'] }
];
const normalizar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const indice = new Map();
for (const p of catalogo) for (const alias of p.alias) { const k=normalizar(alias); if(indice.has(k) && indice.get(k)!==p) throw new Error(`Alias duplicado: ${alias}`); indice.set(k,p); }
export function resolveParty(c) {
  const p=indice.get(normalizar(c.siglas));
  if (p) return {...p, grupo:p.grupo || JSON.stringify([c.siglas,c.nome]), originalName:c.nome};
  return {id:null,nome:c.siglas,grupo:JSON.stringify([c.siglas,c.nome]),cor:'#526b65',originalName:c.nome};
}
export const corPartido = c => resolveParty(c).cor;
