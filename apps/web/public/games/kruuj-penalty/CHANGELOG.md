# Changelog — Kruuj Penalty

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [2.1.0] - 2026-12-23
### Adicionado
- 8 novas seleções (16 no total): Inglaterra, Holanda, Uruguai, México, Colômbia, Croácia, Bélgica e Estados Unidos.

### Alterado
- Os adversários de cada campeonato são sorteados e ficam fixos até a copa acabar.

## [2.0.0] - 2026-12-23
### Adicionado
- Novo nome: Kruuj Penalty Cup.
- Chute e defesa por arraste (dedo ou mouse), câmera lenta e replay.
- 6 campeonatos desbloqueáveis, cada um com taça 3D própria e cena de campeão.
- 8 seleções, placar estilo TV, pausa com volta ao menu e tela "Como jogar".
- Placas de publicidade com outros jogos Kruuj e selo Kruuj Studio.
- Torcida, cantos, apito, música de menu, sons de vitória e derrota; volumes separados de música e efeitos.
- Cena de derrota com o goleiro.

### Alterado
- Jogadores e goleiro 3D refeitos: voo contínuo, queda no chão e levantar em etapas.
- Gol com rede, maior na tela; bola menor; comemoração do cobrador.
- Menus sem rolagem em celular na horizontal.
- Banner, ícone e vídeo de prévia novos.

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
