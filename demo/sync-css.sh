#!/bin/sh
# Copia il disegno dell'app vera (~/orbita) nel mockup: stessi file, stesso ordine di caricamento.
# Il mockup non si ridisegna a mano: si rilancia questo e si rigenera tutto.
set -e
ORB=${ORBITA:-$HOME/orbita}/src/app
OUT=$(dirname "$0")/../app.css
{ echo "/* Copiato da ~/orbita (orbita.css + globals.css + minimal.css) con demo/sync-css.sh: non modificare qui. */"
  cat "$ORB/orbita.css" "$ORB/globals.css" "$ORB/minimal.css"; } > "$OUT"
echo "app.css aggiornato da $(cd "$ORB/../.." && git rev-parse --short HEAD)"
