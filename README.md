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

Filtros por tipo, data e territorio, indicadores, barras de candidatura, comparación coa porcentaxe municipal e evolución da participación con táboa accesible. O comparador contrasta dúas convocatorias do mesmo tipo ou dúas seccións e amosa votos, porcentaxes, participación e diferenzas en puntos porcentuais. A táboa territorial mostra resultados por sección cando existen; para as municipais de 2023 inclúe os locais e mesas da relación facilitada, sen atribuírlles resultados por mesa. A vista «Mapa electoral» permite explorar resultados por sección. Usa límites do INE de 2023 para os anos xeograficamente comprobados entre 2021 e 2025; para 2026 e anos anteriores a 2021 non colorea o mapa. A evolución do voto por candidatura dispón dunha vista propia. A gráfica usa SVG lixeiro; non se incorporou ECharts.

GitHub Actions valida e publica os cambios en main. Deben revisarse os datos e as condicións de reutilización das fontes. Véxase [fontes e metodoloxía](docs/fontes-e-metodoloxia.md).

## Licenza

O código fonte do proxecto distribúese baixo a [licenza MIT](LICENSE). Os datos electorais, a cartografía e outros materiais de terceiros poden estar suxeitos a condicións de reutilización propias; consulta as súas fontes e licenzas antes de reutilizalos.
