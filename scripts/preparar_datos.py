import csv, json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TOTALS = ('votos_validos', 'censo', 'votantes', 'votos_brancos', 'votos_nulos')

def number(value):
    return int(value) if value != '' else None

def load():
    groups = {}
    for filename in ('poio_eleccions_historico.csv', 'xerais_2026_provisionais.csv', 'autonomicas_2020_2024_seccions.csv'):
      with (ROOT / 'data/fontes' / filename).open(encoding='utf-8-sig', newline='') as f:
        for line, row in enumerate(csv.DictReader(f, delimiter=';'), 2):
            key = tuple(row[k] for k in ('tipo_eleccion', 'data', 'nivel', 'distrito', 'seccion', 'mesa'))
            totals = {k: number(row[k]) for k in TOTALS}
            if key not in groups:
                groups[key] = {k: row[k] for k in ('tipo_eleccion','data','eleccion','nivel','distrito','seccion','mesa','fonte','url_fonte')}
                groups[key].update(totals)
                groups[key]['candidaturas'] = []
            elif any(groups[key][k] != v for k,v in totals.items()):
                raise ValueError(f'Totais inconsistentes en {filename}, liña {line}, {key}')
            nome = row['denominacion']
            # O nome sindical do CSV é incorrecto para a candidatura electoral.
            if row['candidatura'] == 'CIGA' and nome == 'CONFEDERACIÓN INTRASINDICAL GALEGA':
                nome = 'Converxencia de Independentes de Galicia'
            candidato = {'siglas': row['candidatura'], 'nome': nome, 'votos': number(row['votos'])}
            # O CSV trocou os votos de dúas candidaturas de 1987 respecto da copia dos datos do Ministerio.
            correccions = {'PSDG-PSOE': (529, 255), 'PSG-EG': (255, 529)}
            if row['tipo_eleccion'] == 'L' and row['data'] == '1987-06-10' and row['nivel'] == 'municipio' and row['candidatura'] in correccions:
                anterior, corrixido = correccions[row['candidatura']]
                if candidato['votos'] != anterior:
                    raise ValueError(f'Os votos orixinais de {row["candidatura"]} cambiaron; revisar a corrección de 1987')
                candidato['votos_orixinais'] = anterior
                candidato['votos'] = corrixido
                candidato['fonte_correccion'] = 'https://github.com/JaimeObregon/infoelectoral/blob/main/files/municipales/04198706_MUNI/06048706.DAT'
            groups[key]['candidaturas'].append(candidato)
    return list(groups.values())

def main():
    out = ROOT / 'src/datos.json'
    out.write_text(json.dumps(load(), ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'Datos preparados: {out}')
    with (ROOT / 'data/fontes/poio_locais_mesas_municipais_2023.csv').open(encoding='utf-8-sig', newline='') as f:
        locais = list(csv.DictReader(f, delimiter=';'))
    if len({r['codigo_mesa'] for r in locais}) != len(locais):
        raise ValueError('Hai códigos de mesa duplicados na relación de locais')
    (ROOT / 'src/locais.json').write_text(json.dumps(locais, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')

if __name__ == '__main__': main()
