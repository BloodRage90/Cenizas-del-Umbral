#!/usr/bin/env bash
# Run from the checkout. A and B are immutable gameplay revisions.
set -euo pipefail
out=$(realpath -m "$1")
a=acc068402766ed100888f1e7a9b2263ae6e8351a
b=6f0c2881f8aacb02dfbd92cd3841305b4aa7549a
branch=feature/bloque-18-a-2-4-living-world
mkdir -p "$out"
build(){
  local target=$1 ref=$2 revision=$3
  (cd "$out/source" && git checkout -q --detach "$revision" &&
    GITHUB_REF_NAME=$ref GITHUB_SHA=$revision node scripts/build-vertical.cjs "$target")
}
if [[ $# -eq 1 ]];then
  git clone -q --local --no-checkout . "$out/source"
  build "$out/Origen" feature/bloque-18-a-2-3-complete-artistic-roster "$a"
  build "$out/Juego" "$branch" "$b"
  export AV21=B AV22=B AV23=B AV18_MIX=symphony
  for side in A B;do
    export AV24=$side AV18_DIR="$out/$side" AV18_CAST="$out/$side"
    export WEB_DEV_DIR="$out/Juego"
    if [[ $side == A ]];then export WEB_DEV_DIR="$out/Origen";fi
    mkdir "$AV18_DIR"
    node scripts/serve-web-dev.cjs & server=$!
    trap 'kill "$server" 2>/dev/null || true' EXIT
    node scripts/living-review.cjs "$side" "$AV18_DIR" plaza taller criptas bosque molino embarcadero lindero explanada reducido
    node scripts/living-scenes.cjs "$side" "$AV18_DIR"
    kill "$server"
    wait "$server" || true
    trap - EXIT
    pw=(node_modules/.bin/playwright test -c playwright.web-dev.config.cjs --trace=off)
    "${pw[@]}" --project=desktop field-coverage -g 'formación estable · (echo|chest-guardian|taller-clockwork-raven|bosque-willow-spirit|custodian|j04)$|aliados en el fresno · elara\+ordan$'
    "${pw[@]}" roster23 --project=mobile-390
    for img in "$AV18_DIR"/fight-*.png;do
      ffmpeg -loglevel error -i "$img" -frames:v 1 -q:v 2 -threads 1 "${img%.png}.jpg"
    done
  done
fi
launcher(){
  echo "$1"
  sed -e 's/WEB DEV en puerto /Cenizas del Umbral en http:\/\/127.0.0.1:/' -e "/'.mp4':/a\  '.webm': 'video/webm'," scripts/serve-web-dev.cjs
}
launcher "process.env.WEB_DEV_DIR = require('node:path').join(__dirname, 'Juego');" > "$out/Iniciar.cjs"
launcher "process.env.WEB_DEV_DIR = __dirname;" > "$out/Revisar.cjs"
cp art/revision-18-a-2-4.html "$out/Comparar.html"
echo "18.A.2.4 · $branch · $b
Extrae el ZIP completo. Ejecuta node Iniciar.cjs con Node 22 y abre http://127.0.0.1:4173/ en tu navegador.
Elige 18.A.2.4 · Escenarios vivos. Comparte guardado con Libros desde el mismo origen.
Activa la música y ajusta Ambiente en el menú musical. Ctrl+C cierra el servidor." >"$out/JUGAR.txt"
echo "A · $a
B · $b
Extrae todo. Con el juego cerrado, ejecuta node Revisar.cjs y abre http://127.0.0.1:4173/Comparar.html.
También puedes abrir Comparar.html si tu navegador admite archivos locales. Usa un navegador con WebM, VP8 y Opus.
Los vídeos registran directamente el lienzo y el audio del juego. Las imágenes incluyen la interfaz.
Todas las tomas usan estados preparados. Las correcciones de cámara y posición del combate se conservan." >"$out/REVISAR.txt"
cd "$out"
if [[ ${2:-} != compare ]];then
 grep -q "$b" Juego/game/build-info.json
 zip -q -0 -r Juego-18.A.2.4.zip Iniciar.cjs JUGAR.txt Juego
fi
if [[ ${2:-} != game ]];then
 files=(Comparar.html REVISAR.txt Revisar.cjs)
 for side in A B;do
   for name in plaza taller criptas bosque molino embarcadero;do
     v="$side/$name.webm"
     duration=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$v")
     awk -v d="$duration" 'BEGIN{exit (d<20 || d>30)}'
     files+=("$v")
   done
   for name in lindero explanada umbral llegada dialog-390 reducido c01 copia sendero c03 fight-echo fight-taller-clockwork-raven fight-chest-guardian fresno-elara-ordan fight-bosque-willow-spirit fight-custodian fight-j04;do
     test -s "$side/$name.jpg"
     files+=("$side/$name.jpg")
   done
 done
 zip -q -0 Comparador-18.A.2.4.zip "${files[@]}"
fi
sha256sum *.zip >SHA256SUMS
sha256sum -c SHA256SUMS
