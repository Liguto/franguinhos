# Changelog — Kruuj Baby Feeding

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [2.0.0] - 2026-12-21
### Adicionado
- Bichinhos (coelhinho, macaquinho, corujinha, gatinho e cachorrinho) e comidas desenhados em SVG, com boca que abre e mastiga, piscar, cócegas ao toque e corações.
- Cenário de quartinho pastel, bandeja de comidas e botão de som (`#mute`) com ícone vetorial.
- Voz que fala o que cada bichinho gosta de comer (`speak`, Web Speech API), em pt, en e es.
- Rodadas progressivas (2 e depois 3 bichinhos, com comida extra que não é de ninguém) e contador de estrelas.
- Tela de carregamento oficial Kruuj (`kruuj-loader.js`).
- Banner, ícone e preview novos.
### Alterado
- Emojis e canvas simples substituídos por arte vetorial coerente com Bubble Boom, Baby Paint e Céu de Ninar.
- `gameplayStart` só com o jogo ativo; `gameplayStop` ao fim de cada rodada e ao ocultar a aba.
### Corrigido
- Botão de silenciar ausente e evento de encerramento de partida não disparado (pendências S2 do validador).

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
