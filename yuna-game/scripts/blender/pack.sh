#!/bin/bash
# Turns the Blender exports into game packs. usage: pack.sh <scratch dir with kit/ ex/ fr/ gt/>
S=$1; O=$(cd "$(dirname "$0")/../.." && pwd)/public/assets/3d; mkdir -p $O $S/pk; cd $S/gt
one() { npx gltf-transform webp --quality 86 "$1" $S/pk/$2.t.glb >/dev/null 2>&1; npx gltf-transform quantize --quantize-position 14 --quantize-normal 8 --quantize-color 8 $S/pk/$2.t.glb $3/$2.glb >/dev/null 2>&1 || echo "FAIL $2"; rm -f $S/pk/$2.t.glb; }
export -f one; export S O
{ for f in $S/kit/??.glb; do echo "$f k$(basename $f .glb)"; done; for f in $S/ex/x?.glb $S/ex/g.glb; do echo "$f $(basename $f .glb)"; done; for f in $S/fr/*.glb; do echo "$f f-$(basename $f .glb)"; done; } | xargs -P6 -L1 bash -c 'one "$0" "$1" $O'
