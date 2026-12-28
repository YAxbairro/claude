#!/bin/bash
# versão 8: filme acertado à voz original (sem cortes)
mkdir -p f12; seq 0 120 4568 | while read a; do e=$((a+120)); [ $e -gt 4569 ] && e=4569; echo "$a $e"; done | xargs -P4 -L1 bash -c 'node cap8.js 8 $0 $1 1 f12'; echo total $(ls f12/*.jpg | wc -l)
