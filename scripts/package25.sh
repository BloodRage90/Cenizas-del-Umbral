#!/usr/bin/env bash
# Package the checked-out candidate, with deterministic ZIP metadata on Linux.
set -euo pipefail
export TZ=UTC LC_ALL=C
umask 022
out=$(realpath -m "${1:?destino nuevo}")
mkdir "$out"
export GITHUB_SHA=$(git rev-parse HEAD)
export GITHUB_REF_NAME=feature/bloque-18-a-2-5-audiovisual-polish
node scripts/build-vertical.cjs "$out/Juego"
stamp=$(git show -s --format=%ct HEAD)
node - "$out/Juego" "$stamp" <<'JS'
const fs=require('node:fs'), [root,epoch]=process.argv.slice(2)
for (const name of ['build-info.json','game/build-info.json']) {
  const file=root+'/'+name
  const build=JSON.parse(fs.readFileSync(file))
  build.generatedAt=new Date(Number(epoch)*1000).toISOString()
  fs.writeFileSync(file,JSON.stringify(build,null,2)+'\n')
}
JS
echo "process.env.WEB_DEV_DIR = require('node:path').join(__dirname, 'Juego');" >"$out/Iniciar.cjs"
sed 's/WEB DEV en puerto /Cenizas del Umbral en http:\/\/127.0.0.1:/' scripts/serve-web-dev.cjs >>"$out/Iniciar.cjs"
cat >"$out/JUGAR.txt" <<TXT
Cenizas del Umbral · 18.A.2.5 · $GITHUB_REF_NAME
$GITHUB_SHA
Extrae todo. Con Node 22 ejecuta node Iniciar.cjs y abre http://127.0.0.1:4173/
Elige 18.A.2.5 · Agua y bronce. Las partidas de Libros comparten la ranura del mismo origen.
El botón musical permite activar ambiente, música y efectos. Ctrl+C cierra el servidor.
Las fechas del paquete se normalizan a la fecha del commit para poder verificar su recuperación.
TXT
cd "$out"
find Juego Iniciar.cjs JUGAR.txt -type f -exec chmod 644 {} + -exec touch -d "@$stamp" {} +
find Juego Iniciar.cjs JUGAR.txt -type f | sort | zip -q -X -0 Juego-18.A.2.5.zip -@
unzip -tq Juego-18.A.2.5.zip
sha256sum Juego-18.A.2.5.zip | tee SHA256SUMS
