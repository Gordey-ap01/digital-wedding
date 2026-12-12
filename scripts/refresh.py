"""Read public offer pages and GitHub release metadata, preserving the last good value."""
import argparse
import concurrent.futures
import json
import os
import re
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

import requests
from bs4 import BeautifulSoup
from catalog import products, programs

OUT = Path(__file__).resolve().parents[1] / 'site' / 'data'
HEADERS = {'User-Agent': 'DigitalWeddingCatalog/1.0 (+https://github.com/Gordey-ap01/digital-wedding)'}


def stamp():
    return datetime.now(timezone.utc).isoformat(timespec='seconds')


def parse_offer(item, payload):
    doc = BeautifulSoup(payload, 'html.parser')
    text = ' '.join(' '.join(doc.stripped_strings).split())
    if item['key'].lower() not in text.lower():
        raise ValueError('Missing product code')
    stock = 'Уточнить у продавца'
    if item['seller'] == 'PARLED':
        ld = [json.loads(t.string) for t in doc.select('script[type="application/ld+json"]') if t.string and '"offers"' in t.string]
        offer = ld[0]['offers']['offers'][0]
        if offer['priceCurrency'] not in ('RUR', 'RUB') or urlparse(offer['url']).path.rstrip('/') != urlparse(item['url']).path.rstrip('/'):
            raise ValueError('Wrong currency or product')
        price = float(offer['price'])
        availability = offer['availability']
    elif item['seller'] == 'DIGIS':
        # The schema.org price is often USD. Only use the retail line in rubles.
        if item['key'] not in doc.h1.get_text():
            raise ValueError('Wrong article')
        price = re.search(r'Розничная цена:\s*(?:[\d .,]+ USD )?([\d ]+) руб\b', text)[1]
        availability = doc.select_one('[itemprop="availability"]')['content']
    elif item['seller'] == 'Елегри':
        price = re.search(r'Артикул: '+re.escape(item['key'])+r'.{0,90}? ([\d ]+) руб\. Количество', text)[1]
        availability = ''
    elif item['seller'] == 'DJSOUND':
        price = re.search(r'Хочу (В наличии |Под заказ )?([\d ]+) Р В корзину', text)[2]
        availability = 'InStock' if 'Хочу В наличии' in text else ''
    elif item['seller'] == 'PORT-IT':
        price = re.search(r'Артикул: DSM-CH20-AOC Код товара: 25704 ([\d .]+) руб\.', text)[1]
        availability = 'InStock' if 'На складе Бренд: Digis Артикул: DSM-CH20-AOC' in text else ''
    elif item['seller'] == 'School Store':
        price = re.search(r'20 метров\. ([\d ]+) руб\.', text)[1]
        availability = 'InStock' if 'руб. Есть в наличии' in text else ''
    elif item['id'] == 'hotel':
        price = re.search(r'мультимедийного оборудования.{0,110}?[–-] ([\d ]+)р\./сутки', text)[1]
        stock = 'Только вместе с залом'
        availability = ''
    else:
        raise ValueError('Unsupported page')
    stock = {'InStock': 'В наличии', 'OutOfStock': 'Нет в наличии', 'PreOrder': 'Под заказ'}.get(availability.split('/')[-1], stock)
    price = float(str(price).replace(' ', ''))
    if not 100 <= price <= 2_000_000:
        raise ValueError('Outside expected bounds')
    return {'price': round(price), 'stock': stock}


def request(item):
    headers = HEADERS.copy()
    if 'repo' in item and os.environ.get('GITHUB_TOKEN'):
        headers['Authorization'] = 'Bearer ' + os.environ['GITHUB_TOKEN']
    r = requests.get(item.get('url') or 'https://api.github.com/repos/'+item['repo']+'/releases/latest', timeout=(6, 12), headers=headers)
    r.raise_for_status()
    if 'repo' in item:
        data = r.json()
        return dict(version=data['tag_name'], released=data['published_at'])
    return parse_offer(item, r.content)


def refresh(kind, rows):
    path = OUT / (kind+'.json')
    old = {r['id']: r for r in json.loads(path.read_text(encoding='utf8'))} if path.exists() else {}
    def check(row):
        prev = old.get(row['id'], {})
        row['attempt'] = stamp()
        try:
            row.update(request(row))
            row.update(checked=stamp(), ok=True)
        except Exception as err:
            print(row['id'], type(err).__name__, str(err)[:100])
            row.update({k: prev[k] for k in ['price','stock','version','released','checked'] if k in prev})
            row['ok'] = False
        print(row['id'], row.get('price') or row.get('version'), row.get('stock', ''), row['ok'], flush=True)
    def group(group_rows):
        for i,row in enumerate(group_rows):
            if i:
                time.sleep(0.65)
            check(row)
    groups = {}
    for row in rows:
        groups.setdefault(row.get('seller','GitHub'),[]).append(row)
    with concurrent.futures.ThreadPoolExecutor(5) as pool:
        list(pool.map(group,groups.values()))
    tmp = path.with_suffix('.tmp')
    tmp.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    tmp.replace(path)


def run(only=None):
    if only != 'software':
        rows = [dict(zip(('id','type','name','seller','url','note','key'), x)) for x in products]
        refresh('offers',rows)
    if only != 'offers':
        rows = [dict(id=repo,repo=repo,name=name,type=role,note=note) for repo,name,role,note in programs]
        refresh('software',rows)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--only',choices=['offers','software'])
    run(parser.parse_args().only)
