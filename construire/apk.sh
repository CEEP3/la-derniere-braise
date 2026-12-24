#!/bin/bash
# Construit l'appli Android (la-derniere-braise.apk) dans un conteneur Docker, sur le serveur CEEP3.
# La clé de signature n'est PAS dans ce dépôt public : dossier donné par CLE (keystore + signature.properties).
# Sans la même clé, Android refuse de mettre à jour l'appli déjà installée. Augmenter versionCode à chaque nouvelle version.
set -euo pipefail
cd "$(dirname "$0")/.."
CLE="${CLE:-$HOME/apps/socle/cles/la-derniere-braise-android}"
[ -f "$CLE/signature.properties" ] || { echo "Clé de signature introuvable dans $CLE"; exit 1; }
docker run --rm --name braise-apk --cpus 4 -u "$(id -u):$(id -g)" -e HOME=/tmp -e GRADLE_USER_HOME=/cache/gradle \
  -v "$PWD/android:/a" -v "$CLE:/cle:ro" -v deckpc-gradle-cache:/cache -w /a ghcr.io/cirruslabs/android-sdk:34 bash -c '
  set -e
  if [ ! -x /cache/gradle-8.7/bin/gradle ]; then
    curl -sSL -o /tmp/g.zip https://services.gradle.org/distributions/gradle-8.7-bin.zip; unzip -q /tmp/g.zip -d /cache
  fi
  /cache/gradle-8.7/bin/gradle --no-daemon -q assembleRelease
  "$(ls -d $ANDROID_HOME/build-tools/* | tail -1)/apksigner" verify --print-certs app/build/outputs/apk/release/app-release.apk | head -2'
cp android/app/build/outputs/apk/release/app-release.apk la-derniere-braise.apk
ls -la la-derniere-braise.apk
