# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e [SemVer](https://semver.org/lang/pt-BR/).

## [1.1.1] - 2026-12-28

### Corrigido
- Travamentos no celular: o terreno agora é desenhado em blocos (só o que está na tela), a névoa e o alcance de visão deixaram de desenhar objetos muito além do que se enxerga, e a carga gráfica no chão caiu de ~7 milhões para menos de 1 milhão de triângulos.

### Adicionado
- Qualidade "Celular" escolhida automaticamente em aparelhos de toque: sem sombras, sem suavização de borda (antialias), resolução e alcance menores, grama, árvores, prédios e personagens com malhas mais simples.
- Ajuste automático: se o FPS ficar abaixo de ~28 por alguns segundos, o jogo reduz resolução e alcance de visão (até dois níveis).

### Alterado
- No celular os ícones das skins são gerados só quando a loja ou o vestiário abrem, e personagens de distância média animam em quadros alternados.
- No computador o terreno em blocos também reduz a carga da GPU.

## [1.1.0] - 2026-12-28

### Adicionado
- Controles de toque para celular e tablet (deitado): joystick flutuante à esquerda (empurrar até o fim corre), arrastar à direita para mover a câmera e botões ATIRAR, MIRAR, PULAR, AGACHAR, RECARREGAR, USAR, LÂMINA, MOCHILA e MAPA. Tocar nas armas da barra troca de slot.
- Botão SAIR com confirmação em dois toques, aviso para girar o celular quando estiver em pé e tela de Controles com a lista dos comandos de toque.
- HUD, lobby, menu, loja, vestiário, inventário e mapa ajustados para telas pequenas (mapa fecha com um toque).

### Alterado
- Em aparelhos de toque o jogo deixa de pedir "clique para controlar a câmera" e esconde as dicas de teclado.
- O catálogo agora informa suporte a toque.

## [1.0.0] - 2026-12-28

### Adicionado
- Primeira versão na plataforma Kruuj: Battle Royale 3D com 1 jogador e 99 bots, avião, queda livre, paraquedas, baús, zona que encolhe e vitória/eliminação.
- Modos Solo, Duo e Trio com aliado derrubado, reviver e espectador de equipe.
- Ilha Celeste: lobby de espera com praça, alvos de tiro, pista de obstáculos e mirante, com lista de quem está entrando.
- Loja de skins, Vestiário (skins de pessoas e animais) e armas corpo a corpo cosméticas.
- Bolha e parede como itens de defesa, nado e pulo na água, torres de vigia escaláveis.
- Integração com o Kruuj SDK (carregamento, início e parada da partida, aba oculta) e trava de gestos para mobile.
