#!/bin/sh
# Small still picture of every exercise, for lists: media/thumbs/<id>.webp. Needs `brew install webp`. Skips the ones already made.
cd "$(dirname "$0")/.." || exit 1
mkdir -p media/thumbs
one() {
  id=$(basename "$1" .webp); out="media/thumbs/$id.webp"
  [ -f "$out" ] && exit 0
  t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
  webpmux -get frame 1 "$1" -o "$t/f.webp" >/dev/null 2>&1 || cp "$1" "$t/f.webp"
  dwebp -quiet "$t/f.webp" -o "$t/f.png" && cwebp -quiet -q 72 -resize 144 0 "$t/f.png" -o "$out" || echo "failed: $1"
}
if [ -n "$1" ]; then one "$1"; else find media/exercises -name '*.webp' -print0 | xargs -0 -P 4 -n 1 "$0"; echo "$(ls media/thumbs | wc -l) pictures, $(du -sh media/thumbs | cut -f1)"; fi
