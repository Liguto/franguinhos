# Changelog — Kruuj Words

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato segue [Semantic Versioning](https://semver.org/).

## [2.0.0] - 2026-12-15
### Adicionado
- 9 mundos temáticos com fundos animados e modo infinito
- Palavras cruzadas com palavras do tema
- Rodada Dourada, combo, estrelas, pena dourada, baú de bônus
- Poderes Dica, Mira e Revoada; mapa dos mundos; botão de som; teclado
- Ciclo de vida completo do Kruuj SDK e pausa ao trocar de aba
- Loader substituto quando o loader central não carrega

### Corrigido
- Palavras exigidas que não podiam ser formadas com as letras da roda

### Alterado
- Progresso da versão anterior: as penas são mantidas e as fases recomeçam da 1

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
