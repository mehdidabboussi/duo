#!/bin/bash
# Construit et signe l'application Android. Usage : ANDROID_HOME=… CLE=duo.keystore MDP=… ./construire.sh sortie.apk
# La clé n'est jamais dans ce dépôt : sans la même clé, une mise à jour ne peut pas remplacer l'ancienne version.
set -euo pipefail; cd "$(dirname "$0")"; S="$ANDROID_HOME/build-tools/35.0.0"; J="$ANDROID_HOME/platforms/android-35/android.jar"; T=$(mktemp -d); V=$(grep -oP 'VERSION = \K\d+' src/fr/duosuivi/app/MainActivity.java)
"$S/aapt2" compile --dir res -o "$T/res.zip"
"$S/aapt2" link -o "$T/base.apk" -I "$J" --manifest AndroidManifest.xml --java "$T/gen" --min-sdk-version 29 --target-sdk-version 34 --version-code "$V" --version-name "1.$V" "$T/res.zip"
mkdir "$T/cls"; javac -nowarn --release 11 -classpath "$J" -d "$T/cls" $(find src "$T/gen" -name '*.java')
"$S/d8" --release --min-api 29 --lib "$J" --output "$T" $(find "$T/cls" -name '*.class')
(cd "$T" && zip -q base.apk classes.dex); "$S/zipalign" -f -p 4 "$T/base.apk" "$T/aligne.apk"
"$S/apksigner" sign --ks "$CLE" --ks-pass env:MDP --out "$1" "$T/aligne.apk"; rm -rf "$T"
