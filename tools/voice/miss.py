import json,os
n=0
for f in ('lines.json','lines_name.json'):
    n+=len([l for l in json.load(open(f)) if not os.path.exists('mp3/%s.mp3'%l['h'])])
print('missing',n)
