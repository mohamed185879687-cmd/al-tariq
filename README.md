# الطريق (Al-Tariq)

Egyptian-Arabic Android life-choice game. Six beginnings (workshop, warehouse, merchant, street, ocean, zombie). Weighted and priced choices, stat fail states, recorded Arabic voices, no gore.

The app is one WebView (`android/src`) that loads `android/assets/index.html`. All game logic is plain JS in `android/assets`.

## Layout
- `android/assets/app.js` engine (flow, stats, bank, crew, figures). `bank.js` bank and investments (not used in ocean and zombie).
- `android/assets/story*.js` story data. `story9a.js` ocean and zombie worlds, `story9c.js` their helper crew, rewritten opening and resource fail endings, `story9o1.js`/`story9z1.js` their scene pools.
- `android/assets/art`, `art2`, `faces`, `faces2`, `avatars`, `img`: SVG art, Gemini-made photos and cutouts, portraits. `crewimg.js` lists the helper portraits and ocean backgrounds that exist.
- `android/assets/voice`: NOT in this repo (see Voice).
- `tools/`: test, helpers, and the voice pipeline (`tools/voice`).
- `docs/`: dev notes, logo concepts, art prompts.

## Build the APK
Needs JDK 11+, Android SDK build-tools (aapt2, d8, zipalign, apksigner) and `android.jar` (API 35). The paths at the top of `build.sh` and in the tools scripts point to `/home/sandbox/...`; edit them for your machine.
```
export KEYSTORE=/path/to/your.jks KS_PASS=yourpassword
./build.sh out.apk
```
The signing key is not included. Make one with `keytool -genkeypair`. Version code and name are set in `build.sh`; the label on the splash is in `index.html`.

## Voice
The ~3500 clips (mp3, mono, 24 kHz, 32 kbps, about 105 MB) are generated, not stored. Each clip is named by a hash of speaker and text; `assets/voice/index.js` maps hashes to `window.VOICE`.
1. `cd tools/voice && node dump3.js && node dump_name.js` writes `lines.json` and `lines_name.json` (every spoken line).
2. `pip install edge-tts`, then run `python3 gen.py` and `python3 gen_name.py` repeatedly until they print `left 0`. Output goes to `mp3/`. Voices are ar-EG Salma and Shakir with a pitch and rate per character.
3. Encode into `android/assets/voice/` with `ffmpeg -i X.mp3 -ac 1 -ar 24000 -b:a 32k`, then rebuild `index.js` as `window.VOICE={"hash":1,...};`.
Without voice files the game runs, but silent.

## Test
`tools/run_test.sh` copies the assets to /tmp, runs `tools/test3.js` in headless Chrome and plays all six beginnings with four strategies. It reports script errors, bad references and repeated scenes. It does not test on a real device.

## Add story scenes
`tools/hdr.sh <bg> <label>` prints a file header. `tools/addfile.sh <name>` registers a new `story*.js`. Details in `docs/DEV-NOTES.md`.

## Status
Never run on a real phone and the voices were never listened to. Ocean and zombie are 40 levels with about 24 unique scenes each. Only one helper portrait crop was checked on screen. Cutouts of the street cast still have small grey remnants.
