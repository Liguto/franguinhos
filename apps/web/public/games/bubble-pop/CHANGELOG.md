# Changelog — Bubble Pop

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [2.0.0] - 2026-12-21
### Adicionado
- Varinha de bolhas: arrastar no espaço vazio solta bolhas (`pointermove`, rastro por distância).
- Bolhas com física: flutuam, quicam nas paredes e umas nas outras, o dedo as empurra e bolhas apertadas se juntam (`step`, colisão e fusão).
- Estouro com efeito de sabão: anel e gotinhas (`rings`, `drops`) e som sintetizado (`sPop`).
- Personagem: tocar na coruja faz ela soprar bolhas (`owlBlow`).
- Maquininha de bolhas com botão ON/▶, ventilador animado e desligamento automático em 30 s (`toggleMachine`).
- Botão 🔊/🔇 (`#mute`), pausa ao esconder a aba e `gameplayStop`/`gameplayStart` do SDK.
- Banner, ícone e preview novos.

### Alterado
- Jogo refeito: de bolhas coloridas que sobem com contador de pontos para um brinquedo livre, sem pontos nem fim.
- Arquivo principal reduzido de 552 KB para cerca de 20 KB (imagens base64 removidas; só a coruja `coruja.png`).
- Viewport com `user-scalable=no` e `viewport-fit=cover`.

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
