#!/usr/bin/env python3
"""Retoques determinísticos nos fundos dos flyers (sem IA): tira o cabo eléctrico do flyer 02
e os nomes de ruas desfocados do mapa do flyer 04. Correr a partir de campanha/flyers."""
import cv2, numpy as np

# --- 02: cabo que cortava o "12" e o logótipo
cabo = np.array([(527,-5),(511,48),(497,100),(470,190),(443,268),(418,340),(397,400),(373,463),(356,516),
                 (338,572),(319,628),(302,672),(292,694)], np.int32)
base = cv2.imread('fundos/b02.jpg'); cut = cv2.imread('fundos/r02.png', cv2.IMREAD_UNCHANGED)
def linha(esp):
    z = np.zeros(base.shape[:2], np.uint8); cv2.polylines(z, [cabo], False, 255, esp); return z
# no céu: faixa larga (apanha o halo); na árvore/prédio: só os pixéis escuros do próprio cabo
g = cv2.cvtColor(base, cv2.COLOR_BGR2GRAY).astype(int)
escuro = ((g < cv2.medianBlur(g.astype(np.uint8), 15).astype(int) - 18) & (linha(9) > 0)).astype(np.uint8) * 255
m = cv2.dilate(escuro, np.ones((3, 3), np.uint8)); m[:352] = linha(19)[:352]
b = cv2.inpaint(base, m, 6, cv2.INPAINT_TELEA)
cv2.imwrite('fundos/b02l.jpg', b, [cv2.IMWRITE_JPEG_QUALITY, 95])
alpha = cut[:, :, 3].copy()
rgb = cv2.inpaint(cut[:, :, :3], m, 5, cv2.INPAINT_TELEA)
ceu = m.copy(); ceu[352:] = 0          # no céu limpo o cabo sai do recorte
alpha[ceu > 0] = 0
cv2.imwrite('fundos/r02l.png', np.dstack([rgb, alpha]))

# --- 04: nomes de ruas do mosaico (ilegíveis e cortados); pinta e redesenha a rua
mapa = cv2.imread('fundos/mapa-terracota.jpg'); s = mapa.shape[1] / 1080
P = lambda pts: (np.array(pts) * s).astype(np.int32)
txt = np.zeros(mapa.shape[:2], np.uint8)
cv2.fillPoly(txt, [P([(697,462),(735,468),(678,778),(640,772)])], 255)
cv2.fillPoly(txt, [P([(808,968),(842,962),(912,1070),(1080,1100),(1080,1145),(890,1108),(868,1088)])], 255)
# cor de fundo com o mesmo grão: copia uma zona lisa do próprio mapa
h, w = mapa.shape[:2]
lisa = mapa[int(20*s):int(230*s), int(10*s):int(200*s)]
fundo = np.tile(lisa, (h // lisa.shape[0] + 1, w // lisa.shape[1] + 1, 1))[:h, :w]
mapa[txt > 0] = fundo[txt > 0]
rua = tuple(int(v) for v in np.median(mapa[int(624*s):int(628*s), int(240*s):int(400*s)].reshape(-1, 3), axis=0))
for pts, esp in [([(727,425),(706,540),(676,668),(650,790)], 11),      # avenida norte-sul
                 ([(600,645),(668,658),(752,676)], 9),                  # rua que cruza
                 ([(640,590),(688,600)], 5), ([(655,715),(708,727)], 5), ([(690,603),(760,616)], 5),
                 ([(792,928),(838,998),(900,1080),(950,1094),(1085,1122)], 10)]:
    cv2.polylines(mapa, [P(pts)], False, rua, int(esp*s), cv2.LINE_AA)
cv2.imwrite('fundos/mapa-limpo.jpg', mapa, [cv2.IMWRITE_JPEG_QUALITY, 92])
