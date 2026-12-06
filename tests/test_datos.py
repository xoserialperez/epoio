import unittest
from scripts.preparar_datos import load

class DatosTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls): cls.rows = load()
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
