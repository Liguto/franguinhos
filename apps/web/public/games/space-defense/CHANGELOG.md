# Changelog — Space Defense

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [1.2.0] - 2026-12-22
### Adicionado
- Uma música para cada zona (Solar, Odisseia, Nebulosa), trocando a cada 5 ondas, com variação no chefe.
- Controles separados de volume de música e efeitos, lembrados no aparelho.
- Arrastar o dedo em qualquer lugar da tela para mover a nave (o joystick continua).
- Cerca de 1 segundo de proteção ao voltar da pausa.

### Alterado
- Efeitos sonoros refeitos e mais baixos que a música.
- Textos e números maiores no placar e nos menus.
- Novos banner, ícone e vídeo de prévia.

### Corrigido
- O jogo passa a avisar o KRUUJ SDK ao carregar, começar e parar.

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
