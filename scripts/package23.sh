#!/usr/bin/env bash
# Run at the repository root with a new output directory, or supply a completed capture directory as second argument.
set -euo pipefail
out=$(realpath -m "$1")
mkdir "$out"
base=4790d5b4d1a1188edfd342337a0bc4c9c427a0d8
candidate=acc068402766ed100888f1e7a9b2263ae6e8351a
branch=feature/bloque-18-a-2-3-complete-artistic-roster
if [[ -n ${2:-} ]]; then
  capture=$(realpath "$2")
else
  capture=$(mktemp -d)
  git clone -q --local --no-checkout . "$capture/repo"
  for side in A B; do
    # The A take is unaffected by the camera correction. Recapture on cache miss.
    if [[ $side == A && -n ${AV23_ACCEPTED:-} && -f $AV23_ACCEPTED/SHA256SUMS ]] &&
      (cd "$AV23_ACCEPTED" && sha256sum -c SHA256SUMS) &&
      unzip -p "$AV23_ACCEPTED/Comparador-18.A.2.3.zip" REVISAR.txt | grep -Fxq "A · $base";then
      unzip -q "$AV23_ACCEPTED/Comparador-18.A.2.3.zip" 'A/*' -d "$capture"
      echo "A recuperada de 50339836358"
      continue
    fi
    rev=$base
    dest=Origen
    ref=feature/bloque-18-a-2-2-integracion-artistica
    if [[ $side == B ]]; then rev=$candidate; dest=Juego; ref=$branch; fi
    git -C "$capture/repo" checkout -q --detach "$rev"
    (cd "$capture/repo" && GITHUB_SHA=$rev GITHUB_REF_NAME=$ref node scripts/build-vertical.cjs "$capture/$dest")
    export AV18_DIR="$capture/$side" AV18_CAST="$capture/$side" AV18_MIX=symphony AV21=B AV22=B AV23="$side" WEB_DEV_DIR="$capture/$dest"
    mkdir "$AV18_DIR"
    pw=(node_modules/.bin/playwright test -c playwright.web-dev.config.cjs --trace=off)
    "${pw[@]}" --project=desktop --project=mobile-390 av18 -g 'valdara|elara|j04|j01|c01|c02|c03'
    "${pw[@]}" --project=desktop field-coverage -g ' formación estable|aliados en el fresno|pose en el puente|Libros defensa 18 · (perfecta|parcial)'
    "${pw[@]}" roster23
  done
fi
grep -q "$candidate" "$capture/Juego/game/build-info.json"
cp art/revision-18-a-2-3.html "$out/Comparar.html"
mkdir "$out/Atlas"
cp "$capture"/Juego/game/atelier/{town,nudo}.webp "$out/Atlas"
for file in "$capture"/Juego/game/roster/*.webp;do
  if [[ $file != *Fight.webp ]];then cp "$file" "$out/Atlas";fi
done
shopt -s nullglob
for side in A B;do
  mkdir "$out/$side"
  for file in "$capture/$side/"{valdara,j04,j01,c01,c02,c03}.mp4 "$capture/$side/"*.jpg;do
    ln "$file" "$out/$side/" || cp "$file" "$out/$side/"
  done
  for file in "$capture/$side/"*.png;do
    name=$(basename "$file" .png)
    ffmpeg -v error -i "$file" -frames:v 1 -pix_fmt yuvj444p -q:v 1 -threads 1 "$out/$side/$name.jpg"
  done
  [[ $(find "$out/$side" -name '*.jpg' | wc -l) -eq 66 ]]
done
launcher(){
  echo "$1"
  sed 's/WEB DEV en puerto /Cenizas del Umbral en http:\/\/127.0.0.1:/' scripts/serve-web-dev.cjs
}
launcher "process.env.WEB_DEV_DIR = require('node:path').join(__dirname, 'Juego');" > "$out/Iniciar.cjs"
launcher "process.env.WEB_DEV_DIR = __dirname;" >"$out/Revisar.cjs"
echo "18.A.2.3 · $branch · $candidate
Descomprime el ZIP completo. Con Node 22, ejecuta node Iniciar.cjs en la carpeta extraída. Abre http://127.0.0.1:4173/ y elige 18.A.2.3 · Reparto ilustrado. Usarás el mismo guardado de Libros en ese origen. Comprueba la mezcla C en el selector musical. Para cerrar el servidor usa Ctrl+C." >"$out/JUGAR.txt"
echo "A · $base
B · $candidate
Extrae todo y abre Comparar.html. Si tu navegador restringe archivos locales, usa node Revisar.cjs y abre http://127.0.0.1:4173/Comparar.html con el juego cerrado." >"$out/REVISAR.txt"
cd "$out"
for file in {A,B}/{j04,j01,valdara}.mp4;do
  duration=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$file")
  echo "$file $duration"
  awk -v d="$duration" 'BEGIN{exit (d<15 || d>20)}'
done
zip -q -0 Juego-18.A.2.3.zip Iniciar.cjs JUGAR.txt
(cd "$capture" && zip -q -0 -r "$out/Juego-18.A.2.3.zip" Juego)
zip -q -0 -r Comparador-18.A.2.3.zip Revisar.cjs Comparar.html REVISAR.txt A B Atlas
sha256sum *.zip > SHA256SUMS
sha256sum -c SHA256SUMS
