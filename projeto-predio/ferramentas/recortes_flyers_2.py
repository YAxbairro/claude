#!/usr/bin/env python3
"""Recorta o prédio dos flyers 12 e 16 (tudo o que não é parede), para o título passar por trás. Correr em campanha/flyers/fundos."""
import cv2, numpy as np
for nome, sementes, tol, caixa in [('n12', [(300,200),(900,500),(1500,300),(100,600)], 5, (380,660,1700,1150)), ('n16', [(300,300),(900,300),(1500,300),(200,700),(1500,800)], 3, (520,540,1290,1000))]:
    im = cv2.imread(nome+'.jpg'); b = cv2.bilateralFilter(im, 9, 40, 9); m = np.zeros((im.shape[0]+2, im.shape[1]+2), np.uint8)
    for s in sementes:
        cv2.floodFill(b, m, s, 0, (tol,)*3, (tol,)*3, 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
    fg = 255 - m[1:-1, 1:-1]; x0, y0, x1, y1 = caixa; k = np.zeros_like(fg); k[y0:y1, x0:x1] = fg[y0:y1, x0:x1]
    k = cv2.morphologyEx(k, cv2.MORPH_OPEN, np.ones((5,5)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(k); i = 1+np.argmax(st[1:, 4]); k = (lab == i).astype(np.uint8)*255
    cs, _ = cv2.findContours(k, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(k, cs, -1, 255, -1)
    k = cv2.GaussianBlur(cv2.erode(k, np.ones((3,3))), (3,3), 0)
    cv2.imwrite(nome+'r.png', np.dstack([im, k])); print(nome, k.any(1).argmax())
