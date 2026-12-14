# KRUUJ Kombat (v1.0.0)

Jogo de luta 1 contra 1 com 12 lutadores e 14 arenas.

## Modos
- Lutar contra a CPU (5 níveis de dificuldade)
- Desafio da Torre
- Treino
- Multijogador online: os jogadores trocam um código de convite e de resposta (WebRTC)

## Controles
- Teclado: A D movem, W pula, S agacha, J K socos, U I chutes. Segurar para trás defende. U + K usa o especial final com a barra cheia. Esc pausa, F tela cheia.
- Toque: direcional e botões na tela.
- Mouse: botão de som e painel de sala online.

## Orientação
Paisagem (no celular em retrato o jogo pede para girar o aparelho).

## Regras
Vence quem ganhar os rounds definidos nas configurações (tempo e número de rounds ajustáveis).

## Kruuj SDK
`/sdk/v1/kruuj-sdk.js`: `gameLoadingFinished`, `gameplayStart` e `gameplayStop` (pausa, menu, fim de luta e troca de aba). O jogo funciona sem o SDK.
