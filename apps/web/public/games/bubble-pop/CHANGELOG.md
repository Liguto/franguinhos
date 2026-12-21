# Changelog — Bubble Pop

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [3.0.0] - 2026-12-21
### Adicionado
- Menu com 4 brincadeiras, cada uma com seu cenário (`enter`, `CARDS`): Maquininha, Bebê, Varinha e Letrinhas.
- Arte nova em SVG no estilo cartoon pastel: bebê fofinho (`babySVG`), maquininha (`machineSVG`), varinha (`wandSVG`), banheiro (`bgBath`) e quarto de brincar (`bgPlay`).
- Maquininha de bolhas com botão ON e desligamento automático em 30 s (`toggleMachine`).
- Bebê que sopra a varinha ao toque (`babyBlow`).
- Varinha que segue o dedo e solta e empurra bolhas (`wand`).
- Letrinhas: cada bolha traz uma letra A-Z, que aparece grande e é falada (`speak`, `nextLetter`, `?lang=pt|en|es`).
- Bolhas com física (flutuam, quicam, se empurram e se juntam) e estouro com efeito de sabão (`rings`, `drops`).
- Botão 🔊/🔇 (`#mute`) e botão de menu 🏠 (`#home`), pausa ao esconder a aba e `gameplayStop`/`gameplayStart` do SDK.
- Banner, ícone e preview novos.

### Alterado
- Jogo refeito: de bolhas coloridas que sobem com contador de pontos para quatro brincadeiras livres, sem pontos nem fim.
- Arquivo principal de 552 KB para cerca de 50 KB (imagens base64 removidas; toda a arte é desenhada em código).
- Viewport com `user-scalable=no` e `viewport-fit=cover`; tela de carregamento oficial da Kruuj.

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
