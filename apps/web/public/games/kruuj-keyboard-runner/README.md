# Kruuj Keyboard Runner

Obby 3D em um mundo de teclado mecânico. Treine no lobby, suba de nível, libere pistas e dispute corridas.

## Controles
| Ação | Computador | Celular |
|---|---|---|
| Andar | WASD ou setas | Controle à esquerda |
| Pular (duas vezes = pulo duplo) | Espaço | Botão PULAR |
| Girar câmera | Arrastar o mouse | Arrastar a tela |
| Loja / Missões | P / M | Botões na tela |
| Checkpoint / Lobby | R / L | Botões na tela |
| Adicionar amigo (robô) | Y | Tocar no balão |
| Pausar | Esc | Trocar de aba |

## Orientação
Funciona em paisagem e retrato. Paisagem é a recomendada.

## Regras
- Andar, treinar nas esteiras e completar pistas rende pontos, moedas e níveis (até 100).
- Pistas: Corrida e Slime (livres), Telhados (nível 5), Carrinhos (18), Arco-Íris (35), Natal (55) e Chuva de Letras (80).
- Itens (chapéus, máscaras, tênis) liberam por nível e são comprados com moedas do jogo. Não há compras com dinheiro.
- Os outros corredores são **robôs** (marcados como BOT). Não há jogadores reais nem chat.
- Até 3 robôs amigos entram nas corridas com você.

## Técnica
- `index.html` + `three.min.js` (biblioteca 3D local).
- Tela de carregamento oficial: `/sdk/v1/kruuj-loader.js`, fornecida pelo portal.
- Progresso salvo no navegador (`localStorage`).
- SDK Kruuj: `init`, `gameLoadingFinished`, `gameplayStart`, `gameplayStop`. O jogo funciona sem o SDK.
