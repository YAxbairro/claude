# «O bilhete»: testes de estilo (só imagem)

**Como usar:** em cada teste, anexa `previz/estilos/layout-cena4.png` (o 3D cinzento) e cola **BASE + um ESTILO**. Usa sempre a mesma cena (cena 4, aeroporto), para comparar só o estilo. Depois escolhemos um e fazemos as outras cenas.

Recomendo começar pelo **A (argila premium)**: é o que melhor junta "boca aberta" com a identidade do Conecta (poucas formas, cores da marca).

---

## BASE (igual nos 4 testes)

```
Use the attached grey layout image as the exact composition: keep every position, size and angle.
16:9, 1920x1080.
First-person POV of a paper boarding pass standing VERTICALLY inside the chest pocket of a white linen shirt worn under an open navy jacket. The man is walking.
CAMERA: height 1.30 m above the floor, pitch +4 degrees up, roll 0, lens 24 mm full-frame equivalent (vertical field of view 52 degrees), aperture f/2.8, focus distance 6 m.
FOREGROUND (out of focus, blur about 1.5% of frame width):
- bottom 8% of the frame: top edge of the white shirt pocket, with a dashed stitch line 2% above the edge;
- left 0-11% and right 89-100% of the frame: the navy jacket lapels, curved, very blurred.
THE BOARDING PASS (slightly soft, but legible): a vertical card, x 40%-60% of frame width, top edge at 65% of frame height from the top, tilted -3 degrees, corner radius 1% of frame width, its lower part hidden inside the pocket.
- top band navy #012776 with "BOARDING PASS" in white capitals;
- below, on cream #FCF5E2: small grey label "FROM · TO", large "LIS → RAI", small grey label "FLIGHT · GATE · SEAT", then "4402 · 14 · 23A";
- a thin lime #ECFA4D vertical stripe along its right edge.
BACKGROUND: airport concourse 14 m wide, vanishing point at x 50%, y 47%.
- left: floor-to-ceiling glass, vertical mullions every 3 m; outside, a white airliner parked at x 0-20%, y 40-58%;
- right: shop fronts and round columns every 8 m, at x 62-75%;
- ceiling at 7 m, transverse beams every 4 m, linear lights;
- departures board centred at y 40%, no readable text on it;
- 7 travellers walking toward the camera between 6 m and 30 m away; the nearest at x 33%, 45% of frame height, pulling a suitcase.
LIGHT: sun from the left through the glass, azimuth 45 degrees, elevation 35 degrees, hard mullion shadows across the floor, 5600 K; ceiling fill 4000 K at 30% intensity.
NO other text anywhere, no logos, no watermark, hands with 5 fingers, no distortion.
```

---

## ESTILO A · Argila premium (recomendado)
```
STYLE: premium 3D clay render. Matte surfaces (roughness 0.9), every edge rounded with 2-4 cm bevels, soft global illumination, ambient occlusion.
PALETTE ONLY: navy #012776 (jacket, mullions, seats, board), cream #FCF5E2 (floor, walls, ticket), lime #ECFA4D (max 3 accents: ticket stripe, a stripe on the plane, one traveller's jacket), blue #1E56C8 and sky blue #6E98E8 (sky, glass, clothes), white.
PEOPLE: stylized rounded bodies, simple faces (dot eyes, small smile), no realistic skin detail.
```

## ESTILO B · Cinema de animação (tipo Pixar, como a tua referência)
```
STYLE: 3D animated feature film (Pixar-like). Expressive characters with big eyes and warm smiles, detailed materials (terrazzo floor, brushed steel columns, glass reflections), warm cinematic colour grade, volumetric sun beams through the windows at 15% density, bloom 10%.
Clothing mostly navy #012776 and cream #FCF5E2 with lime #ECFA4D accents.
```

## ESTILO C · Plano geométrico (o mais fiel aos posts do Conecta)
```
STYLE: flat 2.5D vector illustration. No textures, no outlines, no gradients except the sky. Geometric shapes only. Shadows as flat shapes in navy at 20% opacity.
Outside the windows, two dotted flight arcs cross the sky: lime #ECFA4D dots, 6 px, 20 px apart.
PALETTE EXACTLY: #012776, #1E56C8, #6E98E8, #FCF5E2, #ECFA4D and white.
PEOPLE: simple silhouettes with circle heads, no facial features.
```

## ESTILO D · Papel recortado (liga ao tema do bilhete)
```
STYLE: handcrafted paper-cut diorama. Every element is layered cardstock 1-2 mm thick, visible paper fibres, slightly irregular cut edges, small drop shadows between layers (offset 0.5% of frame, 35% opacity), shallow macro depth of field.
Palette: navy #012776, cream #FCF5E2, lime #ECFA4D, blues #1E56C8 and #6E98E8. The boarding pass is real printed paper.
```

## ESTILO E · Fotorrealista cinematográfico (o da imagem da impressora, cenas/ref-1A-impressora.jpg)
```
STYLE: photorealistic cinematic still, shot on a full-frame cinema camera, 24 mm lens, f/2.8, ISO 400, shutter 1/50. Natural light only, colour temperature 4300 K inside, 5600 K daylight from windows. Subtle film grain (2%), slight halation on highlights, no colour filters. Real materials: brushed steel, black rubber, matte paper fibres visible at 3 cm. Background bokeh with circular highlights. Muted palette with navy #012776 and lime #ECFA4D only as small accents (uniform scarf, signage), never dominant.
```

---

## LOOK FINAL (31/12): "estilo Netflix", alta qualidade
Acrescentar no fim de TODOS os comandos (imagens e vídeos):
```
LOOK: premium Netflix original series, shot on ARRI Alexa 35 with Cooke S7/i prime lenses, 4K, HDR. Cinematic colour grade: rich natural skin tones, soft highlight roll-off, deep but detailed shadows, subtle teal-and-warm contrast, fine 35 mm film grain. Motivated practical lighting, realistic textures, crisp focus on the subject, natural lens bokeh. No CGI look, no plastic skin, no oversharpening, no text artifacts.
```
