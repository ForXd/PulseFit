#!/usr/bin/env bash
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
bt=${ANDROID_BUILD_TOOLS:-${ANDROID_HOME:-}/build-tools/35.0.0}
android=${ANDROID_PLATFORM_JAR:-${ANDROID_HOME:-}/platforms/android-35/android.jar}
: "${PULSE_KEYSTORE:?Set path to the original PKCS12 signing key}"
: "${PULSE_PASSWORD_FILE:?Set path to its password file}"
build=$(mktemp -d)
trap 'rm -rf "$build"' EXIT
mkdir -p "$build"/{classes,dex,gen,res/drawable-nodpi} "$root/dist"
cp -R "$root/android/res/." "$build/res/"
cp "$root/web/assets/icon-192.png" "$build/res/drawable-nodpi/icon.png"
"$bt/aapt2" compile --dir "$build/res" -o "$build/resources.zip"
"$bt/aapt2" link -o "$build/app.apk" --manifest "$root/android/AndroidManifest.xml" \
    --java "$build/gen" -I "$android" -A "$root/web" "$build/resources.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -encoding UTF-8 \
    -bootclasspath "$android:$bt/core-lambda-stubs.jar" -d "$build/classes" \
    "$build/gen/app/pulsefit/training/R.java" "$root"/android/src/*.java
(cd "$build/classes" && zip -qr "$build/classes.jar" .)
"$bt/d8" --lib "$android" --min-api 28 --output "$build/dex" "$build/classes.jar"
(cd "$build/dex" && zip -0q "$build/app.apk" classes.dex)
"$bt/zipalign" -f 4 "$build/app.apk" "$build/aligned.apk"
"$bt/apksigner" sign --ks "$PULSE_KEYSTORE" --ks-key-alias pulsefit \
    --ks-pass "file:$PULSE_PASSWORD_FILE" --v4-signing-enabled false \
    --out "$build/PulseFit.apk" "$build/aligned.apk"
"$bt/apksigner" verify --verbose "$build/PulseFit.apk"
mv "$build/PulseFit.apk" "$root/dist/PulseFit.apk"
