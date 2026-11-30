# Ilustração 2D a andar (30/11/2026)

Recria a **técnica** de um vídeo do Pinterest (Anton Doroga: personagem a andar no mesmo sítio, mundo em parallax). A pessoa e o lugar mudaram:
- **pessoa:** mulher cabo-verdiana, de lenço vermelho e vestido amarelo;
- **lugar:** cais à beira-mar, com o Fogo a fumegar ao fundo.

Tudo é desenhado em canvas 2D, dentro do modelo do motion-3d (a função `sobre`):
- ciclo de andar com cinemática de 2 segmentos (anca, joelho, tornozelo);
- o corpo sobe e desce automaticamente para o pé tocar no chão;
- a bainha do vestido balança;
- 4 camadas de parallax (vulcão, nuvens, cais, ondas);
- grão de papel por cima.

O render é rápido: 10 s em 1080×1920 demoram cerca de 2 min, mesmo na cloud.
