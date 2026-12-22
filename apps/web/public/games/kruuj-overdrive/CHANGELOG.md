# Changelog — Kruuj Overdrive

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [2.0.0] - 2026-12-22
### Adicionado
- Carreira ampliada de 6 para 24 corridas e de 6 para 9 carros, com 4 copas e troféus.
- Tutorial na primeira corrida.
- Idiomas português, inglês e espanhol.
- Cenários próprios para cada cidade e efeitos de nitro, faíscas e fumaça.
- Trilha nova (menu, quatro músicas de corrida e vitória) e sons de motor e derrapagem.
- Telas de resultado com pódio e telas de liberação de pista, carro e troféu.

### Alterado
- Carros 3D refeitos; faróis e lanternas novos.
- Ritmo dos rivais calibrado por corrida; nitro com pausa antes de recarregar.
- Biblioteca 3D embutida no jogo (sem depender de CDN) e loader novo.

### Corrigido
- Travamento no celular causado pela tela cheia automática.
- Botões sem resposta enquanto o jogo carregava.
- Carro passando por cima do guard-rail.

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
