# Fontes e metodoloxía

O histórico `data/fontes/poio_eleccions_historico.csv` procede do material facilitado para o proxecto. Cada fila conserva a fonte e a ligazón indicadas no propio CSV; a maioría sinala Infoelectoral, Ministerio do Interior. O ficheiro de locais de 2023 é unha fonte independente baseada na relación indicada no propio ficheiro e non se utiliza automaticamente para outras eleccións. As condicións de reutilización das fontes deben verificarse antes de publicar; non se presume unha licenza para os datos.

A porcentaxe de candidatura é votos divididos entre votos válidos, incluíndo brancos. A participación é votantes dividido entre censo. Un denominador ausente ou cero produce «Sen dato». Os resultados municipais son os rexistros municipais da fonte, nunca a suma de rexistros de niveis solapados. Para a comparación co municipio esíxese coincidencia de siglas e denominación; cando non hai correspondencia única móstrase un guión.

O histórico é parcial. Os códigos territoriais consérvanse como texto orixinal, sen presumir equivalencias entre formatos. Os límites de sección poden cambiar e a continuidade territorial entre datas non está verificada. Non se asigna o voto exterior a territorios inferiores. O CSV non identifica sempre o carácter provisional ou definitivo.

O esquema visual inicial é orientativo; os valores que se amosan proceden dos CSV. O importador conserva candidaturas coas mesmas siglas e denominación distinta. Os datos da fonte non se modificaron nin contrastaron individualmente con publicacións oficiais nesta entrega.

## Comparador

As candidaturas só se emparellan cando coinciden exactamente siglas e denominación e a identidade é única en ambas as seleccións. Os cambios de nome e coalición non se interpretan automaticamente; unha candidatura sen correspondencia non se converte en cero. A diferenza porcentual é o valor de B menos o de A, en puntos porcentuais. En comparacións históricas só se ofrecen códigos territoriais presentes nas dúas datas; esa coincidencia de código non certifica que os límites xeográficos sexan iguais.

## Xerais do 29 de novembro de 2026

Os datos municipais do Congreso son provisionais, correspondentes ao escrutinio da noite electoral sen voto exterior (CERA), difundidos por RTVE con fonte no Ministerio do Interior e contrastados con votomunicipal.es. Censo 14.153, votantes 11.435, válidos 11.313, brancos 127 e nulos 122. As cifras de todas as candidaturas suman 11.186 e, cos brancos, cadran cos votos válidos. Os resultados das 11 seccións proceden da información provisional por sección publicada por [votomunicipal.es](https://votomunicipal.es/pontevedra/poio/secciones/), que indica como fonte o Ministerio do Interior; non inclúen CERA. As cifras descargadas cadran aritmeticamente en cada sección e, sumadas, coinciden cos totais municipais para todas as candidaturas, censo, votantes, brancos e nulos. Nunha revisión anterior desta fonte detectáranse discrepancias nas mesas 01-006-A e 01-006-B; a agregación consultada agora cadra, pero esta comprobación non verifica por separado as actas de cada mesa. Non se incorporan resultados individuais por mesa. As denominacións de PP, PSdeG-PSOE e BNG harmonízanse co histórico para permitir a comparación, mantendo a identidade da candidatura. Os resultados provisionais deberán substituírse cando se incorporen datos oficiais contrastados.

## Autonómicas por sección e mesa

Engádense os resultados por sección de 2020 e 2024, obtidos sumando as mesas publicadas pola Xunta en [2020](https://abertos.xunta.gal/catalogo/administracion-publica/-/dataset/0426/eleccions-parlamento-galicia-resultados-2020) e [2024](https://abertos.xunta.gal/catalogo/administracion-publica/-/dataset/0656/eleccions-parlamento-galicia-resultados-2024). As 11 seccións de cada ano suman os resultados municipais existentes para todas as candidaturas. Os nomes de candidaturas harmonizáronse co histórico municipal da mesma convocatoria para permitir a comparación. O censo é o censo total publicado por mesa. Os conxuntos da Xunta teñen licenza CC BY-SA 4.0.

O ficheiro `data/fontes/poio_autonomicas_mesas_2005_2024.csv` conserva os datos das mesas de 2005, 2009, 2012, 2016, 2020 e 2024; non se carga na aplicación, que mostra seccións. Na fonte de 2016, cinco mesas teñen discrepancias entre votos totais, nulos e válidos, polo que se manteñen os valores tal como se publicaron. Non se dispón dos datos por mesa de 2001 nesta incorporación.
