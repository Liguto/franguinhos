# Dragon Run

Corrida de dragões 3D. Choque ovos, colecione 20 dragões, atravesse as argolas, ataque quem está na frente e desvie de pedras, raios e golpes por trás.

## Controles
- **Toque:** arraste para voar; botões EMPURRAR, ataque e poder.
- **Mouse:** arraste para voar; clique nos botões.
- **Teclado:** setas ou WASD voam; Espaço/F ataca; Q/Shift empurra; E/Enter usa o poder; Esc pausa.

## Orientação
Retrato e paisagem.

## Regras
- Argolas em sequência: dourada +20, rosa +30. Vale com cerca de 60% do dragão dentro. Cada acerto dá 1 munição.
- Vence quem tiver mais pontos, contando o bônus de chegada (150, 100, 60, 30).
- 4 vales com 3 fases cada (a 3ª é um chefão). Três estrelas por fase.
- Moedas compram ovos (20 dragões em cinco raridades) e melhorias. O dragão começa filhote e cresce correndo.
- Ovo da sorte: 900 moedas do jogo. Comum 55%, Raro 28%, Épico 12%, Lendário 4%, Mítico 1%; Épico ou melhor garantido em até 10 ovos. Repetido vira crescimento. Não há compra com dinheiro real.
- O Desafio é liberado depois de vencer as 12 fases.
- Níveis Fácil, Normal e Difícil.

## Kruuj SDK
Usa `init`, `gameLoadingFinished`, `gameplayStart`, `gameplayStop`, `commercialBreak` e `rewardedBreak`. Funciona sem o SDK. Tela de carregamento oficial (`kruuj-loader.js`).

## Publicidade
Intervalo entre corridas e anúncio opcional para dobrar as moedas.
