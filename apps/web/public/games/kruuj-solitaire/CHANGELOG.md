# Changelog — Kruuj Solitaire

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [2.0.0] - 2026-12-21
### Adicionado
- Cor e símbolo para cada categoria e comemoração ao completá-la.
- Controles de volume separados para música e efeitos no menu principal.
- Progresso (fase e estrelas) no menu.
### Alterado
- A mesa se ajusta à tela sem rolagem (celular em pé e deitado, computador).
- Topo compacto, cartas com palavras maiores e sem texto invertido, menu reorganizado.
- Áudio substituído pelo módulo KruujAudio (efeitos e música lo-fi gerados com Web Audio).
### Corrigido
- 4ª categoria e botões cortados em telas pequenas.
- `gameplayStart` e `gameplayStop` agora são chamados de fato (a 1.0.0 os citava, mas o código não os chamava).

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
