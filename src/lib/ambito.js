const normal = value => /^\d+$/.test(value) ? String(Number(value)) : value;
export const ambitoConsultable = result => result.nivel === 'municipio' || result.nivel === 'seccion';
export const idAmbito = result => result.nivel === 'municipio' ? 'municipio' : `${result.nivel}:${result.distrito}:${result.seccion}:${result.mesa}`;
// As ligazóns antigas a unha mesa pasan á súa sección, se existe unha única correspondencia.
export function resolverAmbito(value, options) {
  if (options.some(r => idAmbito(r) === value)) return value;
  const parts = value.split(':');
  if (parts.length === 4 && parts[0] === 'mesa') {
    const matches = options.filter(r => r.nivel === 'seccion' && normal(r.distrito) === normal(parts[1]) && normal(r.seccion) === normal(parts[2]));
    if (matches.length === 1) return idAmbito(matches[0]);
  }
  return options.some(r => r.nivel === 'municipio') ? 'municipio' : options[0] ? idAmbito(options[0]) : value;
}
