#!/bin/bash
# versão 11: só o final (o cubo transforma-se no logótipo)
rm -rf f15; cp -al f14 f15; rm -f f15/uso_*; for i in $(seq 4144 4568); do rm f15/$i.jpg; done
printf '4144 4250\n4250 4356\n4356 4462\n4462 4569\n' | xargs -P4 -L1 bash -c 'node cap11.js 11 $0 $1 1 f15'; ls f15/*.jpg | wc -l
