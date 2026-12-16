# Kruuj Colmeia

Junte 4 ou mais orbes da mesma cor numa colmeia. Orbe de mel e poder da Coruja.

- **Slug:** `kruuj-colmeia`
- **Versão:** 1.0.0
- **Orientação recomendada:** retrato no celular; paisagem também é suportada.
- **Idiomas:** inglês, português e espanhol (`?lang=en|pt|es` ou idioma do navegador; a escolha do jogador tem prioridade).

## Controles
**Computador:** ← → mover · ↓ descer · ↑ ou X girar · Espaço soltar · C poder da Coruja · P ou Esc pausar.

**Celular:** botões na tela. No tabuleiro, toque para girar e arraste para mover ou descer.

## Integração
- Carrega `/sdk/v1/kruuj-sdk.js`, fornecido pelo portal (não vai no pacote).
- `gameLoadingFinished` ao abrir o menu; `gameplayStart` ao jogar ou continuar; `gameplayStop` em pausa, menu do jogo e fim de partida.
- Não há chamadas de anúncio (`commercialBreak` / `rewardedBreak`).
