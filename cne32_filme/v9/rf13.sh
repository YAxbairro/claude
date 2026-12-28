#!/bin/bash
# versão 9: zona da língua gestual livre
mkdir -p f13; seq 0 120 4568 | while read a; do e=$((a+120)); [ $e -gt 4569 ] && e=4569; echo "$a $e"; done | xargs -P4 -L1 bash -c 'node cap9.js 9 $0 $1 1 f13'; echo total $(ls f13/*.jpg | wc -l)
