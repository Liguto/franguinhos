# Kruuj Aura

Campeonato 3D de dança de rua e "farm de aura". Escolha e nomeie seu boneco, assista às apresentações dos rivais e, na sua vez, toque no ritmo por 10 segundos para ganhar aura. São 20 campeonatos que liberam novos movimentos.

## Modos
- **Solo:** você contra 3 bots que simulam um jogador humano e ficam mais fortes a cada fase.
- **Coop 2P (local):** dupla de dois jogadores, cada um com a sua vez, contra uma dupla de 2 bots. A aura da dupla é somada.
- **Online:** em breve (ganchos prontos em `window.KruujAura`).

## Controles
- **Teclado:** Espaço ou setas = batida. 6 e 7 = SIX SEVEN. Z = movimentos de chão. X = movimentos acrobáticos. No coop, vírgula e ponto para o jogador 1.
- **Toque / mouse:** toque na tela no ritmo; botões CHÃO, ACRO e 6-7 na parte de baixo.
- Esc ou botão SAIR volta ao título.

## Regras
Bata no tempo da música para formar combo. Fora do tempo dá "vacilo" e a aura cai; ficar parado também faz perder aura. Troque de movimento, complete desafios e encadeie estilos para ganhar bônus.

## Orientação
Paisagem (landscape), tela cheia recomendada. Em retrato o jogo pede para girar o aparelho.

## Kruuj SDK
Usa `/sdk/v1/kruuj-sdk.js`: `gameLoadingFinished` após o carregamento; `gameplayStart` ao entrar na fase de jogo; `gameplayStop` ao terminar, sair, abrir o menu de saída ou trocar de aba.
