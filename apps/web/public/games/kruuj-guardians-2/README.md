# Kruuj Guardians 2

## Ficha Técnica Oficial (KRUUJ-PROC-001)
- **ID do Jogo:** KJ-kruuj-guardians-2
- **Versão:** 1.0.0
- **Categoria:** Ação / Tower Defense
- **Orientação Recomendada:** Paisagem (Landscape); em retrato o jogo avisa para girar o aparelho
- **Plataformas Homologadas:** Web Desktop (Chromium, Firefox, Safari) e Web Mobile (Android Chrome, iOS Safari)

## Controles
- **Desktop:** Mouse: clique numa coruja da loja para ver a ficha e arraste até o mapa para posicionar; clique numa coruja do mapa para evoluir ou vender. Botões ONDA, 2x, Auto e Menu.
- **Mobile:** Toque na coruja para ver a ficha; arraste (ou segure e arraste) até um ponto livre do mapa. Deslize na lateral para rolar a loja.

## Integração Plataforma
- Compatível com **KRUUJ SDK v1.0** (retrocompatível com PokiSDK).
- Ciclo de vida: `gameLoadingFinished`, `gameplayStart`, `gameplayStop` (onda parada, menu aberto, troca de aba, vitória e derrota também param).

## Regras
- 10 trilhas × 5 fases (50 fases), 4 dificuldades; cada fase só libera ao concluir a anterior.
- Corujas guardiãs defendem o ovo contra ondas de lagartos; se o ovo perder todas as vidas, é derrota. A barra de vida fica sobre o ovo.
- Música e efeitos têm volumes separados, no menu e no botão de som da partida.
- Telemetria `measure` por onda e na derrota.
