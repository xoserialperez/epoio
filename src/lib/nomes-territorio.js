const normalizar = value => /^\d+$/.test(value) ? String(Number(value)) : value;

// Relación de mesas e localidades achegada para o proxecto.
const localidades = {
  '1-1': 'Portosanto', '1-2': 'A Seca', '1-3': 'A Seca',
  '1-4': 'Viñas', '1-5': 'Campelo', '1-6': 'Casa Rosada',
  '1-7': 'Viñas', '1-8': 'Viñas', '2-1': 'Combarro',
  '2-2': 'Samieira', '2-3': 'Raxó'
};

// A relación territorial úsase só como referencia sinalizada noutras convocatorias.
export function nomeTerritorio(result, locais, resultados) {
  if (result.nivel === 'municipio') return 'Total municipal';
  const codigo = `${result.distrito}-${result.seccion}${result.mesa ? '-'+result.mesa : ''}`;
  const titulo = `${result.nivel === 'mesa' ? 'Mesa' : 'Sección'} ${codigo}`;
  if (result.nivel === 'mesa' && (result.tipo_eleccion !== 'L' || result.data !== '2023-05-28')) return titulo;
  const mesmaSeccion = r => normalizar(r.distrito) === normalizar(result.distrito) && normalizar(r.seccion) === normalizar(result.seccion);
  const sections = resultados.filter(r => r.tipo_eleccion === result.tipo_eleccion && r.data === result.data && r.nivel === 'seccion' && mesmaSeccion(r));
  if (sections.length !== 1) return titulo;
  const matches = locais.filter(l => l.data_eleccion === '2023-05-28' && l.tipo_eleccion === 'Municipais' && mesmaSeccion(l) && (result.nivel !== 'mesa' || l.mesa === result.mesa));
  const nome = matches.length ? localidades[`${normalizar(result.distrito)}-${normalizar(result.seccion)}`] : undefined;
  const referencia = result.tipo_eleccion === 'L' && result.data === '2023-05-28' ? '' : ' (referencia 2023)';
  return nome ? `${titulo} · ${nome}${referencia}` : titulo;
}
