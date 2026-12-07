# epoio

Arquivo electoral de Poio: aplicación estática en galego para explorar o histórico de resultados por convocatoria, municipio, sección e mesa cando estean dispoñibles.

## Desenvolvemento

Precísanse Node.js 20 ou superior e Python 3.

```sh
npm ci
npm run dev
npm run check
npm test
npm run build
npm run preview
```

O script `scripts/preparar_datos.py` le o CSV histórico, comproba a consistencia dos totais repetidos e xera `src/datos.json`. A compilación xera este ficheiro de novo. O navegador mantén os filtros na URL; a ruta base de GitHub Pages é `/epoio/` no fluxo de Actions.

## Estado da primeira versión

Filtros por tipo, data e territorio, indicadores, barras de candidatura, comparación coa porcentaxe municipal e evolución da participación con táboa accesible. A cobertura de cada filtro depende do CSV. O comparador permite contrastar dúas convocatorias do mesmo tipo no mesmo ámbito ou dúas seccións dunha convocatoria. Amosa votos, porcentaxes, participación e diferenzas en puntos porcentuais. A táboa territorial mostra resultados por sección cando existen; para as municipais de 2023 inclúe os locais e mesas da relación facilitada, sen atribuírlles resultados por mesa. As series de voto por candidatura, a xeolocalización dos locais e a cartografía quedan pendentes. A gráfica usa SVG lixeiro; non se incorporou ECharts nesta primeira versión.

GitHub Actions valida e publica os cambios en main. Deben revisarse os datos e as condicións de reutilización das fontes. Véxase [fontes e metodoloxía](docs/fontes-e-metodoloxia.md).

## Licenza

O código fonte do proxecto distribúese baixo a [licenza MIT](LICENSE). Os datos electorais, a cartografía e outros materiais de terceiros poden estar suxeitos a condicións de reutilización propias; consulta as súas fontes e licenzas antes de reutilizalos.
