# Changelog — Kruujdoku

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [2.0.1] - 2026-12-23
### Corrigido
- O botão flutuante da Kruuj não cobre mais o avatar, o som e a seta.

## [2.0.0] - 2026-12-23
### Adicionado
- Coruja animada na tela inicial, que acena e responde ao toque; corujinhas do tabuleiro que piscam e olham para os lados.
- Perfil com nome, 6 avatares e cor de moldura.
- Desafio diário em 8×8 com 2 corujas por cor, linha e coluna (400 tabuleiros de solução única), calendário e sequência.
- Vozes de conquista, novos efeitos, música em loop e controles de volume.
- Pontuação sobre a coruja encontrada e coração que enche e estoura em fogos.
- Confirmação antes de sair com o gesto "voltar".

### Alterado
- Visual novo em lilás com quadrados em relevo e cores pastel.

### Corrigido
- O tabuleiro em andamento é guardado, e não só a fase concluída.
- Arrastar o dedo não move mais a tela durante o jogo.
- Pede o modo claro ao navegador, para o modo escuro automático não alterar as cores.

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
