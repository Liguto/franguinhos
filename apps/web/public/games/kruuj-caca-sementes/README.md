# Kruuj Caça-Sementes

Pegue sacos de sementes nos jardins vigiados, fuja do guardião até a base, plante e ganhe moedas. Vertical: Geral/Casual.

## Início
A tela inicial explica como jogar. Na primeira vez, o jogador escolhe 4 sementes (Batata, Cenoura, Bananeira ou Tomate, pode repetir) e planta nos canteiros da própria fazenda.

Orientação: retrato e paisagem.

## Mochila e guarda-roupa
A mochila tem 4 espaços, um por espécie. Toque no espaço (ou teclas 1 a 4) para escolher o que plantar. Se o guardião alcançar o jogador, perde-se só o que ainda não chegou à vila. O guarda-roupa fica dentro da casa.

## Controles
| Ação | Computador | Celular |
|---|---|---|
| Andar | WASD ou setas | Controle à esquerda |
| Pular | Espaço | Botão PULAR |
| Pegar, plantar, abrir, comprar, vender | E (segurar para pegar e vender) | Botão AÇÃO |
| Adubar planta colhida | F | Botão ADUBAR |
| Girar câmera | Arrastar o mouse | Arrastar a tela |
| Índice / Fazenda / Pausa | I / L / P | Botões na tela |

## Mapa
Vila no centro (área segura) com 8 fazendas (a sua e 7 de robôs) e, em volta, 8 jardins vigiados.

## Regras
- Cada jardim tem um guardião mais rápido. Andar e usar a esteira aumenta a velocidade.
- Cada jardim tem dois guardiões no fundo (o principal e o Jr.), que se revezam: só um persegue cada ladrão, e um fica sempre reservado para o jogador. Bots pegos perdem a semente.
- Dá para pular as cercas (e ficar em cima delas) e os móveis da casa são sólidos.
- Pomar: 12 mudas de árvore na loja de sementes, liberadas por nível, com seção própria no Índice.
- 40 plantas em 5 raridades, com variantes Dourada (2x) e Arco-Íris (4x). Plantas colhidas rendem por segundo (25 min de vida; árvores 40 min), com adubo para renovar; com o jogo fechado rendem 25% por até 30 min. No máximo 3 fazendas (a sua e 2 vizinhas).
- Lojinhas: sementes (estoque renovado a cada 3 min; Lendária e Mítica só roubando), ferramentas (tênis, regador, adubo), chapéus e academia.
- 9 trilhas (rastro e um pouco de velocidade), troféus e até 3 tarefas na tela.
- Ciclo de dia e noite (8 min). Na sua casa, dá para dormir à noite e acordar de manhã; as plantas avançam o tempo pulado.
- Gráficos Auto/Alto/Leve (sombras e raios de luz).
- Recompensa diária de 7 dias e renascer com bônus permanente.
- Os vizinhos são **robôs** (marcados como BOT).

## Música

`musica/menu.mp3` toca na tela inicial, `dia-2.mp3` (calma) de dia, `noite.mp3` (lo-fi) à noite e `dia-1.mp3` (animada) enquanto o jogador foge com sementes.

## Tarefas

As 3 primeiras ensinam a fugir, plantar e colher. Depois chegam aos poucos (uma a cada ~100 s de jogo, no máximo 3). A tarefa parada chacoalha para lembrar. Têm prazo de 10 a 15 min de jogo (pausado ou fechado não conta); estourar o prazo custa moedas, e trocar custa metade. Tarefas de novo mundo, de nível e de dormir não têm prazo. A seta aponta o caminho.

De tempos em tempos chega uma tarefa grande (pomar de uma só árvore enchendo uma fazenda), sem prazo e com prêmio maior.

Na loja dá para comprar 1, 4 ou tantas sementes quantos canteiros vazios houver.

## Economia

Plantas levam de 1 a 15 minutos para crescer. Para gastar moedas: fazendas vizinhas (32 e 48 canteiros), 6 mascotes, 5 enfeites, árvores, ferramentas, chapéus, trilhas e esteiras.

## Técnica
- `index.html` + `three.min.js`. Progresso em `localStorage`.
- Tela de carregamento oficial (`/sdk/v1/kruuj-loader.js`).
- SDK Kruuj: `init`, `gameLoadingFinished`, `gameplayStart`, `gameplayStop`. Funciona sem o SDK.
