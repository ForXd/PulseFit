#!/usr/bin/env bash
set -euo pipefail
bt=${ANDROID_BUILD_TOOLS:-${ANDROID_HOME:-}/build-tools/35.0.0}
apk=dist/PulseFit.apk
tag=${1:?Provide the release tag}
[[ $tag =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]]
cert=$("$bt/apksigner" verify --print-certs "$apk")
grep -Fxq 'Signer #1 certificate SHA-256 digest: 06d9fb5a8ab38f99fae01b5f154aa8f95973a83b98e098ebd5f0313996387336' <<< "$cert"
manifest=$("$bt/aapt2" dump badging "$apk")
grep -Fq "package: name='app.pulsefit.training'" <<< "$manifest"
grep -Fq "versionName='${tag#v}'" <<< "$manifest"
python3 - "$tag" <<'PY'
import pathlib, re, sys, zipfile, xml.etree.ElementTree as ET
version=sys.argv[1][1:]
manifest=ET.parse("android/AndroidManifest.xml").getroot()
assert manifest.get("{http://schemas.android.com/apk/res/android}versionName")==version
assert re.search(r'const APP_VERSION="'+re.escape(version)+'"',pathlib.Path("web/app.js").read_text())
with zipfile.ZipFile('dist/PulseFit.apk') as z:
    assert z.testzip() is None
    for asset in pathlib.Path('web').rglob('*'):
        if asset.is_file():
            assert z.read('assets/'+asset.relative_to('web').as_posix())==asset.read_bytes()
PY
