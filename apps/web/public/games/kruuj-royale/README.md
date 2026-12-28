# KRUUJ Royale

Battle Royale 3D em estilo anime (cel shading) para a plataforma Kruuj. Você salta de um avião numa ilha, procura armas em baús, foge da zona que fecha e tenta ser o último sobrevivente entre 100 jogadores. Os 99 oponentes são bots com IA: não há multiplayer online.

- **Versão:** 1.1.1
- **Categoria sugerida:** Ação
- **Orientação recomendada:** paisagem (deitado). Teclado e mouse no computador; controles de toque em celular e tablet (deitado).
- **Idioma:** português

## Controles

| Dispositivo | Como jogar |
|---|---|
| Teclado | W A S D mover · Shift correr · Espaço saltar/abrir paraquedas · Ctrl ou C agachar (correndo + agachar = deslizar) · E pegar item, abrir baú (segurar ≈1,5 s) ou reviver aliado · R recarregar · Q alterna lâmina e última arma · 1 a 5 trocam o slot · Tab inventário · M mapa |
| Mouse | Mover a câmera · botão esquerdo atira, golpeia ou lança bolha/parede · botão direito mira · roda troca de slot |
| Toque | Joystick flutuante à esquerda (empurre até o fim para correr) · arraste à direita para mover a câmera · botões ATIRAR (segure), MIRAR (liga/desliga), PULAR (também salta do avião e abre o paraquedas), AGACHAR (correndo, desliza), RECARREGAR, USAR (pega item; segure para abrir baú e reanimar), LÂMINA, MOCHILA e MAPA · toque nas armas para trocar de slot · SAIR pede dois toques |
| Gamepad | Não suportado |

Clique na tela para capturar o mouse. Não existe pausa: Esc só solta o mouse e a partida continua.

## Regras

- Modos **Solo, Duo e Trio**. Em Duo e Trio, aliado derrubado pode ser revivido; a equipe é eliminada quando todos caem. Quem morre assiste aos aliados.
- Armas só aparecem em baús (comuns e raros). Cura, escudo, bolha e parede ajudam a sobreviver.
- A zona segura encolhe em 7 fases; fora dela há dano. Queda alta causa dano de vida.
- Ao ser eliminado: assistir quem te eliminou (com anterior/próximo), jogar novamente ou voltar ao menu.
- Moedas Kruuj ganhas nas partidas compram skins na **Loja**; o **Vestiário** troca a skin e a arma corpo a corpo (apenas visual).
- Progresso salvo no navegador (`localStorage`: nome, modo, moedas e skins).

## Integração com o Kruuj SDK

- Carrega `/sdk/v1/kruuj-sdk.js` (fornecido pelo portal; não faz parte do pacote). Sem o SDK o jogo funciona normalmente.
- `gameLoadingFinished`: quando a ilha termina de carregar (e envia `postMessage({ type: 'game_loaded', gameSlug: 'kruuj-royale' })`).
- `gameplayStart`: durante a partida de verdade (avião, queda e combate). O lobby de espera e os menus não contam.
- `gameplayStop`: ao ser eliminado ou vencer, ao voltar ao lobby/menu e quando a aba fica oculta ou a janela perde o foco.
- Sem anúncios nem vídeo recompensado.

## Arquivos

`index.html` (marcação e ponte com o SDK), `style.css`, `game.js` (jogo completo, Three.js incluído, gerado do código-fonte do projeto). Sons gerados em tempo real com Web Audio; há controle de volume e mudo nas configurações.

## Desempenho no celular

Em aparelhos de toque o jogo escolhe sozinho a qualidade **Celular** (sem sombras, sem suavização de borda, alcance de visão menor, vegetação e personagens mais simples). Se a taxa de quadros cair, ele reduz resolução e alcance automaticamente. Dá para mudar em Configurações > Qualidade.
