# Corujinha Pega-Frutas

Jogo HTML5 da Kruuj Studio. Pegue frutas com a cesta da corujinha e desvie dos raios.

## Controles
- Toque ou mouse: arraste para mover a cesta.
- Teclado: setas ou A/D para mover; P ou Esc para pausar; Espaço ou Enter para jogar.
- Botões na tela: pausar e ligar/desligar o som.

## Orientação recomendada
Retrato no celular; paisagem no computador.

## Regras
Fruta +10, estrela +50, combo de 10 frutas +50. Raio tira uma vida; o coração dá uma vida extra.
O nível sobe a cada 200 pontos.

## Integração
Carrega o SDK em `/sdk/v1/kruuj-sdk.js` (servido pelo portal) e envia `gameLoadingFinished`,
`gameplayStart` e `gameplayStop`. Sem o SDK, o jogo funciona normalmente.
