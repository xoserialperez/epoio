const base = 'https://www.ine.es/geoserver/WMS_INE_SECCIONES_G01/wfs';

export function codigo(value) {
  const s = String(value ?? '').trim();
  return /^\d+$/.test(s) ? String(Number(s)) : '';
}
export function chave(distrito, seccion) {
  const d = codigo(distrito), s = codigo(seccion);
  return d && s && s !== '0' ? `${d}:${s}` : '';
}
export function capaAno(xml, ano) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const capas = [...doc.getElementsByTagNameNS('*', 'FeatureType')];
  const capa = capas.find(c => c.getElementsByTagNameNS('*', 'Title')[0]?.textContent?.trim() === `Secciones_${ano}`);
  return capa?.getElementsByTagNameNS('*', 'Name')[0]?.textContent?.trim() || null;
}
export async function cargarSeccions(ano, signal) {
  const capabilities = new URL(base);
  capabilities.search = new URLSearchParams({service:'WFS', version:'2.0.0', request:'GetCapabilities'}).toString();
  const cap = await fetch(capabilities, {signal});
  if (!cap.ok) throw new Error('Non se puido consultar o catálogo do INE.');
  const capa = capaAno(await cap.text(), ano);
  if (!capa) throw new Error(`O INE non ofrece unha capa identificada para ${ano}.`);
  const url = new URL(base);
  url.search = new URLSearchParams({service:'WFS', version:'2.0.0', request:'GetFeature', typeNames:capa, outputFormat:'application/json', srsName:'EPSG:4326', CQL_FILTER:"CUMUN='36041' AND TIPO='SECCIONADO'", count:'1000'}).toString();
  const response = await fetch(url, {signal});
  if (!response.ok) throw new Error('Non se puideron cargar os límites do INE.');
  const geo = await response.json();
  if (geo.type !== 'FeatureCollection' || !Array.isArray(geo.features) || !geo.features.length) throw new Error('O INE non devolveu seccións para Poio.');
  if (typeof geo.numberMatched === 'number' && geo.numberMatched > geo.features.length) throw new Error('A resposta do INE está incompleta.');
  if (geo.features.some(f => f.properties?.CUMUN !== '36041' || !chave(f.properties?.CDIS, f.properties?.CSEC))) throw new Error('Os códigos da cartografía do INE non son válidos.');
  return geo;
}
