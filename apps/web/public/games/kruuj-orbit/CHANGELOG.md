# Changelog — Kruuj Orbit

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [2.0.0] - 2026-12-26
### Adicionado
- Buraco negro que sobe atrás da coruja e acelera conforme você avança.
- Salto perfeito: mirando na estrela dourada, a coruja ganha turbo e avança três planetas.
- Cinco zonas (Nebulosa Roxa, Aurora, Brasa, Cinturão de Gelo e Vale de Cristal), planetas com textura e giro, coruja e rastro novos.
- Música gerada no aparelho, que ganha camadas com o combo.
- Aviso na primeira partida ensinando quando tocar.

### Alterado
- A linha de mira encurta nos primeiros planetas.
- A câmera usa zoom para o próximo planeta caber na tela, deitado ou em pé.
- Primeiros saltos mais fáceis. Tela limpa: som e mira ficam no menu de pausa.

### Corrigido
- O jogo corria no dobro da velocidade em telas de 120 Hz.
- O portal passa a ser avisado do início e do fim da partida (`gameplayStart`/`gameplayStop`).
- Pausa automática ao trocar de aba.

## [1.0.0] - 2026-10-20
### Adicionado
- Versão inicial homologada para publicação oficial na plataforma KRUUJ.
- Integração completa com o KRUUJ SDK v1.0 (Poki Standard):
  - Sinalização de prontidão via `gameLoadingFinished`.
  - Registro de início de sessão ativa via `gameplayStart`.
  - Encerramento e transição de rodada via `gameplayStop`.
- Viewport móvel padronizado com `viewport-fit=cover` e `user-scalable=no`.
- Trava universal de rolagem e gestos indesejados no navegador mobile via `touch-action: none`.
- Controle de acessibilidade para alternar áudio e efeitos sonoros (`🔊/🔇`).
- Proteção da zona superior esquerda (recuo de 68px do botão de saída do portal).
- Documentação completa de pacote com README.md, LICENSES.md e CHANGELOG.md.
