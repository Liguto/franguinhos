# KRUUJ 2048

Versão 1.2.1

Junte peças iguais até chegar ao 2048.

## Controles
- **Celular:** deslize o dedo.
- **Computador:** arraste com o mouse, ou use as setas / WASD. `U` ou Ctrl+Z desfaz, `Esc` volta ao menu.

## Orientação
Retrato e paisagem (`both`).

## Regras
Cada movimento desliza todas as peças; duas iguais se juntam e somam. A cada jogada surge uma peça 2 ou 4.
Há vitória ao formar 2048 (é possível continuar) e fim de jogo quando não há mais movimentos.
Dá para desfazer a última jogada. A partida e o recorde ficam salvos no aparelho.

## Saída acidental
O gesto "voltar" do Android (ou o voltar do navegador) abre a confirmação "Quer mesmo sair do jogo?".
O "Sair" usa o botão de voltar do portal quando ele existe.

## SDK
KRUUJ SDK: `gameLoadingFinished`, `gameplayStart`, `gameplayStop`. O jogo funciona sem o SDK.

## Áudio
O botão **Som** abre os controles de volume de efeitos e de música.
Sons de juntar peças, brinde para peças 128+, vitória e derrota fornecidos pela Kruuj (embutidos no index.html). Os demais sons e a música são sintetizados.
