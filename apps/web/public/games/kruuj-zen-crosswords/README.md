# Kruuj Crosswords

## Ficha Técnica Oficial (KRUUJ-PROC-001)
- **ID do Jogo:** KJ-kruuj-zen-crosswords
- **Versão:** 2.0.0
- **Orientação:** Ambos (retrato e paisagem)
- **Idioma:** Português

## Controles
- **Toque / mouse:** tocar numa casa ou pista e usar o teclado na tela.
- **Teclado:** letras, Backspace, Tab/Enter (próxima palavra), setas.

## Regras
- O tema é sorteado; "Mudar tema" abre outra cruzada.
- Ajudas por cruzada: 3 letras e 1 palavra.
- Resolver rápido e com pouca ajuda sobe o nível (até 20). Não há limite de tempo.

## Integração Plataforma
- KRUUJ SDK v1: `gameLoadingFinished`, `gameplayStart`, `gameplayStop`. O jogo funciona sem o SDK.
- Loader oficial `kruuj-loader.js`.
- Progresso salvo no navegador (localStorage).
