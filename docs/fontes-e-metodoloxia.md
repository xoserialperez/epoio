# Fontes e metodoloxía

O histórico `data/fontes/poio_eleccions_historico.csv` procede do material facilitado para o proxecto. Cada fila conserva a fonte e a ligazón indicadas no propio CSV; a maioría sinala Infoelectoral, Ministerio do Interior. O ficheiro de locais de 2023 é unha fonte independente baseada na relación indicada no propio ficheiro e non se utiliza automaticamente para outras eleccións. As condicións de reutilización das fontes deben verificarse antes de publicar; non se presume unha licenza para os datos.

A porcentaxe de candidatura é votos divididos entre votos válidos, incluíndo brancos. A participación é votantes dividido entre censo. Un denominador ausente ou cero produce «Sen dato». Os resultados municipais son os rexistros municipais da fonte, nunca a suma de rexistros de niveis solapados. Para a comparación co municipio esíxese coincidencia de siglas e denominación; cando non hai correspondencia única móstrase un guión.

O histórico é parcial. Os códigos territoriais consérvanse como texto orixinal, sen presumir equivalencias entre formatos. Os límites de sección poden cambiar e a continuidade territorial entre datas non está verificada. Non se asigna o voto exterior a territorios inferiores. O CSV non identifica sempre o carácter provisional ou definitivo.

O esquema visual inicial é orientativo; os valores que se amosan proceden dos CSV. O importador conserva candidaturas coas mesmas siglas e denominación distinta. Os datos da fonte non se modificaron nin contrastaron individualmente con publicacións oficiais nesta entrega.

## Cobertura xeográfica do mapa electoral

O mapa usa como xeometría de referencia o seccionado de 2023 do INE, simplificado para a visualización. Para avaliar a súa continuidade comparáronse os GeoPackages anuais de 2015–2025 publicados no repositorio [`ineAtlas.data`](https://github.com/pablogguz/ineAtlas.data/tree/main/data/geometries), filtrando os 11 CUSEC de Poio e conservando o CRS ETRS89 / UTM 30N (EPSG:25830). A comparación fíxose por código CUSEC con `ST_Equals`, área da diferenza simétrica e distancia de Hausdorff. O INE tamén publica cartografía anual e conserva capas históricas no seu [servizo de datos xeográficos](https://www.ine.es/dyngs/DAB/es/index.htm?cid=1389).

| Ano comparado coa xeometría de 2023 | Seccións topoloxicamente iguais de 11 | Diferenza de superficie agregada | Tratamento no mapa |
|---|---:|---:|---|
| 2015–2018 | 2 | 0,924 km² | Non se colorean |
| 2019–2020 | 2–3 | 0,318 km² | Non se colorean |
| 2021–2023 | 11 | 0 m² | Xeometría de 2023 aplicable |
| 2024–2025 | 7 | como máximo 0,01 m²; distancia de Hausdorff 0 | Consideradas equivalentes á escala do mapa; quedan diferenzas de representación nos polígonos restantes |

O histórico electoral do proxecto tamén pasa de 9 seccións en 1991–2009 a 11 en 2011. Así que non é correcto atribuír os polígonos de 2023 aos últimos 30 anos completos, nin deducir a igualdade dos límites só porque coincidan os códigos. A vista deixa sen colorear as convocatorias anteriores a 2021 e a de 2026: a xeometría oficial de 2026 aínda non se contrastou. O mapa mostra en todos os casos a data de referencia dos límites e conserva a consulta textual dos resultados.

Os GeoPackages usados para esta comprobación identifícanse como xeometrías anuais de sección censal e derivan da cartografía do INE. A comprobación é xeográfica; non valida os votos nin a correspondencia entre candidaturas. Última revisión: 9 de decembro de 2026.

## Comparador

As candidaturas só se emparellan cando coinciden exactamente siglas e denominación e a identidade é única en ambas as seleccións. Os cambios de nome e coalición non se interpretan automaticamente; unha candidatura sen correspondencia non se converte en cero. A diferenza porcentual é o valor de B menos o de A, en puntos porcentuais. En comparacións históricas só se ofrecen códigos territoriais presentes nas dúas datas; esa coincidencia de código non certifica que os límites xeográficos sexan iguais.

## Xerais do 29 de novembro de 2026

Os datos municipais do Congreso son provisionais, correspondentes ao escrutinio da noite electoral sen voto exterior (CERA), difundidos por RTVE con fonte no Ministerio do Interior e contrastados con votomunicipal.es. Censo 14.153, votantes 11.435, válidos 11.313, brancos 127 e nulos 122. As cifras de todas as candidaturas suman 11.186 e, cos brancos, cadran cos votos válidos. Os resultados das 11 seccións proceden da información provisional por sección publicada por [votomunicipal.es](https://votomunicipal.es/pontevedra/poio/secciones/), que indica como fonte o Ministerio do Interior; non inclúen CERA. As cifras descargadas cadran aritmeticamente en cada sección e, sumadas, coinciden cos totais municipais para todas as candidaturas, censo, votantes, brancos e nulos. Nunha revisión anterior desta fonte detectáranse discrepancias nas mesas 01-006-A e 01-006-B; a agregación consultada agora cadra, pero esta comprobación non verifica por separado as actas de cada mesa. Non se incorporan resultados individuais por mesa. As denominacións de PP, PSdeG-PSOE e BNG harmonízanse co histórico para permitir a comparación, mantendo a identidade da candidatura. Os resultados provisionais deberán substituírse cando se incorporen datos oficiais contrastados.

## Autonómicas por sección e mesa

Engádense os resultados por sección de 2020 e 2024, obtidos sumando as mesas publicadas pola Xunta en [2020](https://abertos.xunta.gal/catalogo/administracion-publica/-/dataset/0426/eleccions-parlamento-galicia-resultados-2020) e [2024](https://abertos.xunta.gal/catalogo/administracion-publica/-/dataset/0656/eleccions-parlamento-galicia-resultados-2024). As 11 seccións de cada ano suman os resultados municipais existentes para todas as candidaturas. Os nomes de candidaturas harmonizáronse co histórico municipal da mesma convocatoria para permitir a comparación. O censo é o censo total publicado por mesa. Os conxuntos da Xunta teñen licenza CC BY-SA 4.0.

O ficheiro `data/fontes/poio_autonomicas_mesas_2005_2024.csv` conserva os datos das mesas de 2005, 2009, 2012, 2016, 2020 e 2024; non se carga na aplicación, que mostra seccións. Na fonte de 2016, cinco mesas teñen discrepancias entre votos totais, nulos e válidos, polo que se manteñen os valores tal como se publicaron. Non se dispón dos datos por mesa de 2001 nesta incorporación.

### Concelleiros e identificación de candidaturas

Incorpóranse os concelleiros elixidos en 2023 segundo a [publicación definitiva da Xunta Electoral Central no BOE](https://www.boe.es/boe/dias/2023/10/12/pdfs/BOE-A-2023-21146.pdf#page=237), verificada o 8 de decembro de 2026: PP 10, PSdeG-PSOE 4, BNG 3 e MXP 0 (17 en total). A publicación ofrece votos definitivos, que poden diferir dos datos provisionais doutras fontes. Tamén se incorporan os resultados oficiais das municipais de [2003](https://www.boe.es/boe/dias/2003/07/03/pdfs/C00001-00700.pdf#page=509) (BNG 9, PP 5, PSG-PSOE 2 e CDS 1) e [2007](https://www.boe.es/boe/dias/2007/07/07/pdfs/C00001-00624.pdf#page=442) (BNG 7, PP 7, PSdeG-PSOE 3 e Independientes de Poio 0). Os escanos de 1979 e 1983 proceden dunha reprodución dos ficheiros do Ministerio, pendente de contraste directo.

O catálogo usa equivalencias explícitas. AP e PP comparten unha serie histórica mantendo a identidade da candidatura; outras coalicións non verificadas quedan separadas. A denominación orixinal consérvase nos datos e pode consultarse no texto alternativo da táboa principal. As cores son identificadores gráficos da aplicación, non logotipos nin unha afirmación sobre cores oficiais.

As candidaturas BNG–Asembleas Abertas (2015), BNG–Galeusca, Europa dos Pobos–Verdes e Os Pobos Deciden aparecen con siglas BNG nalgunhas fontes; ao tratárense de candidaturas con outros integrantes, mantéñense separadas ata verificar unha regra de continuidade específica. Isto evita atribuír automaticamente votos ou escanos da coalición ao BNG en solitario.

As actas oficiais do BOE incorporan tamén os resultados das municipais de [2011](https://www.boe.es/boe/dias/2011/07/27/pdfs/BOE-A-2011-12958.pdf#page=627) (BNG 8, PP 7, PSdeG-PSOE 2), [2015](https://www.boe.es/boe/dias/2015/08/11/pdfs/BOE-A-2015-9031.pdf#page=659) (BNG–Asembleas Abertas 7, PP 7, PSdeG-PSOE 3, Son de Poio e CxG-CCTT 0) e [2019](https://www.boe.es/boe/dias/2019/09/17/pdfs/BOE-A-2019-13263.pdf#page=430) (PP 8, BNG 5, PSdeG-PSOE 3, aPOIO 1 e MXP 0). Verificación: 8 de decembro de 2026. A coalición de 2015 ten identidade propia e os seus escanos non se asignan automaticamente ao BNG en solitario.

Actas oficiais anteriores: [1991](https://www.boe.es/boe/dias/1991/07/20/pdfs/C00001-01052.pdf#page=757) (PP 8, CNG 4, PSdeG-PSOE 2, BNG 2 e CDS 1), [1995](https://www.boe.es/boe/dias/1995/07/21/pdfs/C00001-01166.pdf#page=832) (PP 8, BNG 6 e PSdeG-PSOE 3) e [1999](https://www.boe.es/boe/dias/1999/07/27/pdfs/C00001-01182.pdf#page=849) (BNG 9, PP 5, PSdeG-PSOE 2 e Alternativa Veciñal de Poio 1). AVPOIO (1999) e aPOIO (2019) son candidaturas diferentes. Verificación: 9 de decembro de 2026.

#### Discrepancia nas municipais de 1987

O [BOE](https://www.boe.es/boe/dias/1987/12/02/pdfs/A35746-35750.pdf#page=3) publica para Poyo AP 7, independente 7, CDS 1, BNG 1 e atribúe un escano a PSG-PSOE con 255 votos, sen incluír PSG-EG. Unha [reprodución dos datos atribuídos ao Ministerio do Interior](https://comparavoto.es/municipales/pontevedra/poio/) asigna 529 votos e un escano a PSG-EG e 255 votos e ningún escano a PSDG-PSOE. No CSV histórico da aplicación aparecen os valores de votos das dúas siglas intercambiados respecto desa reprodución. Non se puido acceder directamente á descarga orixinal do Ministerio para resolver a discrepancia.

Incorpóranse os 16 escanos coincidentes, sen atribuír o posto en disputa: PSOE e PSG-EG figuran como dato descoñecido. A representación queda marcada como incompleta e os votos destas candidaturas deben interpretarse con cautela. Verificación: 9 de decembro de 2026.

#### Municipais de 1979 e 1983

Consultáronse os ficheiros 06 dunha copia pública dos datos do Ministerio: [1979](https://github.com/JaimeObregon/infoelectoral/blob/main/files/municipales/04197904_MUNI/06047904.DAT) e [1983](https://github.com/JaimeObregon/infoelectoral/blob/main/files/municipales/04198305_MUNI/06048305.DAT). As descargas orixinais do Ministerio non responderon durante a verificación. Os rexistros de Poio suman 17 escanos en cada convocatoria; as agrupacións de electores de 1979 diferéncianse pola denominación, non só polas siglas compartidas. Verificación da copia: 9 de decembro de 2026. A [Xunta Electoral Central](https://www.juntaelectoralcentral.es/cs/jec/elecciones/Locales-mayo1983) indica que daquela non se contemplaba a publicación oficial de resultados no BOE.

Unha [copia dos ficheiros municipais do Ministerio de 1987](https://github.com/JaimeObregon/infoelectoral/blob/main/files/municipales/04198706_MUNI/06048706.DAT) contén 255 votos e cero escanos para PSDG-PSOE, e 529 votos e un escano para PSG-EG. Coincide coa reprodución citada anteriormente, pero discrepa do BOE; por iso mantense sen atribuír o posto controvertido.

Ao preparar os datos, os votos municipais de 1987 de PSDG-PSOE e PSG-EG corríxense segundo a copia do ficheiro 06: 255 e 529, respectivamente. O valor previo do CSV e a ligazón á fonte da corrección consérvanse en `votos_orixinais` e `fonte_correccion`; se o CSV de entrada cambia, a preparación detense para revisar a regra. Esta corrección de votos non resolve a discrepancia co BOE sobre o escano.
