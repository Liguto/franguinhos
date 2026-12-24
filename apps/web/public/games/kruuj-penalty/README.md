# Kruuj Penalty Cup

## Ficha Técnica Oficial (KRUUJ-PROC-001)
- **ID do Jogo:** KJ-kruuj-penalty
- **Versão:** 2.1.0
- **Categoria:** Ação (Esporte / Futebol)
- **Classificação:** Livre
- **Orientação:** retrato e paisagem
- **Idiomas:** português, inglês e espanhol
- **Plataformas:** Web Desktop (Chromium, Firefox, Safari) e Web Mobile (Android Chrome, iOS Safari)

## Controles
| Ação | Toque / Mouse | Teclado |
|---|---|---|
| Chutar | arrastar da bola em direção ao gol | setas para mirar, segurar Espaço para a força |
| Defender | arrastar para o lado do pulo | setas e Espaço |
| Pausar | botão de pausa | P ou Esc |
| Som | botão de alto-falante (Música e Efeitos) | M silencia |

## Regras
- **Campeonatos:** 6 torneios liberados em sequência (Copa Kruuj, Neon, Relâmpago, da Chuva, Mundial Kruuj e Copa das Lendas), cada um com sua taça.
- O jogador alterna entre cobrar e defender; empate leva à morte súbita.
- **Partida rápida** e escolha entre 16 seleções (somente cores de uniforme, sem escudos nem jogadores reais).
- Progresso e volumes ficam salvos no navegador.

## Integração Plataforma
- **KRUUJ SDK v1.0:** `gameLoadingFinished`, `gameplayStart`, `gameplayStop`.
- Carregador oficial `/sdk/v1/kruuj-loader.js`. three.js r128 local (`three.min.js`).
