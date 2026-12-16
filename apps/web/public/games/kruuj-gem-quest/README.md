# Kruuj Gem Quest

## Ficha Técnica Oficial (KRUUJ-PROC-001)
- **ID do Jogo:** KJ-kruuj-gem-quest
- **Versão:** 2.0.0
- **Categoria:** Arcade / Casual
- **Orientação Recomendada:** Ambos (Responsivo com suporte a Portrait e Landscape)
- **Plataformas Homologadas:** Web Desktop (Chromium, Firefox, Safari) e Web Mobile (Android Chrome, iOS Safari)

## Controles
- **Desktop:** Mouse (clicar ou arrastar as peças)
- **Mobile:** Toque touch-action nativo (sem arraste involuntário de tela)

## Integração Plataforma
- Compatível com **KRUUJ SDK v1.0** (retrocompatível com PokiSDK).
- Ciclo de vida: `gameLoadingFinished`, `gameplayStart`, `gameplayStop`.

## Regras
- Combine 3 ou mais pedras iguais. Combinações de 4, 5, em L/T ou 2x2 rendem bônus e peças especiais.
- Cumpra os objetivos da fase (pontos, pedras, vidro, baús, estojos, vírus, relíquias) antes de acabarem as jogadas.
- Estojos de veludo escondem a peça: combine ao lado para abrir. Não é possível arrastar peças para células cobertas.
- A cada 10 fases há um desafio contra o tempo. Os mundos (50 fases) alternam entre ouro, prata, cobre, bronze e rosê.
