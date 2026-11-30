v3.0 plan (Kira: much bigger, near-perfect). Do NOT ship builds unless main asks.
M1 content: per-bg scenes in assets/story8<bg>*.js via V.BGEV[bg] (street: story8st.js, story8st2.js done = 28; target ~55 each bg). Then rewrite weak shared scenes story7a-d.js (61).
Files to extend when adding a story file: index.html script tag, v12/uniq.js, v12/dump3.js, v12/dump_name.js (list of files). Test: ./run_test.sh (needs /tmp/test3.js; copy from game/test3.js). Hard fail on repeats.
Voice: node v12/dump3.js; node v12/dump_name.js; python3 v12/gen.py / gen_name.py in v12 loops until left 0; ffmpeg to assets/voice; rebuild index.js (see history). 
M2 balance review; M3 names; M4 art (street slice, Gemini images pending from Kira); M5 bug sweep.
Last build shipped: v2.3 gofile https://gofile.io/d/5dpMdDzA
STATUS 8:35PM: BGEV scenes: street 54 (story8st..4), warehouse 14 (story8wh1), merchant 14 (story8me1), workshop 14 (story8w1). All voiced, index.js rebuilt (assets/voice 87MB; APK would be ~95MB). Tests 0 errs/0 repeats. Logo concepts in /downloads/logo (a,b,c.svg + sheet.png), waiting Kira's pick (my pick B). Helpers: hdr.sh bg label > file; addfile.sh name.
Voice loop notes: run dump3/dump_name from v12 dir (NOT game dir). After new scenes: gen.py/gen_name.py loops, then ffmpeg for missing + rebuild index.js from union of lines.json+lines_name.json.
TODO: ~41 more scenes each for warehouse/merchant/workshop (+ ~1 street), rewrite weak shared scenes (story7a-d), M2 balance, M4 art when Kira approves images, new icon, bug sweep.
