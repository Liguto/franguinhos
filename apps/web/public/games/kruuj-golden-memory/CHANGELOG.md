# Changelog — Kruuj Golden Memory

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [2.0.0] - 2026-12-21
### Adicionado
- Coleções de barcos, automóveis, peixes e objetos do cotidiano, com 10 ilustrações originais cada, e a "Grande mistura".
- Cinco fases (3, 4, 6, 8 e 10 pares), recorde de tentativas e "Minha galeria".
- Música bossa nova original e botões separados para música e efeitos.
- Desafio opcional de cartas que trocam de lugar.
- Loader e identidade Kruuj.

### Alterado
- Visual refeito: ilustrações com volume no lugar dos emojis, dourado metálico e medalhão da coruja no verso.
- "Espiar" e "Embaralhar" com o mesmo comportamento tranquilo, sem limite de uso.
- SDK carregado com `async`; `gameplayStop` também no menu, no fim da fase e ao trocar de aba.

### Removido
- `kruuj-loader.js` externo: o loader agora vai dentro do `index.html`.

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
