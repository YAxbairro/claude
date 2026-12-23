#!/bin/bash
# DIR PASSO: um quadro de PASSO em PASSO no filme todo, 4 processos
rm -rf $1; for o in 0 1 2 3; do a=$((o*1265)); b=$((a+1265)); [ $b -gt 5050 ] && b=5050; node cap7.js 7 $((a - a % $2 + (a % $2 ? $2 : 0))) $b $2 $1 & done; wait
