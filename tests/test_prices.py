import json
import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1] / 'scripts'))
from refresh import parse_offer, OUT


class Offers(unittest.TestCase):
    def setUp(self):
        self.items = {x['id']:x for x in json.loads((OUT/'offers.json').read_text(encoding='utf8'))}

    def test_currency(self):
        html = '<h1>EXi-P4500</h1><meta itemprop="availability" content="https://schema.org/InStock"> Розничная цена: 199 USD 16 476 руб 180 EUR'
        self.assertEqual(parse_offer(self.items['mount'], html),dict(price=16476,stock='В наличии'))
        with self.assertRaises((ValueError,TypeError)):
            parse_offer(self.items['mount'],html.replace('16 476 руб',''))
        with self.assertRaises(ValueError):
            parse_offer(self.items['dsm'],html)

    def test_offer(self):
        offer = dict(priceCurrency='RUB',url='/product/stoyka-dlya-proektora',price='2100.0',availability='https://schema.org/OutOfStock')
        html = 'Стойка для проектора<script type="application/ld+json">'+json.dumps(dict(offers=dict(offers=[offer])))+'</script>'
        self.assertEqual(parse_offer(self.items['tripod'],html),dict(price=2100,stock='Нет в наличии'))
        with self.assertRaises(ValueError):
            parse_offer(self.items['tripod'],html.replace('RUB','USD'))

    def test_rental(self):
        html = 'Аренда 3500р. Стоимость аренды мультимедийного оборудования (экран, проектор) – 5000р./сутки.'
        self.assertEqual(parse_offer(self.items['hotel'],html)['price'],5000)

    def test_stand(self):
        html = 'Артикул: СПУ-1 Рейтинг: (0 голосов) 28000 руб. Количество:'
        self.assertEqual(parse_offer(self.items['stand'],html)['price'],28000)

    def test_multiple_sellers(self):
        examples = [
            ('mount2','EXi-P4500 Хочу В наличии 16 476 Р В корзину',16476),
            ('hdmi2','На складе Бренд: Digis Артикул: DSM-CH20-AOC Код товара: 25704 11 434.00 руб.',11434),
            ('hdmi3','DSM-CH20-AOC 20 метров. 12 040 руб. Есть в наличии',12040),
        ]
        for key,html,price in examples:
            with self.subTest(key=key):
                self.assertEqual(parse_offer(self.items[key],html),dict(price=price,stock='В наличии'))
