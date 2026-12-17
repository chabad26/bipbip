#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
export PATH="${ANDROID_HOME:-$HOME/Android/Sdk}/platform-tools:$PATH"
url=http://127.0.0.1:3110
server=

fail() { echo "BipBip : $*" >&2; exit 1; }
cleanup() {
  if [[ -n $server ]]; then
    kill -TERM -- "-$server" 2>/dev/null || true
  fi
}
trap cleanup EXIT
trap 'exit 130' INT TERM

if ! command -v node >/dev/null || ! command -v npm >/dev/null; then
  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  if [[ -r "$NVM_DIR/nvm.sh" ]]; then
    source "$NVM_DIR/nvm.sh" --no-use
    nvm use --silent default || nvm use --silent 24 || fail "Impossible d’activer Node via NVM."
  fi
fi

for tool in docker curl node npm setsid; do
  command -v "$tool" >/dev/null || fail "Commande absente : $tool"
done
docker info >/dev/null 2>&1 || fail "Docker inaccessible. Démarre Docker puis relance ./demo.sh."
[[ -x node_modules/.bin/next ]] || npm ci

echo "Vérification de PostgreSQL…"
db=bipbip-demo
if docker container inspect "$db" >/dev/null 2>&1; then
  docker start "$db" >/dev/null
elif docker container inspect bipbip-db-1 >/dev/null 2>&1; then
  db=bipbip-db-1
  docker start "$db" >/dev/null
else
  npm run db
fi
ready_db() {
  docker exec "$db" pg_isready -h 127.0.0.1 -U postgres -d bipbip >/dev/null 2>&1
}
for ((i=0;i<60;i++)); do
  if ready_db; then break; fi
  sleep 1
done
ready_db || fail "PostgreSQL indisponible. Consulte docker logs $db."

ready_web() {
  curl -fs --max-time 5 "$url/" | grep -F 'BipBip' >/dev/null &&
  curl -fs --max-time 5 "$url/api/places" | grep -F '"offer":' >/dev/null
}
if ready_web; then
  echo "Serveur BipBip déjà actif."
else
  echo "Démarrage du site et de l’API…"
  setsid npm run dev &
  server=$!
  deadline=$((SECONDS+90))
  until ready_web; do
    kill -0 "$server" 2>/dev/null || fail "Démarrage interrompu. Vérifie les ports 3110 et 3111."
    (( SECONDS < deadline )) || fail "Le site ou les lieux ne répondent pas."
    sleep 1
  done
fi
echo "BipBip disponible sur le PC : $url"

launch_phone() {
  command -v adb >/dev/null || { echo "ADB introuvable."; return 1; }
  local state
  state=$(adb -d get-state 2>/dev/null) || state=
  if [[ $state != device ]]; then
    echo "Branche un seul téléphone USB, déverrouille-le et autorise le débogage."
    adb devices -l
    return 1
  fi
  adb -d reverse tcp:3110 tcp:3110 >/dev/null || return 1
  if adb -d shell pm path ovh.olidev.bipbip.debug | grep '^package:' >/dev/null; then
    adb -d shell am start -W -n ovh.olidev.bipbip.debug/ovh.olidev.bipbip.Launcher
  else
    adb -d shell am start -W -a android.intent.action.VIEW -d "$url"
  fi
}
launch_phone || echo "Démo disponible sur PC. Pour réessayer l’USB, relance ./demo.sh dans un autre terminal."
if [[ -n $server ]]; then
  echo "Garde ce terminal ouvert. Ctrl+C pour arrêter le site et l’API."
  wait "$server"
fi
