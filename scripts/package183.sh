#!/usr/bin/env bash
# Package the checked-out candidate, with deterministic ZIP metadata on Linux.
set -euo pipefail
export TZ=UTC LC_ALL=C
umask 022
out=$(realpath -m "${1:?destino nuevo}")
mkdir "$out"
export GITHUB_SHA=$(git rev-parse HEAD)
export GITHUB_REF_NAME=feature/bloque-18-a-3-books-1-2-acceptance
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
cp scripts/acceptance/launch183.cjs "$out/Iniciar.cjs"
node - "$out" <<'JS'
const fs=require('node:fs'),dir=process.argv[2];
const names=fs.readdirSync(dir+'/Juego',{recursive:true,withFileTypes:true})
  .filter(e=>e.isFile()).map(e=>require('node:path').relative(dir+'/Juego',e.parentPath+'/'+e.name)).sort();
fs.writeFileSync(dir+'/Inventario.json',JSON.stringify(names));
JS
cat >"$out/JUGAR.txt" <<TXT
Cenizas del Umbral · 18.A.3 · $GITHUB_REF_NAME
$GITHUB_SHA
Extrae todo. Con Node 22 ejecuta node Iniciar.cjs y abre http://127.0.0.1:4183/
Elige 18.A.3 · Libros I y II · Agua y bronce. El puerto de revisión usa una ranura separada del 4173.
Para probar en una Wi-Fi privada de confianza, cierra el servidor y usa node Iniciar.cjs IPv4-PC IPv4-TELEFONO.
El móvil usa su propio guardado. Solo se admite la IP indicada. La conexión local es HTTP sin cifrado.
No abras puertos al exterior ni desactives protecciones. Cierra con Ctrl+C. El modo móvil caduca a la hora.
El botón musical permite activar ambiente, música y efectos. Ctrl+C cierra el servidor.
Las fechas del paquete se normalizan a la fecha del commit para poder verificar su recuperación.
TXT
cd "$out"
find Juego Iniciar.cjs Inventario.json JUGAR.txt -type f -exec chmod 644 {} + -exec touch -d "@$stamp" {} +
find Juego Iniciar.cjs Inventario.json JUGAR.txt -type f | sort | zip -q -X -0 Juego-18.A.3.zip -@
unzip -tq Juego-18.A.3.zip
sha256sum Juego-18.A.3.zip | tee SHA256SUMS
