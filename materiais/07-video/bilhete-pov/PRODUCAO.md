# Vídeo «O bilhete», ponto de vista do bilhete: kit de produção

Trabalhamos em 4 fases, sempre **um chat novo por tarefa**:

1. **Character sheets.** Geras 5 imagens de referência (personagens, objetos, lugares).
2. **Keyframes.** Geras 1 imagem por cena, anexando as character sheets.
3. **Storyboard.** Mandas-me os 10 keyframes. Eu monto o storyboard e corrijo o que estiver fora.
4. **Animação.** Animas cada keyframe com o comando da cena (imagem → vídeo, 8 s, com o que acontece em cada segundo).

**Ferramentas no computador.**
- Imagens: Gemini (gemini.google.com) com o modelo de imagem (Nano Banana) ou o Google AI Studio.
- Vídeo: Google Flow (labs.google/flow) em **Frames to Video** ou **Ingredients to Video**. É melhor do que o chat do Gemini porque aceita imagem inicial **e** imagem final, o que mantém a continuidade.
- Formato: **16:9** em tudo.

---

## A REGRA DO POV (o que falhou da primeira vez)

O modelo não percebe «a câmara é o bilhete». Desenha o bilhete como um objeto gigante na cena (foi o que aconteceu). Resolvemos com um truque dos jogos de condução, o **«capô do carro»**:

> Em TODAS as imagens e vídeos, a parte de baixo do ecrã mostra **a ponta de cima do bilhete, desfocada, vista por trás**: papel creme com a risca lima à direita. Ocupa cerca de 12 % da altura do ecrã. É sempre o mesmo pedaço, no mesmo sítio. Tudo o resto é o que o bilhete vê.

Mais 3 regras:
- **A altura da câmara diz onde está o bilhete:**
  - na ranhura da impressora, a olhar para cima;
  - na mão dele, à altura da cintura;
  - no colo, a olhar para a janela;
  - no bolso da camisa, à altura do peito, a olhar em frente.
- **O Ivo raramente aparece de corpo inteiro.** Vemos a mão dele, o queixo, a cara de baixo para cima e as costas da mão. Só se vê inteiro quando o bilhete está fora dele (por exemplo, nas mãos da funcionária).
- **Sem texto.** Painéis, cartazes e o bilhete não têm letras legíveis. O texto e o logo entram na montagem.

---

## FASE 1 · Character sheets (5 imagens, 1 chat cada)

### CS1 · Ivo, o viajante
```
Character design sheet, 3D animated film style (Pixar-like), clean neutral light-grey background, soft studio lighting, no text, no labels.
Character: IVO, a Cape Verdean man, 32 years old, warm medium-dark brown skin, short black tightly curled hair with a short fade on the sides, short neat black beard, kind dark brown eyes, wide warm smile, slim athletic build.
Show on one sheet:
- Full-body turnaround: front, three-quarter, side, back.
- Outfit A (Lisbon, winter): navy-blue cotton overshirt jacket, open, over a white linen shirt with ONE chest pocket on his left side, beige chinos, white sneakers.
- Outfit B (Praia, summer): the same white linen shirt, sleeves rolled up, no jacket, the chest pocket clearly visible.
- Row of 4 facial close-ups: excited, emotional with teary eyes, laughing, calm and looking down.
- Close-up of his right hand holding a navy-blue passport.
Consistent proportions across all views.
```

### CS2 · Funcionária do check-in (Lisboa)
```
Character design sheet, 3D animated film style (Pixar-like), clean neutral light-grey background, soft studio lighting, no text, no labels.
Character: a Portuguese airline check-in agent, late 20s, light olive skin, brown hair in a neat low bun, friendly big smile, navy-blue airline uniform blazer with a lime-yellow neck scarf.
Show: front, three-quarter and side views from the waist up; a close-up of her hands holding a boarding pass; 3 expressions: welcoming smile, concentrated while scanning, warm goodbye.
```

### CS3 · Elenco secundário
```
Character design sheet, 3D animated film style (Pixar-like), clean neutral light-grey background, soft studio lighting, no text, no labels. Three characters side by side, each in front and three-quarter view:
1) FLIGHT ATTENDANT: Cape Verdean man, 40s, bald, short grey beard, navy uniform with lime-yellow tie, welcoming smile.
2) TAXI DRIVER: Cape Verdean man, 60s, grey stubble, flat cap, short-sleeve patterned shirt, cheerful wrinkles around the eyes.
3) FRIEND: Cape Verdean woman, early 30s, long box braids, gold hoop earrings, navy t-shirt, big joyful smile, arms open for a hug.
```

### CS4 · Referência do POV (só o que o bilhete vê)
O bilhete, o passaporte, o bolso e o peito **não aparecem**. Esta imagem serve só para fixar o ângulo da câmara em cada fase.
```
POV reference sheet, 3D animated film style (Pixar-like), cinematic lighting, no text. Four panels in a 2x2 grid, each one a FIRST-PERSON view seen through the eyes of a paper boarding pass. The boarding pass itself, the passport, the shirt, the pocket and the chest are NEVER visible. At the very bottom edge of each panel only a thin, heavily blurred sliver of plain cream paper (max 5% of the height).
1) PRINTER: looking up out of a narrow printer slot, dark rollers blurred at top and bottom, a smiling check-in agent leaning over the counter, bright airport ceiling.
2) HAND, WAIST HEIGHT: walking forward through an airport hall, travelers with suitcases coming toward us, slight motion blur, the tip of a thumb blurred on the left edge.
3) LAP: looking at an airplane window from below, clouds and blue ocean outside.
4) CHEST HEIGHT, LOOKING OUT: from the back seat of a taxi, looking forward through the windshield at a sunny colorful street by the ocean, the driver smiling in the rear-view mirror.
```

### CS5 · Lugares e cor (style frames)
```
Environment style sheet, 3D animated film style (Pixar-like), warm cinematic lighting, no readable text, no logos. Four panels in a 2x2 grid:
1) LISBON AIRPORT check-in hall, winter morning, cool soft daylight, tall glass windows, planes outside, travelers with suitcases.
2) AIRPLANE CABIN by the window, golden sunlight, view of clouds and deep blue Atlantic ocean.
3) PRAIA, Cape Verde: sunny street of Plateau with colorful pastel houses, the ocean behind, dry mountains, warm afternoon light, a white taxi.
4) EVENT VENUE: modern auditorium full of young Cape Verdeans, stage with warm lights, decorations in navy blue (#012776) and lime yellow (#ECFA4D), banners without text.
Color palette overall: navy blue, lime yellow, cream, warm sunlight.
```

---

## FASE 2 · Keyframes (10 imagens)

Em cada chat **anexa as sheets indicadas**, cola o comando e pede **16:9**. O início do comando é sempre igual; não o cortes.

**Início comum (já está incluído em cada comando abaixo):** `First-person POV shot from the point of view of a paper boarding pass. 3D animated film style (Pixar-like), cinematic lighting, 16:9. At the very bottom edge of the frame, only a thin, heavily blurred sliver of plain cream paper (max 5% of the frame height, no printing), like the hood of a car in a driving game; everything else is what the ticket sees. The boarding pass is NEVER shown as a separate object in the scene. No readable text.`

### K1 · Nascer na impressora · anexar CS2, CS4 (painel 1)
```
First-person POV shot from the point of view of a paper boarding pass. 3D animated film style (Pixar-like), cinematic lighting, 16:9. At the very bottom edge of the frame, only a thin, heavily blurred sliver of plain cream paper (max 5% of the frame height, no printing), like the hood of a car in a driving game; everything else is what the ticket sees. The boarding pass is NEVER shown as a separate object in the scene. No readable text.
SCENE: we are coming out of the slot of a check-in printer. The top and bottom of the frame are framed by dark rubber printer rollers, very close, out of focus. Through the slot, LOW ANGLE looking up: the check-in agent from the attached sheet leans over the counter, smiling down at the camera, her hand reaching toward us. Behind her, the bright ceiling of Lisbon airport.
```

### K2 · O scanner · anexar CS2, CS4 (painel 1)
```
First-person POV shot from the point of view of a paper boarding pass. 3D animated film style (Pixar-like), cinematic lighting, 16:9. At the very bottom edge of the frame, only a thin, heavily blurred sliver of plain cream paper (max 5% of the frame height, no printing), like the hood of a car in a driving game; everything else is what the ticket sees. The boarding pass is NEVER shown as a separate object in the scene. No readable text.
SCENE: we are lying face-up under a barcode scanner at the check-in counter. Above us, the scanner window glows; a bright RED laser line crosses the whole frame horizontally. On the right edge, the agent's fingers hold us (big, close, soft focus). Background: soft airport lights.
```

### K3 · Dentro do passaporte, a entrega · anexar CS1 (roupa A), CS2, CS4
```
First-person POV shot from the point of view of a paper boarding pass. 3D animated film style (Pixar-like), cinematic lighting, 16:9. At the very bottom edge of the frame, only a thin, heavily blurred sliver of plain cream paper (max 5% of the frame height, no printing), like the hood of a car in a driving game; everything else is what the ticket sees. The boarding pass is NEVER shown as a separate object in the scene. No readable text.
SCENE: we are tucked inside an open navy-blue passport: the passport pages frame the left and right edges of the image, very close. Over the counter, IVO (attached sheet, outfit A: navy jacket over white linen shirt) reaches his hand toward us to take the passport, smiling, excited. The agent's hands hold the passport from below. Lisbon check-in hall behind him.
```

### K4 · O aeroporto · anexar CS1 (roupa A), CS4, CS5
```
First-person POV shot from the point of view of a paper boarding pass. 3D animated film style (Pixar-like), cinematic lighting, 16:9. At the very bottom edge of the frame, only a thin, heavily blurred sliver of plain cream paper (max 5% of the frame height, no printing), like the hood of a car in a driving game; everything else is what the ticket sees. The boarding pass is NEVER shown as a separate object in the scene. No readable text.
SCENE: camera at waist height, peeking out of the passport held in IVO's hand while he walks forward through Lisbon airport. On the left edge, his thumb holding the passport (close, soft focus). Ahead: travelers rolling suitcases, a family hugging goodbye, a big departures board with flip panels (no readable text), tall windows with planes in morning light.
```

### K5 · Porta de embarque · anexar CS1, CS3 (hospedeiro), CS4
```
First-person POV shot from the point of view of a paper boarding pass. 3D animated film style (Pixar-like), cinematic lighting, 16:9. At the very bottom edge of the frame, only a thin, heavily blurred sliver of plain cream paper (max 5% of the frame height, no printing), like the hood of a car in a driving game; everything else is what the ticket sees. The boarding pass is NEVER shown as a separate object in the scene. No readable text.
SCENE: camera at waist height, at the end of the jet bridge, looking into the open airplane door. The FLIGHT ATTENDANT from the attached sheet stands at the door smiling and gesturing welcome. Warm cabin light inside. A small GREEN light glow on the left from the gate scanner we just passed.
```

### K6 · O voo e as ilhas · anexar CS1, CS4, CS5
```
First-person POV shot from the point of view of a paper boarding pass. 3D animated film style (Pixar-like), cinematic lighting, 16:9. At the very bottom edge of the frame, only a thin, heavily blurred sliver of plain cream paper (max 5% of the frame height, no printing), like the hood of a car in a driving game; everything else is what the ticket sees. The boarding pass is NEVER shown as a separate object in the scene. No readable text.
SCENE: we rest on IVO's lap inside the passport, looking at the airplane window. Through the oval window: the deep blue Atlantic and the volcanic island of Santiago, Cape Verde, with mountains and turquoise coast, golden light. On the right edge, IVO's face in profile leaning toward the window, eyes shining, emotional.
```

### K7 · Aterragem na Praia · anexar CS1 (roupa B), CS4, CS5
```
First-person POV shot from the point of view of a paper boarding pass. 3D animated film style (Pixar-like), cinematic lighting, 16:9. At the very bottom edge of the frame, only a thin, heavily blurred sliver of plain cream paper (max 5% of the frame height, no printing), like the hood of a car in a driving game; everything else is what the ticket sees. The boarding pass is NEVER shown as a separate object in the scene. No readable text.
SCENE: camera at waist height at the top of the airplane stairs, the door just opened. Blinding warm sunlight, slight lens flare. Below: the sunny tarmac of Praia airport, palm trees, dry brown mountains, blue sky. IVO's arm on the left edge holding his navy jacket over his shoulder.
```

### K8 · O bolso da camisa (táxi) · anexar CS1 (roupa B), CS3 (taxista), CS4, CS5
```
First-person POV shot from the point of view of a paper boarding pass. 3D animated film style (Pixar-like), cinematic lighting, 16:9. At the very bottom edge of the frame, only a thin, heavily blurred sliver of plain cream paper (max 5% of the frame height, no printing), like the hood of a car in a driving game; everything else is what the ticket sees. The boarding pass is NEVER shown as a separate object in the scene. No readable text.
SCENE: camera at CHEST height looking OUTWARD (we only see what is in front of the chest, never the shirt or pocket), sitting in the back seat of a taxi, looking forward through the windshield: a sunny street in Plateau, Praia, colorful pastel houses, the ocean at the end of the street. The TAXI DRIVER from the attached sheet smiles at us in the rear-view mirror.
```

### K9 · O abraço no evento · anexar CS1 (roupa B), CS3 (amiga), CS4, CS5
```
First-person POV shot from the point of view of a paper boarding pass. 3D animated film style (Pixar-like), cinematic lighting, 16:9. At the very bottom edge of the frame, only a thin, heavily blurred sliver of plain cream paper (max 5% of the frame height, no printing), like the hood of a car in a driving game; everything else is what the ticket sees. The boarding pass is NEVER shown as a separate object in the scene. No readable text.
SCENE: camera at chest height looking OUTWARD (never the shirt or pocket), entering the event venue (attached style sheet): a crowded auditorium of young Cape Verdeans, navy and lime decorations, warm stage lights. In front of us, the FRIEND from the attached sheet runs toward us with open arms, laughing, about to hug.
```

### K10 · O talão · anexar CS2 ou CS3 (uma pessoa da organização), CS4, CS5
```
First-person POV shot from the point of view of a paper boarding pass. 3D animated film style (Pixar-like), cinematic lighting, 16:9. The boarding pass is NEVER shown as a separate object in the scene. No readable text.
SCENE: we have landed face-up on a navy-blue table at the event entrance, looking up. Above us: warm stage lights and the ceiling of the auditorium, gentle bokeh, a few lime-yellow and navy decorations. A large calm empty area in the center of the frame (space for the logo). Peaceful, warm, final.
```

---

## FASE 3 · Storyboard
Mandas-me os 10 keyframes. Eu monto o storyboard, verifico a continuidade (cara, roupa, bilhete, altura da câmara) e digo-te quais refazer antes de animar.

---

## FASE 4 · Animação (imagem → vídeo, 8 s cada)

Para cada cena usa o **keyframe como imagem inicial**. No Flow, em «Frames to Video», usa também o **keyframe seguinte como imagem final**: assim as cenas ligam-se sozinhas. O início do comando é sempre igual.

**Início comum:** `Animate this image. First-person POV of a paper boarding pass: the camera is attached to the ticket, the thin blurred cream sliver stays fixed at the very bottom of the frame the whole time; never show the ticket, the pocket or the chest. Keep all characters identical to the image. 3D animated (Pixar-like), smooth natural motion, no text appearing. 8 seconds.`

### A1 · Impressora
```
Animate this image. First-person POV of a paper boarding pass: the camera is attached to the ticket, the thin blurred cream sliver stays fixed at the very bottom of the frame the whole time; never show the ticket, the pocket or the chest. Keep all characters identical to the image. 3D animated (Pixar-like), smooth natural motion, no text appearing. 8 seconds.
0-2s: the printer rollers turn with a whirring sound, the camera moves slowly forward in small mechanical steps.
2-5s: the camera slides fully out of the slot, the rollers move out of frame, the bright airport opens up; the agent smiles wider.
5-8s: her fingers come close to the lens and pinch the ticket; the camera lifts up smoothly toward her face.
AUDIO: printer whirring and clicks, soft airport murmur, one gentle music note at 3s.
```

### A2 · Scanner
```
Animate this image. First-person POV of a paper boarding pass: the camera is attached to the ticket, the thin blurred cream sliver stays fixed at the very bottom of the frame the whole time; never show the ticket, the pocket or the chest. Keep all characters identical to the image. 3D animated (Pixar-like), smooth natural motion, no text appearing. 8 seconds.
0-3s: the red laser line sweeps slowly from the top to the bottom of the frame and back.
3-4s: BEEP, the laser turns off.
4-8s: the agent's hand moves the camera sideways and slides it between the pages of an open navy passport; the pages close in on the left and right edges of the frame.
AUDIO: scanner hum, a clear beep at 3s, paper sliding.
```

### A3 · Entrega
```
Animate this image. First-person POV of a paper boarding pass: the camera is attached to the ticket, the thin blurred cream sliver stays fixed at the very bottom of the frame the whole time; never show the ticket, the pocket or the chest. Keep all characters identical to the image. 3D animated (Pixar-like), smooth natural motion, no text appearing. 8 seconds.
0-3s: the agent pushes the passport across the counter toward Ivo and says warmly in Portuguese: "Boa viagem!"
3-6s: Ivo's hand takes the passport; the camera moves toward him and tilts up to his face; he looks down at us and smiles, emotional.
6-8s: he says softly "Obrigado" and turns; the camera swings as he starts to walk.
AUDIO: her voice, his voice, airport ambience, a warm music motif begins.
```

### A4 · Aeroporto
```
Animate this image. First-person POV of a paper boarding pass: the camera is attached to the ticket, the thin blurred cream sliver stays fixed at the very bottom of the frame the whole time; never show the ticket, the pocket or the chest. Keep all characters identical to the image. 3D animated (Pixar-like), smooth natural motion, no text appearing. 8 seconds.
0-8s: continuous forward walking shot at waist height, with a gentle rhythmic sway of each step. Travelers pass on both sides, a suitcase rolls past close to the lens, the family hugs goodbye, the flip panels of the departures board flutter, planes visible through the windows. Never goes into a pocket.
AUDIO: footsteps, rolling wheels, flip board clacking, distant unintelligible announcements, upbeat music.
```

### A5 · Embarque
```
Animate this image. First-person POV of a paper boarding pass: the camera is attached to the ticket, the thin blurred cream sliver stays fixed at the very bottom of the frame the whole time; never show the ticket, the pocket or the chest. Keep all characters identical to the image. 3D animated (Pixar-like), smooth natural motion, no text appearing. 8 seconds.
0-2s: a green scanner light flashes across the frame, beep.
2-5s: the camera walks forward to the airplane door; the flight attendant smiles and nods.
5-8s: we pass through the door into the warm cabin, rows of seats ahead.
AUDIO: gate beep, hollow jet bridge footsteps, cabin chime.
```

### A6 · Voo
```
Animate this image. First-person POV of a paper boarding pass: the camera is attached to the ticket, the thin blurred cream sliver stays fixed at the very bottom of the frame the whole time; never show the ticket, the pocket or the chest. Keep all characters identical to the image. 3D animated (Pixar-like), smooth natural motion, no text appearing. 8 seconds.
0-3s: through the window, clouds drift away and reveal the ocean.
3-6s: the island of Santiago slides into view, mountains and turquoise coast, the plane banks gently.
6-8s: Ivo leans closer to the window, a tear in his eye, a small smile.
AUDIO: engine hum, emotional music swelling.
```

### A7 · Aterragem
```
Animate this image. First-person POV of a paper boarding pass: the camera is attached to the ticket, the thin blurred cream sliver stays fixed at the very bottom of the frame the whole time; never show the ticket, the pocket or the chest. Keep all characters identical to the image. 3D animated (Pixar-like), smooth natural motion, no text appearing. 8 seconds.
0-2s: the light is blinding, then the eyes adjust and the landscape appears.
2-6s: the camera goes down the stairs step by step, swaying, toward the sunny tarmac; palm trees move in the warm wind.
6-8s: Ivo stops at the bottom and takes a deep breath; the camera rises slightly with his chest.
AUDIO: warm wind, distant Cape Verdean music, a happy sigh.
```

### A8 · Bolso e táxi
```
Animate this image. First-person POV of a paper boarding pass: the camera is attached to the ticket, the thin blurred cream sliver stays fixed at the very bottom of the frame the whole time; never show the ticket, the pocket or the chest. Keep all characters identical to the image. 3D animated (Pixar-like), smooth natural motion, no text appearing. 8 seconds.
0-8s: the taxi drives through the streets of Plateau; colorful houses pass by the windows, the ocean shines at the end of the street; people on the sidewalk wave. At 4s the driver laughs and looks at us in the mirror. Gentle bumps of the road move the camera slightly.
AUDIO: taxi engine, funaná music from the car radio, street sounds, the driver laughing.
```

### A9 · Abraço
```
Animate this image. First-person POV of a paper boarding pass: the camera is attached to the ticket, the thin blurred cream sliver stays fixed at the very bottom of the frame the whole time; never show the ticket, the pocket or the chest. Keep all characters identical to the image. 3D animated (Pixar-like), smooth natural motion, no text appearing. 8 seconds.
0-3s: the friend runs toward us through the crowd, laughing.
3-5s: she hugs Ivo; the camera is squeezed, the frame goes dark for a moment between them; muffled laughter.
5-8s: they step back; she says in Portuguese: "Bem-vindo a casa!" The crowd cheers behind her.
AUDIO: crowd, laughter, her voice, music getting louder.
```

### A10 · Talão
```
Animate this image. First-person POV of a paper boarding pass. Keep the scene identical to the image. 3D animated (Pixar-like), smooth natural motion, no text appearing. 8 seconds.
0-2s: a soft paper TEAR sound; the view jolts slightly.
2-5s: the camera floats down gently and settles on the table, looking up at the warm stage lights.
5-8s: complete stillness, the lights glow softly; the center of the frame stays calm and empty.
AUDIO: paper tearing, applause starting, final warm music chord.
```

---

## Se der errado

| Problema | Solução |
|---|---|
| O bilhete aparece como um objeto gigante na cena | Acrescentar: `Do not show the boarding pass in the scene. We only see what it sees, plus its blurred edge at the bottom.` |
| O Ivo muda de cara | Anexar outra vez a CS1 e escrever: `Ivo must look exactly like the attached character sheet.` |
| Aparece texto ou letras | Acrescentar: `Absolutely no letters, words or numbers anywhere.` |
| A câmara fica parada no vídeo | Repetir o movimento da câmara em cada intervalo de segundos (`camera moves forward…`). |
