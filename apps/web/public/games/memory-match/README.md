# Figurinhas da Memória

Versão 2.0.0 · Kruuj Studio · Infantil

## Como jogar
Escolha um mundo e uma fase e encontre os pares. São 8 mundos com 5 fases (3, 4, 6, 8 e 10 pares). Há um "Espiar" por partida e o botão "Embaralhar". Na fase 5, duas cartas trocam de lugar a cada 3 erros. Cada par novo vira figurinha no álbum.

## Controles
- Celular e tablet: toque nas cartas e botões.
- Computador: clique do mouse, ou Tab para navegar e Enter ou Espaço para acionar.
- Botões separados para música e efeitos sonoros.

## Orientação recomendada
Retrato. Paisagem e computador também são suportados.

## Idiomas
Português, inglês e espanhol, pelo parâmetro `?lang=pt|en|es`.

## Integração
- Usa `/sdk/v1/kruuj-sdk.js`, servido pelo portal (não vai no pacote).
- Chamadas do `KruujSDK`: `init`, `gameLoadingFinished`, `gameplayStart`, `gameplayStop`.
- `postMessage` com `gameSlug: 'memory-match'`: `game_loaded`, `game_start`, `game_completed`.
- O loader da Kruuj vai embutido no `index.html`.
- Progresso salvo apenas no navegador do jogador (`localStorage`).
