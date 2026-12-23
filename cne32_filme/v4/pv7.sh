#!/bin/bash
# pv.sh DIR t1 t2 ... -> DIR/*.jpg em 4 processos
D=$1; shift; L=($@); rm -rf $D; for o in 0 1 2 3; do s=""; for((i=o;i<${#L[@]};i+=4)); do s+=",${L[$i]}"; done; [ -n "$s" ] && node capx7.js ${s:1} $D & done; wait
