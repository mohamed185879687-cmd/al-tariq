#!/bin/bash
rm -rf /tmp/t21; cp -r /home/sandbox/game/android/assets /tmp/t21; cp /tmp/test3.js /tmp/t21/test.js
cd /tmp/t21; sed -i 's#<script src="app.js"></script>#<script src="app.js"></script><script src="test.js"></script>#' index.html
timeout 110 google-chrome --headless --no-sandbox --disable-gpu --allow-file-access-from-files --virtual-time-budget=100000 --dump-dom file:///tmp/t21/index.html 2>/dev/null | grep -o '<pre id="out">.*</pre>' | sed 's/<[^>]*>//g' | python3 -c "
import sys,json
d=json.loads(sys.stdin.read())
for r in d['res']: print(r)
print('errs',d['errs']);print('badRefs',d['badRefs']);print(d['cons']);print(d.get('voice'))"
