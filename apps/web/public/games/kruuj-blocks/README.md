# Kruuj Blocks: Sobrevivência

Jogo 3D de blocos em mundo aberto: juntar material, construir, plantar, cuidar de bichos, explorar cavernas e enfrentar monstros à noite.

## Controles
- **Celular:** bolinha para andar, arraste para olhar, toque para colocar/usar, segure para quebrar, botões de atacar e pular.
- **Computador:** WASD, mouse, Espaço (pular/nadar), Shift (correr), clique esquerdo (quebrar/atacar), direito (colocar/usar), E (criar), I (inventário), M (missões), V (visão), Esc (pausar).

## Orientação
Retrato e paisagem. No celular, o botão Jogar pede tela cheia deitada quando o navegador permite.

## Regras
21+ missões guiam o jogador. Vida e energia caem com monstros e fome; comida recupera. Os monstros à noite podem ser desligados em Configurações. O mundo fica salvo no aparelho.

## SDK
`init`, `gameLoadingFinished`, `gameplayStart`, `gameplayStop`. Funciona sem o SDK.

## Requisitos
WebGL. Motor noa-engine + Babylon.js, tudo embutido no `index.html`, sem carregar nada de fora.
