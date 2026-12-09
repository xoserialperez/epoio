import unittest
from scripts.preparar_datos import load

class DatosTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls): cls.rows = load()
    def test_correccion_votos_1987_conserva_orixe(self):
        r = next(r for r in self.rows if r['tipo_eleccion']=='L' and r['data']=='1987-06-10' and r['nivel']=='municipio')
        c = {x['siglas']: x for x in r['candidaturas']}
        self.assertEqual((c['PSDG-PSOE']['votos'], c['PSDG-PSOE']['votos_orixinais']), (255, 529))
        self.assertEqual((c['PSG-EG']['votos'], c['PSG-EG']['votos_orixinais']), (529, 255))
        self.assertIn('06048706.DAT', c['PSG-EG']['fonte_correccion'])
    def test_municipais_2023(self):
        r = next(r for r in self.rows if r['tipo_eleccion']=='L' and r['data']=='2023-05-28' and r['nivel']=='municipio')
        self.assertEqual((r['censo'],r['votantes'],r['votos_validos']),(14030,9303,9186))
        self.assertEqual(r['candidaturas'][0]['votos'],4903)
    def test_candidaturas_distintas_mesmas_siglas(self):
        r = next(r for r in self.rows if r['tipo_eleccion']=='L' and r['data']=='1979-04-03' and r['nivel']=='municipio')
        c = [x for x in r['candidaturas'] if x['siglas']=='Electores /']
        self.assertEqual(sorted(x['votos'] for x in c),[176,890])
    def test_censo_ausente_non_e_cero(self):
        self.assertTrue(any(r['nivel']=='mesa' and r['censo'] is None for r in self.rows))

    def test_xerais_2026_provisionais(self):
        r = next(r for r in self.rows if r['tipo_eleccion']=='G' and r['data']=='2026-11-29' and r['nivel']=='municipio')
        self.assertEqual((r['censo'],r['votantes'],r['votos_validos'],r['votos_brancos'],r['votos_nulos']), (14153,11435,11313,127,122))
        self.assertEqual(sum(c['votos'] for c in r['candidaturas']) + r['votos_brancos'], r['votos_validos'])
        self.assertEqual(len(r['candidaturas']), 10)
        self.assertIn('provisional', r['fonte'])

    def test_autonomicas_2020_2024_por_seccion(self):
        for year in ('2020', '2024'):
            with self.subTest(year=year):
                results = [r for r in self.rows if r['tipo_eleccion'] == 'A' and r['data'].startswith(year)]
                municipio = next(r for r in results if r['nivel'] == 'municipio')
                sections = [r for r in results if r['nivel'] == 'seccion']
                self.assertEqual(len(sections), 11)
                municipal_votes = {(c['siglas'], c['nome']): c['votos'] for c in municipio['candidaturas']}
                section_votes = {}
                for section in sections:
                    for c in section['candidaturas']:
                        key = (c['siglas'], c['nome'])
                        section_votes[key] = section_votes.get(key, 0) + c['votos']
                self.assertEqual(section_votes, municipal_votes)

    def test_xerais_2026_seccions(self):
        results = [r for r in self.rows if r['tipo_eleccion'] == 'G' and r['data'] == '2026-11-29']
        municipality = next(r for r in results if r['nivel'] == 'municipio')
        sections = [r for r in results if r['nivel'] == 'seccion']
        self.assertEqual(len(sections), 11)
        for field in ('censo', 'votantes', 'votos_validos', 'votos_brancos', 'votos_nulos'):
            self.assertEqual(sum(r[field] for r in sections), municipality[field])
        totals = {(c['siglas'], c['nome']): 0 for c in municipality['candidaturas']}
        for section in sections:
            self.assertEqual(sum(c['votos'] for c in section['candidaturas']) + section['votos_brancos'], section['votos_validos'])
            self.assertEqual(section['votos_validos'] + section['votos_nulos'], section['votantes'])
            for candidate in section['candidaturas']:
                totals[(candidate['siglas'], candidate['nome'])] += candidate['votos']
        self.assertEqual(totals, {(c['siglas'], c['nome']): c['votos'] for c in municipality['candidaturas']})
