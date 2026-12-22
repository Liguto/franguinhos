# Changelog — Kruuj Dominio

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [2.0.0] - 2026-12-21
### Adicionado
- Fundo com grade e estrelas (`drawGrid`), textura e onda de luz no território (`TEX`, `wt`), coroa no líder (`crown`).
- Menu em 3 figuras (`menuHtml`), aviso de rival eliminado, estrelas e recorde na tela final, barra de meta no placar.
- Banner, ícone e preview novos.
### Alterado
- Meta: arena conquistada com 50% e partida encerrada com 75% (antes, só com 100%).
- Personagens maiores.
### Corrigido
- Ícones das skins e minimapa fora do lugar (CSS de `canvas`).
- Menu cortado em telas baixas; placar sobre o botão de voltar do portal.
- `gameplayStart` e `gameplayStop` não eram enviados (`gp`).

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
