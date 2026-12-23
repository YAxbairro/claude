#!/bin/bash
# render completo em blocos, 4 processos
seq 0 172 5049 | xargs -P4 -I{} bash -c 'e=$(( {}+172 )); [ $e -gt 5050 ] && e=5050; node cap7.js 7 {} $e 1 f8'
ls f8 | wc -l
