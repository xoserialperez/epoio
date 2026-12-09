import { resolveParty } from './partidos.js';
// Escrutinio definitivo publicado pola Xunta Electoral Central, BOE 244/2023, p. 136757.
/** @type {Record<string, {total:number, fonte:string, verifiedAt:string, resultados:Record<string,number|null>}>} */
export const eleccionsConcelleiros = {
  // Reprodución dos ficheiros do Ministerio: a descarga directa non estaba dispoñible.
  '1979-04-03': { total:17, fonte:'https://github.com/JaimeObregon/infoelectoral/blob/main/files/municipales/04197904_MUNI/06047904.DAT', verifiedAt:'2026-12-09', resultados:{ucd:6,electores1979a:4,bnpg:3,psoe:2,cd:2,electores1979b:0} },
  '1983-05-08': { total:17, fonte:'https://github.com/JaimeObregon/infoelectoral/blob/main/files/municipales/04198305_MUNI/06048305.DAT', verifiedAt:'2026-12-09', resultados:{indep1:6,ap1983:4,ciga:3,psoe:3,bng:1,indep3:0,indep4:0,pg:0,indep5:0,indep2:0,cds:0} },
  // Hai discrepancia sobre un dos 17 escanos; descoñecido non é cero.
  '1987-06-10': { total:17, fonte:'https://www.boe.es/boe/dias/1987/12/02/pdfs/A35746-35750.pdf#page=3', verifiedAt:'2026-12-09', resultados:{ap:7,indep1987:7,cds:1,bng:1,png:0,psoe:null,psgeg:null} },
  '1991-05-26': { total:17, fonte:'https://www.boe.es/boe/dias/1991/07/20/pdfs/C00001-01052.pdf#page=757', verifiedAt:'2026-12-09', resultados:{pp:8,cng:4,psoe:2,bng:2,cds:1,vpu:0,psgeg:0,eu:0} },
  '1995-05-28': { total:17, fonte:'https://www.boe.es/boe/dias/1995/07/21/pdfs/C00001-01166.pdf#page=832', verifiedAt:'2026-12-09', resultados:{pp:8,bng:6,psoe:3} },
  '1999-06-13': { total:17, fonte:'https://www.boe.es/boe/dias/1999/07/27/pdfs/C00001-01182.pdf#page=849', verifiedAt:'2026-12-09', resultados:{bng:9,pp:5,psoe:2,avpoio:1,dg:0} },
  '2003-05-25': { total:17, fonte:'https://www.boe.es/boe/dias/2003/07/03/pdfs/C00001-00700.pdf#page=509', verifiedAt:'2026-12-08', resultados:{pp:5,psoe:2,bng:9,cds:1} },
  '2007-05-27': { total:17, fonte:'https://www.boe.es/boe/dias/2007/07/07/pdfs/C00001-00624.pdf#page=442', verifiedAt:'2026-12-08', resultados:{pp:7,psoe:3,bng:7,idep:0} },
  '2011-05-22': { total:17, fonte:'https://www.boe.es/boe/dias/2011/07/27/pdfs/BOE-A-2011-12958.pdf#page=627', verifiedAt:'2026-12-08', resultados:{pp:7,psoe:2,bng:8} },
  '2015-05-24': { total:17, fonte:'https://www.boe.es/boe/dias/2015/08/11/pdfs/BOE-A-2015-9031.pdf#page=659', verifiedAt:'2026-12-08', resultados:{pp:7,psoe:3,bngaa:7,sonpoio:0,cxgcctt:0} },
  '2019-05-26': { total:17, fonte:'https://www.boe.es/boe/dias/2019/09/17/pdfs/BOE-A-2019-13263.pdf#page=430', verifiedAt:'2026-12-08', resultados:{pp:8,psoe:3,bng:5,apoio:1,mxp:0} },
  '2023-05-28': { total:17, fonte:'https://www.boe.es/boe/dias/2023/10/12/pdfs/BOE-A-2023-21146.pdf#page=237', verifiedAt:'2026-12-08', resultados:{pp:10,psoe:4,bng:3,mxp:0} }
};
export function concelleiros(data, candidatura) {
  const id=resolveParty(candidatura).id, eleccion=eleccionsConcelleiros[data];
  return id && eleccion && Object.hasOwn(eleccion.resultados,id) ? eleccion.resultados[id] : null;
}
export function variacionEscanos(actual, anterior) { return actual == null || anterior == null ? null : actual-anterior; }
