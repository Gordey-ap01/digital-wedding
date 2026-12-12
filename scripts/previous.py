"""Pick the most recent good observation for each known item before refreshing."""
import json
import requests
from refresh import OUT

for name in ['offers','software']:
    try:
        path = OUT / (name+'.json')
        source = json.loads(path.read_text(encoding='utf8'))
        r = requests.get('https://gordey-ap01.github.io/digital-wedding/data/'+name+'.json',timeout=6)
        r.raise_for_status()
        prior = {item['id']:item for item in r.json()}
        for item in source:
            prev = prior.get(item['id'],{})
            if prev.get('url') == item.get('url') and prev.get('checked','') > item.get('checked',''):
                for key in ['checked','price','stock','version','released']:
                    if key in prev:
                        item[key] = prev[key]
        path.write_text(json.dumps(source,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    except (requests.RequestException, ValueError, KeyError) as err:
        print('Using committed data:', err)
