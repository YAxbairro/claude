#!/bin/bash
# versão 10: só as cenas da foto da equipa e do cubo
rm -rf f14; cp -al f13 f14; rm -f f14/uso_*
L=(); for r in "3785 3900" "4025 4170"; do set -- $r; for((a=$1;a<$2;a+=40)); do e=$((a+40)); [ $e -gt $2 ] && e=$2; for((i=a;i<e;i++)); do rm f14/$(printf %04d $i).jpg; done; L+=("$a $e"); done; done
printf '%s\n' "${L[@]}" | xargs -P4 -L1 bash -c 'node cap10.js 10 $0 $1 1 f14'; ls f14/*.jpg | wc -l
