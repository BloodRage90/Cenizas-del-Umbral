#!/usr/bin/env bash
# Run from the repository root. Input A and B come from tests/web-dev/av18.spec.cjs.
set -eu
root=${1:?Indica el directorio de las tomas A y B}
test ! -e "$root/Revision-18A2.zip"
cp art/revision-18-a-2.html "$root/Comparar.html"
files=(Comparar.html)
for side in A B; do
  dir=river
  if [ "$side" = B ]; then dir=symphony; fi
  for id in valdara elara bosque normal j01 j04 c01 c02 c03 b06; do
    file="$side/$id.mp4"
    codecs=$(ffprobe -v error -show_entries stream=codec_name -of csv=p=0 "$root/$file")
    grep -qx h264 <<< "$codecs"
    grep -qx aac <<< "$codecs"
    files+=("$file")
  done
  for id in intro plaza elara bosque battle custodian j04; do
    t=9
    if [ "$id" = intro ]; then t=74; fi
    ffmpeg -v error -y -ss "$t" -i "dist/music/$dir/$id.mp3" -t 18 -c copy "$root/$side/$id.mp3"
    files+=("$side/$id.mp3")
  done
done
cd "$root"
zip -q -0 Revision-18A2.zip "${files[@]}"
unzip -tq Revision-18A2.zip
