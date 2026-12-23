#!/bin/bash
# render completo em blocos, 4 processos
seq 0 282 5793 | xargs -P4 -I{} bash -c 'e=$(( {}+282 )); [ $e -gt 5794 ] && e=5794; node cap.js 5 {} $e 1 f6'
ls f6 | wc -l
