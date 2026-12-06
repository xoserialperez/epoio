import csv, json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TOTALS = ('votos_validos', 'censo', 'votantes', 'votos_brancos', 'votos_nulos')

def number(value):
    return int(value) if value != '' else None

def load():
    groups = {}
    with (ROOT / 'data/fontes/poio_eleccions_historico.csv').open(encoding='utf-8-sig', newline='') as f:
        for line, row in enumerate(csv.DictReader(f, delimiter=';'), 2):
            key = tuple(row[k] for k in ('tipo_eleccion', 'data', 'nivel', 'distrito', 'seccion', 'mesa'))
            totals = {k: number(row[k]) for k in TOTALS}
            if key not in groups:
                groups[key] = {k: row[k] for k in ('tipo_eleccion','data','eleccion','nivel','distrito','seccion','mesa','fonte','url_fonte')}
                groups[key].update(totals)
                groups[key]['candidaturas'] = []
            elif any(groups[key][k] != v for k,v in totals.items()):
                raise ValueError(f'Totais inconsistentes na liña {line}, {key}')
            groups[key]['candidaturas'].append({'siglas': row['candidatura'], 'nome': row['denominacion'], 'votos': number(row['votos'])})
    return list(groups.values())

def main():
    out = ROOT / 'src/datos.json'
    out.write_text(json.dumps(load(), ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'Datos preparados: {out}')

if __name__ == '__main__': main()
