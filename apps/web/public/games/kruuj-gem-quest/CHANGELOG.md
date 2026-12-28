# Changelog — Kruuj Gem Quest

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [2.0.1] - 2026-12-27
### Corrigido
- Tela de carregamento Kruuj exibida também dentro do portal.

## [2.0.0] - 2026-12-16
### Adicionado
- Falas em voz feminina (inglês) nas conquistas, poderes, vitória e derrota, com fanfarra e aplausos.
- Mundos em cinco metais: ouro, prata, cobre, bronze e rosê.
- Mascote Kruuj discreto na fase, no mapa e nas telas de fim.
### Alterado
- Visual maduro em estilo joalheria, pensado para o público 60+: pedras lapidadas com formatos distintos (o amarelo virou diamante), textos e botões maiores e com nome.
- Baús, estojos de veludo, vidro, vírus e relíquias redesenhados. "Owl Drone" passou a se chamar "Guide Star".
- Efeitos de luz mais contidos, sem emojis.
### Corrigido
- Tela desconfigurada ao voltar de outro aplicativo.
- Era possível arrastar peças para células cobertas, o que deixava células vazias.
- Moldura, avisos e banners sobrepondo textos e peças.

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
