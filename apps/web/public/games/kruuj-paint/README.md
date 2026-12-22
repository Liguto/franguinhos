# KRUUJ Baby Paint

## Ficha técnica (KRUUJ-PROC-001)
- **ID do jogo:** KJ-kruuj-paint
- **Versão:** 1.1.0
- **Categoria:** Bebês (criatividade, arte)
- **Orientação:** ambas (retrato e paisagem, layout responsivo)
- **Plataformas:** web desktop (Chromium, Firefox, Safari) e web mobile (Android Chrome, iOS Safari)

## Como jogar
Escolha uma cor na paleta (40 cores) e pinte o desenho. Não há pontuação de erro nem tempo: ao tocar em ✓ o jogo dá de 3 a 5 estrelas e guarda o desenho na galeria.

## Controles
- **Mouse ou toque:** tocar/arrastar para pintar. Sem teclado.
- **Pincel:** 5 espessuras; a tinta fica sempre dentro das linhas do desenho.
- **Balde 🪣:** preenche uma região inteira com um toque.
- **Borracha 🧽, desfazer ↶ e refazer ↷.**
- **🔊 / 🔇:** liga e desliga os sons (botão no topo).
- **🖼️ Galeria:** desenhos salvos no aparelho (localStorage). **📚 Catálogo** e **🎲** trocam de desenho.

## Regras e segurança
- 12 desenhos em 4 níveis de dificuldade; tudo funciona offline depois de carregado.
- Nenhum dado pessoal é coletado; a galeria fica só no aparelho do jogador.

## Integração com a plataforma
Compatível com **KRUUJ SDK v1.0** (retrocompatível com PokiSDK). `gameLoadingFinished` ao carregar, `gameplayStart` ao pintar e `gameplayStop` na tela de prêmio, galeria, catálogo, zoom e ao trocar de aba.
