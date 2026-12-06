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

Filtros por tipo, data e territorio, indicadores, barras de candidatura, comparación coa porcentaxe municipal e evolución da participación con táboa accesible. A cobertura de cada filtro depende do CSV. O comparador permite contrastar dúas convocatorias do mesmo tipo no mesmo ámbito ou dúas seccións dunha convocatoria. Amosa votos, porcentaxes, participación e diferenzas en puntos porcentuais. As series de voto por candidatura, a xeolocalización dos locais e a cartografía quedan pendentes. A gráfica usa SVG lixeiro; non se incorporou ECharts nesta primeira versión.

A publicación non se activa automaticamente: antes débense revisar os datos, as condicións de reutilización e a configuración de Pages. Véxase [fontes e metodoloxía](docs/fontes-e-metodoloxia.md).
