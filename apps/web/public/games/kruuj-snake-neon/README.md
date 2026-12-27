# Kruuj Snake Neon

Versão 2.0.0. Arena de cobras neon contra rivais controlados pelo jogo.

## Como jogar
Coma os orbes para crescer. Se a sua cabeça bater no corpo de outra cobra (ou na borda da arena), a partida acaba. Faça os rivais baterem em você para derrotá-los e coma o que sobrar deles.

- **Crescimento:** Filhote, Jovem, Caçadora, Gigante, Colossal e Lenda Neon.
- **Turbo:** acelera gastando um pouco de tamanho.
- **Poderes:** Ímã, Escudo, Turbo livre, Visão e Dobro.
- **Missões, estrelas e níveis:** 3 missões por vez; cada nível libera uma skin nova.
- **Skins:** 30, nas raridades Comum, Rara, Épica e Lendária (4 liberadas desde o início).
- **Cenários:** 5, alternando a cada partida.

## Controles
| Ação | Computador | Celular |
|---|---|---|
| Mover | Mouse, setas ou WASD | Arrastar o dedo |
| Turbo | Clique, Espaço ou Shift | Botão TURBO |
| Pausar | P ou Esc | Botão II |
| Som | Menu inicial | Menu inicial |

## Orientação
Retrato e paisagem, no celular e no computador.

## Técnico
- HTML5 em um único `index.html`, sem requisições externas além do SDK e do carregador do portal.
- SDK: `/sdk/v1/kruuj-sdk.js`, com `gameLoadingFinished`, `gameplayStart` e `gameplayStop`. Fora do portal o jogo funciona normalmente.
- Idioma: português (Brasil).
- Estrelas, missões, skin escolhida, recorde e preferências ficam no armazenamento local do navegador.
