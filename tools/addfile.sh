#!/bin/bash
# usage: addfile.sh story8xx3  (registers in index.html and v12 scripts after the story8st2 anchor)
f=$1; cd /home/sandbox/game
grep -q "$f.js" android/assets/index.html || sed -i "s#<script src=\"voice/index.js\">#<script src=\"$f.js\"></script>\n<script src=\"voice/index.js\">#" android/assets/index.html
for s in v12/uniq.js v12/dump3.js v12/dump_name.js; do grep -q "'$f.js'" $s || sed -i "s/'story8st2.js'/'story8st2.js','$f.js'/" $s; done
