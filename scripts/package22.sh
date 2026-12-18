#!/usr/bin/env bash
# Run at the repository root with a new output directory, or supply a completed capture directory as second argument.
set -euo pipefail
out=$(realpath -m "$1")
mkdir "$out"
base=7f78399cea9a2c65481c261ef75e28c0bc052038
candidate=4790d5b4d1a1188edfd342337a0bc4c9c427a0d8
branch=feature/bloque-18-a-2-2-integracion-artistica
if [[ -n ${2:-} ]]; then
  capture=$(realpath "$2")
else
  capture=$(mktemp -d)
  git clone -q --local --no-checkout . "$capture/repo"
  for side in A B; do
    rev=$base
    dest=Origen
    ref=feature/bloque-18-a-2-1-artistic-coherence
    if [[ $side == B ]]; then rev=$candidate; dest=Juego; ref=$branch; fi
    git -C "$capture/repo" checkout -q --detach "$rev"
    (cd "$capture/repo" && GITHUB_SHA=$rev GITHUB_REF_NAME=$ref node scripts/build-vertical.cjs "$capture/$dest")
    export AV18_DIR="$capture/$side" AV18_CAST="$capture/$side" AV18_MIX=symphony AV21=B AV22="$side" WEB_DEV_DIR="$capture/$dest"
    mkdir "$AV18_DIR"
    for key in intro plaza bosque custodian; do
      bash scripts/level22.sh "$WEB_DEV_DIR/game/music/symphony/$key.mp3" "$AV18_DIR/$key.mp3"
    done
    node_modules/.bin/playwright test -c playwright.web-dev.config.cjs --project=desktop --project=mobile-390 av18 -g 'valdara|elara|j04|c02|c03'
    node_modules/.bin/playwright test -c playwright.web-dev.config.cjs --project=desktop field-coverage -g 'pose en el puente · Cael'
  done
fi
grep -q "$candidate" "$capture/Juego/game/build-info.json"
cp art/revision-18-a-2-2.html "$out/Comparar.html"
for side in A B; do
  mkdir "$out/$side"
  cp "$capture/$side/"{valdara,j04,c02,c03}.mp4 "$capture/$side/"{intro,plaza,bosque,custodian}.mp3 "$capture/$side/"{valdara,j04,elara,margen-mobile,elara-mobile,j04-mobile,valdara-mobile,Cael-carga,Cael-contacto,Cael-retorno}.png "$out/$side/"
done
launcher(){
  echo "$1"
  sed 's/WEB DEV en puerto /Cenizas del Umbral en http:\/\/127.0.0.1:/' scripts/serve-web-dev.cjs
}
launcher "process.env.WEB_DEV_DIR = require('node:path').join(__dirname, 'Juego');" > "$out/Iniciar.cjs"
launcher "process.env.WEB_DEV_DIR = __dirname;" >"$out/Revisar.cjs"
echo "18.A.2.2 · $branch · $candidate
Descomprime el ZIP completo. Con Node 22, ejecuta node Iniciar.cjs en la carpeta extraída. Abre http://127.0.0.1:4174/ y elige 18.A.2.2 · Valdara y el Nudo. Usarás el mismo guardado de Libros en ese origen. Comprueba la mezcla C en el selector musical. Para cerrar el servidor usa Ctrl+C." >"$out/JUGAR.txt"
echo "A · $base
B · $candidate
Extrae todo y abre Comparar.html. Si tu navegador restringe archivos locales, usa node Revisar.cjs y abre http://127.0.0.1:4174/Comparar.html con el juego cerrado." >"$out/REVISAR.txt"
cd "$out"
for key in intro plaza bosque custodian; do
  for side in A B; do
    file="$side/$key.mp3"
    duration=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$file")
    level=$(ffmpeg -nostats -i "$file" -af 'ebur128=framelog=verbose' -f null - 2>&1 | awk '/^ +I:/{print $2}')
    echo "$file $duration s $level LUFS"
    awk -v d="$duration" 'BEGIN{exit d<30}'
    if [[ $side == A ]];then a=$level;else awk -v a="$a" -v b="$level" 'BEGIN{exit (a-b)^2>0.25}';fi
  done
done > niveles.txt
for file in {A,B}/{j04,valdara}.mp4;do
  duration=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$file")
  awk -v d="$duration" 'BEGIN{exit (d<15 || d>20)}'
done
zip -q -0 Juego-18.A.2.2.zip Iniciar.cjs JUGAR.txt
(cd "$capture" && zip -q -0 -r "$out/Juego-18.A.2.2.zip" Juego)
zip -q -0 -r Comparador-18.A.2.2.zip Revisar.cjs Comparar.html REVISAR.txt niveles.txt A B
sha256sum *.zip > SHA256SUMS
sha256sum -c SHA256SUMS
