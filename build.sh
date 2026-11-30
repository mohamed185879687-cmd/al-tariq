#!/bin/bash
set -e
export JAVA_HOME=/home/sandbox/jdk
export PATH=$JAVA_HOME/bin:$PATH
BT=/home/sandbox/sdk/build-tools/android-14
AJ=/home/sandbox/sdk/platforms/android-35/android.jar
P=/home/sandbox/game/android
OUT=${1:-/home/sandbox/game/Tariq.apk}
cd $P
rm -rf build && mkdir -p build/gen build/classes build/dex
$BT/aapt2 compile --dir res -o build/res.zip
$BT/aapt2 link -o build/base.apk -I $AJ --manifest AndroidManifest.xml -A assets --java build/gen \
  --min-sdk-version 21 --target-sdk-version 34 --version-code 15 --version-name 3.6b build/res.zip
javac -nowarn --release 11 -classpath $AJ -d build/classes $(find src build/gen -name '*.java')
$BT/d8 --release --min-api 21 --lib $AJ --output build/dex $(find build/classes -name '*.class')
python3 - <<'PY'
import zipfile
base='/home/sandbox/game/android/build/base.apk'; out='/home/sandbox/game/android/build/unsigned.apk'
zin=zipfile.ZipFile(base); zout=zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED)
for it in zin.infolist():
    if it.filename.startswith('META-INF/'): continue
    zout.writestr(it, zin.read(it.filename))
zout.writestr('classes.dex', open('/home/sandbox/game/android/build/dex/classes.dex','rb').read())
zout.close()
PY
$BT/zipalign -p -f 4 build/unsigned.apk build/aligned.apk
$BT/apksigner sign --ks "${KEYSTORE:?set KEYSTORE}" --ks-pass "pass:${KS_PASS:?set KS_PASS}" --key-pass "pass:${KS_PASS}" \
  --out "$OUT" build/aligned.apk
$BT/apksigner verify "$OUT"
ls -la "$OUT"
