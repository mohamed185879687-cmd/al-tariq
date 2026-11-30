<div align="center">

<img src="docs/logo/tareeq-icon.png" alt="طريق النجاة" width="100%">

# طريق النجاة · Tareeq El-Nagah

**لعبة أندرويد مصرية بالعامية: كل اختيار ليه تمن، وكل طريق ليه نجاة.**

*An original Egyptian-Arabic Android narrative and life-choice game. Every choice has a price, every road has an ending.*

[**⬇ تحميل اللعبة · Download APK (v3.5b)**](https://github.com/mohamed185879687-cmd/al-tariq/releases/tag/v3.5b) · [🌐 العب على الويب · Play on the web](http://46.202.171.194/tariq/)

</div>

---

## عن اللعبة · About

**العربي:** "طريق النجاة" لعبة قصصية واقتصادية بالعامية المصرية. بتختار بداية حياتك، وبعدين كل قرار بيحرك فلوسك وصحتك وعلاقاتك. ممكن تكسب، وممكن تخسر كل حاجة. الشخصيات ليها أصوات مسجلة، والصور كلها من صنعنا.

**English:** *Tareeq El-Nagah* ("Road to Survival") is a story-driven life and economy game in Egyptian Arabic. You pick a starting life, then weighted and priced choices push your money, health and relationships up or down until you reach one of many endings. Characters are voiced, and all art is our own. No gore.

## المميزات · Features

| | العربي | English |
|---|---|---|
| 🚪 | **٦ بدايات مختلفة**: تاجر، مخزن، ورشة، شارع، ناجي من البحر، ناجي من الزومبي | **6 beginnings**: merchant, warehouse, workshop, street, ocean survivor, zombie survivor |
| 🏁 | **٨ نهايات لكل عالم** | **8 endings per world** |
| 🎙️ | **3,981 مقطع صوتي مسجل** بأصوات مصرية | **3,981 recorded voice clips** in Egyptian Arabic |
| 🤝 | **مساعدين بنظام ثقة**: قراراتك بتبني علاقتك بيهم | **Helper characters with a trust system** |
| ⚔️ | **غارات** وخريطة رحلة وقصة متصلة | **Raids**, a journey map, and fixed story continuity |
| ⚡ | **حوار سريع** | **Fast dialogue** |
| 💰 | **اقتصاد حقيقي**: بنك واستثمارات وأسعار للقرارات | **Real economy**: bank, investments, priced decisions |
| 🎨 | **رسم وصور من صنعنا** | **Our own art** and portraits |

## لقطات · Screenshots

<table>
<tr>
<td align="center"><img src="android/assets/art2/bg_merchant.jpg" width="230"><br><sub>التاجر · Merchant</sub></td>
<td align="center"><img src="android/assets/art2/bg_warehouse.jpg" width="230"><br><sub>المخزن · Warehouse</sub></td>
<td align="center"><img src="android/assets/art2/bg_workshop.jpg" width="230"><br><sub>الورشة · Workshop</sub></td>
</tr>
<tr>
<td align="center"><img src="android/assets/art2/bg_street.jpg" width="230"><br><sub>الشارع · Street</sub></td>
<td align="center"><img src="android/assets/art2/bg_ocean_2.jpg" width="230"><br><sub>البحر · Ocean</sub></td>
<td align="center"><img src="android/assets/art2/bg_ocean_3.jpg" width="230"><br><sub>البحر · Ocean</sub></td>
</tr>
</table>

### الشخصيات · Characters

<table>
<tr>
<td align="center"><img src="android/assets/art2/crew_amr.jpg" width="110"><br><sub>عمرو</sub></td>
<td align="center"><img src="android/assets/art2/crew_dina.jpg" width="110"><br><sub>دينا</sub></td>
<td align="center"><img src="android/assets/art2/crew_maryam.jpg" width="110"><br><sub>مريم</sub></td>
<td align="center"><img src="android/assets/art2/crew_medhat.jpg" width="110"><br><sub>مدحت</sub></td>
<td align="center"><img src="android/assets/art2/crew_yasin.jpg" width="110"><br><sub>ياسين</sub></td>
<td align="center"><img src="android/assets/art2/crew_zizo.jpg" width="110"><br><sub>زيزو</sub></td>
</tr>
</table>

## التحميل · Download

1. افتح صفحة [الإصدار v3.5b](https://github.com/mohamed185879687-cmd/al-tariq/releases/tag/v3.5b) ونزّل `tareeq-el-nagah-v3.5b.apk`.
2. فعّل "التثبيت من مصادر غير معروفة" على موبايلك وثبّت الملف.

Open the [v3.5b release](https://github.com/mohamed185879687-cmd/al-tariq/releases/tag/v3.5b), download `tareeq-el-nagah-v3.5b.apk`, allow installs from unknown sources, and install.

SHA-256: `ffd917f6661637f38e7202e3ebd557dee57ec3122f1735b9e219685db47de85f`

## للمطورين · Developer notes

The app is one WebView (`android/src`) that loads `android/assets/index.html`. All game logic is plain JS in `android/assets`.

### Layout
- `android/assets/app.js`: engine (flow, stats, bank, crew, figures). `bank.js`: bank and investments (not used in ocean and zombie).
- `android/assets/story*.js`: story data. `story9a.js` holds the ocean and zombie worlds, `story9c.js` their helper crew, `story9o1.js` and `story9z1.js` their scene pools.
- `android/assets/art`, `art2`, `faces`, `faces2`, `avatars`, `img`: SVG art, photos, cutouts and portraits. `crewimg.js` lists the helper portraits and ocean backgrounds.
- `android/assets/voice`: the generated voice clips (mp3) and `index.js`.
- `tools/`: test, helpers, and the voice pipeline (`tools/voice`).
- `docs/`: dev notes, logo concepts, art prompts.

### Build the APK
Needs JDK 11+, Android SDK build-tools (aapt2, d8, zipalign, apksigner) and `android.jar` (API 35). The paths at the top of `build.sh` and in the tools scripts point to `/home/sandbox/...`; edit them for your machine.
```
export KEYSTORE=/path/to/your.jks KS_PASS=yourpassword
./build.sh out.apk
```
The signing key is not included. Make one with `keytool -genkeypair`. Version code and name are set in `build.sh`; the label on the splash is in `index.html`.

### Voice
The 3,981 clips (mp3, mono, 24 kHz, 32 kbps) are generated by the scripts below and are included in this repo. Each clip is named by a hash of speaker and text; `assets/voice/index.js` maps hashes to `window.VOICE`.
1. `cd tools/voice && node dump3.js && node dump_name.js` writes `lines.json` and `lines_name.json` (every spoken line).
2. `pip install edge-tts`, then run `python3 gen.py` and `python3 gen_name.py` repeatedly until they print `left 0`. Output goes to `mp3/`. Voices are ar-EG Salma and Shakir with a pitch and rate per character.
3. Encode into `android/assets/voice/` with `ffmpeg -i X.mp3 -ac 1 -ar 24000 -b:a 32k`, then rebuild `index.js` as `window.VOICE={"hash":1,...};`.

Without voice files the game runs, but silent.

### Test
`tools/run_test.sh` copies the assets to /tmp, runs `tools/test3.js` in headless Chrome and plays all six beginnings with four strategies. It reports script errors, bad references and repeated scenes. It does not test on a real device.

### Add story scenes
`tools/hdr.sh` prints a file header. `tools/addfile.sh` registers a new `story*.js`. Details in `docs/DEV-NOTES.md`.

## الحالة · Status

**بصراحة · Honestly:** the game has not been tested on a real phone yet, and the voices have not been listened to end to end. Expect rough edges — and tell us what you find.
