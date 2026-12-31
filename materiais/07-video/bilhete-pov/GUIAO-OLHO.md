# «O bilhete» v2: guião do olho

**Regra principal:** a câmara É o olho do bilhete. O bilhete nunca aparece à frente da câmara. Só vemos um pedaço dele quando o olho olha para baixo (na impressora vê o próprio texto; no bolso vê a borda do bolso).
O olho NÃO é fixo: olha para baixo, para cima e para os lados, como um olho curioso, e volta sempre à posição "em frente".

## Convenções (iguais em todas as cenas)
- **Olho:** objetiva de 24 mm (equivalente full-frame), 16:9, f/2.8.
- **Ângulos:** pitch = cima/baixo (+ cima, − baixo); yaw = esquerda/direita (+ esquerda, − direita); roll = inclinação. 0° = horizontal, paralelo ao chão.
- **Movimentos do olho:** curva ease-in-out; velocidade máxima de 160°/s (como um olhar humano rápido, sem chicotadas).
- **No bolso:** o olho fica a 1,31 m do chão (homem de 1,80 m), 2 cm à frente do peito, do lado esquerdo. Posição de repouso: pitch 0°, yaw 0°, roll 0°.
- **A andar:** 1,25 m/s; o olho sobe e desce 1,8 cm a 1,9 Hz (um passo); roll de ±1,2°.

Cada cena dura 8 s (o máximo por geração). Para cada cena: 1 imagem inicial (comando IMAGEM) e a linha do tempo do olho (para o vídeo, mais tarde).

---

## CENA 1A · Acordar na impressora e o carimbo (0–8 s)

| Tempo | Olho | O que se vê |
|---|---|---|
| 0,0–1,0 s | pitch 0° | Escuro total. Uma fenda de luz abre do centro: 0 → 8 % da altura do quadro. |
| 1,0–2,0 s | pitch 0° → +70° | Olha para cima: o "teto" da impressora, com rolos de borracha preta de 3 cm de diâmetro a 4 cm do olho, a girar. |
| 2,0–2,8 s | pitch +70° → 0° | Olha em frente: pela ranhura, a funcionária a 60 cm, desfocada. O olho avança 6 vezes, 1 cm de cada vez, de 0,13 em 0,13 s (a impressão). |
| 2,8–3,6 s | pitch 0° → −45° → 0° | Olha para baixo: vê o próprio texto impresso a 3 cm, de pernas para o ar, a ocupar os 25 % de baixo do quadro ("LIS → RAI · 4402"). Volta à frente. |
| 3,6–4,4 s | pitch 0°, sobe 25 cm | Os dedos dela entram pelo topo do quadro (10 % superiores), pegam e levantam. |
| 4,4–5,0 s | yaw 0° → +90° | Vira para a esquerda: o rosto dela a 45 cm, a sorrir. |
| 5,0–5,4 s | pitch 0° → +30° | Um carimbo redondo de 6 cm desce de cima em direção ao olho: 20 % → 100 % do quadro. |
| 5,4 s | impacto | 2 fotogramas de tremor (±1,5°) e um clarão de 20 %. |
| 5,4–8,0 s | pitch +30° → 0° | O carimbo sobe e revela o rosto dela outra vez. Ela sorri. |

**IMAGEM (início)**
```
First-person POV from the eye of a paper boarding pass inside an airport check-in printer. 16:9, 24 mm lens, f/2.8. The boarding pass is never visible.
Camera pitch +70 degrees (looking up). The frame is filled by the printer's interior ceiling: two black rubber rollers, 3 cm diameter, 4 cm from the lens, crossing the frame horizontally at 20% and 45% of frame height; grey metal walls on the left 0-15% and right 85-100%. A thin slit of warm light (8% of frame height) at the bottom edge.
Light: only the slit, 4000 K. Everything else very dark (exposure -2 EV).
[ESTILO escolhido]
```

## CENA 1B · O passaporte e o bolso (8–16 s)

| Tempo | Olho | O que se vê |
|---|---|---|
| 0,0–1,5 s | pitch 0°, yaw 0° | Em frente: a funcionária abre um passaporte azul-marinho (12,5 × 8,8 cm) a 30 cm. |
| 1,5–3,0 s | desloca-se 30 cm em frente | Entra no passaporte: as páginas creme deslizam dos lados para 0–18 % e 82–100 % do quadro. O centro fica livre: o olho fica 2 cm acima das páginas. |
| 3,0–4,0 s | pitch 0° | O passaporte fecha até às páginas ficarem a 0–25 % e 75–100 %. O olho continua livre. |
| 4,0–4,6 s | yaw +90° → 0° | Ela entrega o passaporte. Vemos o homem (IVO) a 70 cm, a sorrir. |
| 4,6–6,5 s | percurso de 0,9 m | A mão dele leva o olho ao peito: arco de 40 cm para cima e 50 cm em frente; roll até 25°, depois volta a 0°. |
| 6,5–7,2 s | desce 12 cm | Entra no bolso esquerdo da camisa: o tecido branco sobe pela parte de baixo até 12 % do quadro. |
| 7,2–8,0 s | repouso | pitch 0°, yaw 0°, roll 0°, a 1,31 m do chão. Vista paralela ao chão: o balcão e o átrio em frente. |

**IMAGEM (início)**
```
First-person POV from the eye of a paper boarding pass, held by a check-in agent's fingers. 16:9, 24 mm, f/2.8. The boarding pass is never visible.
Camera pitch 0, yaw 0, 1.15 m above the floor. At 30 cm in front: an open navy-blue passport (12.5 x 8.8 cm) occupies x 25-75%, y 40-80% of the frame. Behind it, at 1.2 m, the agent from the character sheet, smiling, out of focus (blur 1% of frame width). Airport check-in hall, morning sun from the left at 35 degrees elevation, 5600 K.
[ESTILO escolhido]
```

## CENA 2 · A andar no aeroporto (16–24 s)

| Tempo | Olho | O que se vê |
|---|---|---|
| 0,0–2,0 s | pitch 0° | Em frente, a andar: corredor de 14 m de largura, vidros à esquerda, viajantes a vir na nossa direção. |
| 2,0–2,6 s | pitch 0° → −80° | Olha para baixo. |
| 2,6–3,8 s | pitch −80° | A borda do bolso (15 % de baixo do quadro), a camisa branca, o cinto, as pernas e os sapatos a alternar passos; o chão passa a 1,25 m/s. |
| 3,8–4,8 s | pitch −80° → +75° | Olha para cima, passando pela frente. |
| 4,8–5,8 s | pitch +75°, yaw −12° | O queixo e o rosto dele vistos de baixo, a 35 cm; as vigas do teto (de 4 em 4 m) passam por trás. Aos 5,2 s ele olha para nós e sorri. |
| 5,8–6,6 s | pitch +75° → 0° | Volta à frente. |
| 6,6–8,0 s | pitch 0° | Continua a andar. Uma mala passa a 50 cm à direita aos 7,2 s. |

**IMAGEM (início)**: usar o `previz/estilos/olhar-frente.png` como layout.
```
Use the attached grey layout image as the exact composition.
First-person POV from the eye of a boarding pass inside the left chest pocket of a walking man. 16:9, 24 mm, f/2.8, focus 6 m. Camera 1.31 m above the floor, pitch 0, yaw 0, roll 0 (parallel to the floor). The boarding pass and the pocket are NOT visible at this angle.
Airport concourse 14 m wide, vanishing point x 50%, y 50%. Left: floor-to-ceiling glass, mullions every 3 m, a white airliner outside at x 0-25%. Right: shop fronts and round columns every 8 m. Ceiling 7 m high, beams every 4 m. 7 travellers walking toward the camera from 6 to 30 m away; the nearest at x 37%, 40% of frame height. Sun from the left, azimuth 45 degrees, elevation 35 degrees, 5600 K, hard mullion shadows on the floor.
[ESTILO escolhido]
```

## CENA 3 · Dentro do avião (24–32 s)
O homem está sentado; o olho está a 1,05 m do chão do avião.

| Tempo | Olho | O que se vê |
|---|---|---|
| 0,0–1,5 s | pitch 0° | Em frente: o encosto do banco da frente a 70 cm, com uma revista no bolso do banco. |
| 1,5–2,3 s | yaw 0° → +75° | Olha para a esquerda. |
| 2,3–3,8 s | yaw +75° | Do outro lado do corredor, a 1,8 m: 3 passageiros sentados lado a lado (um lê, um sorri para o vizinho, um dorme). |
| 3,8–5,0 s | yaw +75° → −80° | Olha para a direita, para a janela. |
| 5,0–6,2 s | yaw −80° | A janela oval a 45 cm (38 × 26 cm); lá fora, as ilhas de Cabo Verde e o mar, a 3000 m de altitude. |
| 6,2–7,0 s | yaw −80° → 0°, pitch 0° → −10° | Volta à frente e baixa o olhar para a revista. |
| 7,0–8,0 s | aproxima-se 7 cm (zoom de 10 %) | A capa da revista: anúncio de [INSTITUIÇÃO]. |

**IMAGEM (início)**
```
First-person POV from the eye of a boarding pass in the left chest pocket of a seated airline passenger. 16:9, 24 mm, f/2.8. The boarding pass is never visible.
Camera 1.05 m above the cabin floor, pitch 0, yaw 0. In front at 70 cm: the back of the seat ahead fills x 15-85%, y 20-100%; a folded tray table at y 45-55%; a magazine in the seat pocket at y 70-95%, cover facing us (no readable text). Narrow cabin, overhead bins at the top 0-12% of the frame. Window light from the right, 6500 K.
[ESTILO escolhido]
```

## CENA 4 · O táxi na Praia (32–40 s)
Banco de trás, do lado direito; o olho está a 1,05 m do chão.

| Tempo | Olho | O que se vê |
|---|---|---|
| 0,0–1,5 s | pitch 0° | Em frente: o encosto do condutor a 60 cm, o para-brisas e a estrada. |
| 1,5–2,3 s | yaw 0° → +80° | Olha para a esquerda. |
| 2,3–3,6 s | yaw +80° | A cidade da Praia passa a 30 km/h: fachadas coloridas de dois pisos do Plateau. |
| 3,6–4,8 s | yaw +80° → −80° | Olha para a direita. |
| 4,8–6,0 s | yaw −80° | O mar, o Atlântico, a 60 m, com o sol a brilhar na água. |
| 6,0–6,8 s | yaw −80° → 0°, pitch 0° → +8° | Volta à frente e olha para o espelho retrovisor: os olhos do taxista a sorrir. |
| 6,8–8,0 s | pitch +8° → 0° | Em frente, o táxi continua. |

**IMAGEM (início)**
```
First-person POV from the eye of a boarding pass in the chest pocket of a rear-seat taxi passenger in Praia, Cabo Verde. 16:9, 24 mm, f/2.8. The boarding pass is never visible.
Camera 1.05 m above the car floor, pitch 0, yaw 0. Driver's headrest at 60 cm, at x 20-45%, y 35-75%. Windshield at x 15-85%, y 15-55%: a sunny coastal avenue ahead, palm trees on the right, sea on the right edge. Rear-view mirror at x 50%, y 12%. Midday sun, 5600 K.
[ESTILO escolhido]
```

## CENA 5 · Hotel → CENA 6 · Chegada ao evento
Seguem a mesma lógica: em frente → olhar para um lado → para o outro → para cima (rosto) → em frente. Escrevo-as depois de escolhermos o estilo.

---

## Referência aprovada para a cena 1A (31/12)
`cenas/ref-1A-impressora.jpg` = o momento dos **2,8 s** da cena 1A (olho em frente na ranhura, pitch −10°, o texto impresso visível na parte de baixo). Estilo: **E · fotorrealista**.

**VÍDEO a partir desta imagem (8 s)**
```
Animate this exact image. First-person POV from the eye of the boarding pass coming out of the printer; the camera is the ticket's eye. Keep every element identical. Photorealistic, 24 mm, f/2.8, 8 seconds, no new text.
0.0-0.8s: camera tilts down from pitch -10 to -45 degrees (ease in-out): the printed paper fills the bottom 45% of the frame, "BOARDING PASS" and the barcode sharp at 3 cm.
0.8-1.4s: camera tilts back up to pitch 0.
1.4-3.0s: the paper advances out of the slot in 6 steps of 1 cm, one step every 0.25 s, each step with a 2-frame jolt of 0.5 degrees; the rollers at the top turn 30 degrees per step; the slot opening grows from 45% to 70% of frame width.
3.0-3.6s: the camera leaves the printer: the metal frame slides out of the frame edges; the check-in counter and hall are in full view, the agent's torso at 60 cm.
3.6-4.4s: two fingers (thumb and index) enter from the top 10% of the frame and pinch; the camera rises 25 cm.
4.4-5.0s: camera turns left, yaw 0 to +90 degrees: the agent's face at 45 cm, smiling.
5.0-5.4s: a round rubber stamp, 6 cm diameter, comes down from above toward the lens, growing from 20% to 100% of the frame.
5.4s: impact: 2 frames of shake (1.5 degrees) and a 20% brightness flash.
5.4-8.0s: the stamp lifts away; the agent's face appears again at 45 cm, she smiles.
AUDIO: printer motor whirr with 6 clicks (1.4-3.0s), airport murmur at -24 dB, a soft "thunk" at 5.4s.
```

## Segunda referência da cena 1A (31/12)
`cenas/ref-1A-balcao.jpg` = o momento dos **3,6 s**: o bilhete já saiu e está no balcão; a funcionária pega nele. Esta funcionária passa a ser a referência dela para as cenas seguintes.
**Continuidade:** o ecrã diz "VR 601"; o bilhete e todas as cenas seguintes usam o mesmo voo **VR 601 · PRAIA (RAI)**, e não "4402".

**VÍDEO entre as duas imagens (1.ª imagem = ref-1A-impressora, última = ref-1A-balcao), 8 s**
```
First frame and last frame are given. First-person POV from the eye of the boarding pass; the camera is the ticket's eye and moves with it. Photorealistic, 24 mm, f/2.8, 8 seconds, keep every element of both frames identical, no new text.
0.0-1.0s: inside the printer, camera tilts down from pitch -10 to -40 degrees: the printed paper fills the bottom 45% of the frame; then back to -10 degrees at 1.6s.
1.6-4.6s: the paper advances out of the slot in 8 steps of 1.5 cm, one step every 0.375 s, each step with a 2-frame jolt of 0.5 degrees; the rollers turn 30 degrees per step.
4.6-6.0s: the camera passes the slot: the steel frame slides out past all four frame edges (scale 100% to 160% over 1.4 s); the check-in desk, the screen and the agent come into full view.
6.0-7.2s: the camera settles on the counter, pitch -10 degrees, height 1.05 m; the agent leans in, smiling.
7.2-8.0s: her right hand enters from the left at x 28-40%, thumb and index pinch the ticket's far edge.
AUDIO: printer motor whirr with 8 clicks (1.6-4.6s), airport murmur at -24 dB, her soft "Bom dia!" at 7.0s.
```

**IMAGEM seguinte (o carimbo, para fechar a cena 1A)**: anexar `ref-1A-balcao.jpg` como referência da funcionária e do cenário.
```
Same agent, same uniform, same check-in desk and screen as the attached image. First-person POV from the eye of the boarding pass, now held up in her left hand at 1.25 m height, camera turned 90 degrees to the left (yaw +90): her face at 45 cm, at x 40-70%, y 15-55% of the frame, smiling at the lens. Her right hand holds a round rubber stamp, 6 cm diameter, 12 cm above the lens, entering the frame from the top: it covers x 30-75%, y 0-35%, its inked face visible, slightly out of focus. Photorealistic, 24 mm, f/2.8, focus on her eyes. Daylight from the right windows, 5600 K; ceiling lights 4000 K. Same screen in the background, out of focus.
```

---

## Ordem de trabalho (31/12): cena a cena
1. **Cena 1** (impressora → carimbo → passaporte → bolso): `CENA-01.md`, 4 planos.
2. Aeroporto: baixo, lado, cima, outro lado, frente.
3. Avião: um lado, frente, janela, frente.
4. Táxi: mesma lógica.
5. Hotel: o passaporte vai para o balcão; o bilhete olha fixamente para o rececionista. Ele sente-se observado, olha para confirmar, continua a falar com o Ivo, volta a olhar e aproxima-se para ver de perto. **A vista passa para o rececionista**, que vê o bilhete e o anúncio do Conecta Diáspora 2027. (Fazemos depois.)
