#!/bin/bash
# versão 7: voz nova; só a onda da voz e o texto final mudam na imagem
rm -rf f11; cp -al f10 f11; rm -f f11/uso_*
L=(); for r in "1805 1905" "4715 5050"; do set -- $r; for((a=$1;a<$2;a+=55)); do e=$((a+55)); [ $e -gt $2 ] && e=$2; for((i=a;i<e;i++)); do rm f11/$(printf %04d $i).jpg; done; L+=("$a $e"); done; done
printf '%s\n' "${L[@]}" | xargs -P3 -L1 bash -c 'node cap7.js 7 $0 $1 1 f11'; ls f11/*.jpg | wc -l
