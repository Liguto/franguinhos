# Changelog — Kruuj Baby Feeding

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [3.0.0] - 2026-12-21
### Adicionado
- Menu com três brincadeiras (`#menu`, `enter`) e botão de início (`#home`).
- **Cadê a Mamãe?**: 9 mamães ilustradas com laço e o pintinho (`mom_*.webp`, `chick*.webp`), com quadros de animação.
- **Sombras**: silhueta gerada a partir de cada desenho (`shadowOf`).
### Alterado
- O jogo passa a se chamar **Amiguinhos Kruuj** e reúne "Quem Come O Quê?", "Cores & Mamães" e "Encaixe e Silhuetas" (os dois últimos arquivados no catálogo).
- Banner, ícone e preview novos.

## [2.0.0] - 2026-12-21
### Adicionado
- 10 bichinhos de corpo inteiro (coelhinho, macaquinho, corujinha, gatinho, cachorrinho, ratinho, panda, ursinho, porquinho e galinha) e 10 comidas ilustradas, em `assets/*.webp`.
- Animações (`render`): respirar, surgir, pulinho, inclinar para a comida, mastigar com farelos, comemorar e balançar a cabeça no erro.
- Quadros de animação dos 10 bichinhos (boca aberta, mastigando, feliz) em `frame()`.
- Música de fundo suave em caixinha de música (`startMusic`), mais baixa enquanto a voz fala.
- Voz que fala o que cada bichinho gosta de comer (`speak`), em pt, en e es.
- Botão de som (`#mute`), rodadas de 2 e 3 bichinhos com revezamento (`bag`) e contador de estrelas.
- Tela de carregamento oficial Kruuj (`kruuj-loader.js`). Banner, ícone e preview novos.
### Alterado
- Emojis substituídos por sprites ilustradas e cenário de quartinho pastel.
- `gameplayStart` só com o jogo ativo; `gameplayStop` ao fim de cada rodada e ao ocultar a aba.
### Corrigido
- Botão de silenciar ausente e encerramento de partida não informado (pendências S2 do validador).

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
