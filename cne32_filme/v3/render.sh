#!/bin/bash
# render completo em blocos, 4 processos
seq 0 172 4299 | xargs -P4 -I{} bash -c 'e=$(( {}+172 )); [ $e -gt 4300 ] && e=4300; node cap6.js 6 {} $e 1 f7'
ls f7 | wc -l
