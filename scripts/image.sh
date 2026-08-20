#!/usr/bin/env bash
# Prépare une image pour le site : redimensionne, convertit en JPEG optimisé
# et la dépose dans public/media/.
#
#   ./scripts/image.sh ~/Downloads/portrait.png florent 1200
#
# Un PNG de photo pèse 20 à 30 fois un JPEG équivalent : on convertit toujours.
# Le PNG reste préférable pour les captures d'interface avec du texte net.

set -euo pipefail

source="${1:?usage: image.sh <fichier> <nom-de-sortie> [largeur]}"
nom="${2:?usage: image.sh <fichier> <nom-de-sortie> [largeur]}"
largeur="${3:-1200}"

destination="public/media/${nom}.jpg"

ffmpeg -y -loglevel error -i "$source" \
  -vf "scale='min(${largeur},iw)':-2:flags=lanczos" \
  -q:v 3 "$destination"

avant=$(du -h "$source" | cut -f1)
apres=$(du -h "$destination" | cut -f1)
echo "  ${source##*/} (${avant}) -> ${destination} (${apres})"
