# Kruuj Golden Memory (Memória Dourada)

Versão 2.0.0 · Kruuj Studio · Adultos e 60+

## Como jogar
Escolha uma coleção (barcos, automóveis, peixes, objetos ou mistura) e uma fase (3, 4, 6, 8 ou 10 pares). Não há relógio, e o "Espiar" é sem limite. O desafio de cartas que trocam de lugar é opcional.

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
- Não envia eventos `postMessage` próprios.
- O loader da Kruuj vai embutido no `index.html`.
- Progresso salvo apenas no navegador do jogador (`localStorage`).
