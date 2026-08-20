#!/usr/bin/env bash
# Détoure un portrait et le prépare pour le site.
#
#   ./scripts/portrait.sh ~/Downloads/portrait.png florent
#
# Le détourage utilise Vision (macOS), sans dépendance à installer. La sortie
# est un WebP avec transparence : le sujet se pose sur n'importe quel fond de
# section, et le format divise le poids par dix face à un PNG.

set -euo pipefail

source="${1:?usage: portrait.sh <fichier> [nom-de-sortie]}"
nom="${2:-portrait}"
binaire=".cache/detourer"

mkdir -p .cache
if [[ ! -x "$binaire" || scripts/detourer.swift -nt "$binaire" ]]; then
  echo "  compilation de l'outil de détourage..."
  swiftc -O -o "$binaire" scripts/detourer.swift
fi

"$binaire" "$source" ".cache/${nom}-detoure.png"

ffmpeg -y -loglevel error -i ".cache/${nom}-detoure.png" \
  -vf "scale='min(1024,iw)':-2:flags=lanczos" \
  -c:v libwebp -quality 82 -compression_level 6 "public/media/${nom}.webp"

echo "  ${source##*/} ($(du -h "$source" | cut -f1)) -> public/media/${nom}.webp ($(du -h "public/media/${nom}.webp" | cut -f1))"
