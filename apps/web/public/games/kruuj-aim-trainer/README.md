# KRUUJ Aim Trainer

Treino de mira em 3D (HTML5, arquivo único) com carreira, patentes, armas e cenários.

## Controles
- **Computador:** mouse mira e gira a câmera; clique esquerdo atira; botão direito aproxima a mira (luneta no rifle de precisão); **R** recarrega; **ESC** ou **P** pausa.
- **Computador em prévia/iframe sem captura do mouse:** modo cursor livre (a mira segue o cursor).
- **Celular:** arraste o dedo na tela para mirar; botões na tela para atirar, recarregar, aproximar e pausar (posições ajustáveis nas configurações).

## Orientação recomendada
Horizontal (landscape). Em pé, o jogo mostra o aviso "Gire o celular".

## Conteúdo
- Carreira: 8 fases com 3 níveis e até 3 estrelas; 10 patentes (Recruta a General); armas, fases e pinturas liberadas por patente; desafio do dia.
- Treino livre: Gridshot, Microshot, Reflexshot, Tracking, Flickshot, Precisão, Personalizado e Percurso.
- Armas: pistola, submetralhadora, rifle de precisão, escopeta e fuzil.
- Idiomas: Português, English, Español.

## Integração KRUUJ
Usa `/sdk/v1/kruuj-sdk.js` e `/sdk/v1/kruuj-loader.js`. A abertura do jogo (logo animado) só começa depois que a tela de carregamento da Kruuj terminou. Eventos: `gameLoadingFinished`, `gameplayStart`, `gameplayStop`.

## Dados salvos
Progresso (XP, estrelas) e recordes ficam no `localStorage` do navegador do jogador.
