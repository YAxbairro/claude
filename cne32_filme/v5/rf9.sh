#!/bin/bash
# versão 5: só os quadros das cenas corrigidas; os outros vêm da versão 4
rm -rf f9; cp -al f8 f9; rm -f f9/uso_*
L=(); for r in "0 218" "1372 1645" "2775 3430" "3797 3893" "4433 5050"; do set -- $r; for((a=$1;a<$2;a+=70)); do e=$((a+70)); [ $e -gt $2 ] && e=$2; for((i=a;i<e;i++)); do rm f9/$(printf %04d $i).jpg; done; L+=("$a $e"); done; done
printf '%s\n' "${L[@]}" | xargs -P4 -L1 bash -c 'node cap7.js 7 $0 $1 1 f9'; ls f9/*.jpg | wc -l
