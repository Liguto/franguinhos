# Kruuj Snake Neon

Versão 0.0.0. Visual neon, cobra que desliza lisa, partículas, cores novas a cada fase e a coruja Kruuj reagindo.

## Como jogar
Junte os orbes até abrir o portal e entre nele para avançar. Você tem 3 vidas.

- **Cerco:** feche o corpo em volta de um caçador para destruí-lo. Paredes e bordas ajudam.
- **Combo:** coma em sequência para multiplicar os pontos (até x10).
- **Turbo:** acelera enquanto houver energia.
- **Poderes:** Escudo, Fantasma, Lento, Dobro e Encolher.

## Controles
| Ação | Computador | Celular |
|---|---|---|
| Mover | Setas ou WASD | Deslizar o dedo ou direcional na tela (opção no menu) |
| Turbo | Segurar Espaço ou Shift | Segurar o botão Turbo |
| Pausar | P ou Esc | Botão II |
| Silenciar | M (efeitos) ou menu | Menu inicial ou pausa |

## Orientação recomendada
Retrato no celular. Paisagem e computador também são suportados.

## Técnico
- HTML5 em um único `index.html`, sem requisições externas além do SDK do portal.
- SDK: `/sdk/v1/kruuj-sdk.js`, com `init`, `gameLoadingFinished`, `gameplayStart` e `gameplayStop`.
  Fora do portal o jogo funciona normalmente.
- Idioma: português (Brasil).
- Recordes (top 5 por dificuldade) e preferências ficam no armazenamento local do navegador.
