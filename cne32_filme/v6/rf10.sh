#!/bin/bash
# versão 6: só os quadros das cenas corrigidas; os outros vêm da versão 5
rm -rf f10; cp -al f9 f10; rm -f f10/uso_*
L=(); for r in "3012 3490" "3727 3893" "3950 4048" "4323 4615"; do set -- $r; for((a=$1;a<$2;a+=70)); do e=$((a+70)); [ $e -gt $2 ] && e=$2; for((i=a;i<e;i++)); do rm f10/$(printf %04d $i).jpg; done; L+=("$a $e"); done; done
printf '%s\n' "${L[@]}" | xargs -P4 -L1 bash -c 'node cap7.js 7 $0 $1 1 f10'; ls f10/*.jpg | wc -l
