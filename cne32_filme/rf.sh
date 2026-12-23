#!/bin/bash
# render completo em blocos, 4 processos
seq 0 282 5637 | xargs -P4 -I{} bash -c 'e=$(( {}+282 )); [ $e -gt 5638 ] && e=5638; node cap.js 5 {} $e 1 f5'
ls f5 | wc -l
