# KRUUJ Formas & Cores Mágicas

## Ficha Técnica Oficial (KRUUJ-PROC-001)
- **ID do Jogo:** KJ-kruuj-baby-shapes
- **Versão:** 2.0.0
- **Categoria:** Bebês
- **Faixa sugerida:** 2 a 5 anos, com um adulto
- **Orientação Recomendada:** Ambos (portrait e landscape)

## Modos
- **Brincar:** seis formas com carinha (círculo, quadrado, triângulo, estrela, coração e losango). Cada toque faz um som, diz o nome e a cor, e a forma troca de cor.
- **Encaixar:** três formas para levar até o buraco certo. Arrastar ou tocar na forma e depois no buraco. Errar só devolve a forma ao lugar, sem texto nem punição. Depois de 9 segundos parado, a forma certa balança.
- **Cadê a cor?:** a voz pergunta por uma cor e a criança toca na forma dessa cor. Depois de dois toques em outra cor, a certa pulsa.

## Princípios de design
- Sem anúncios, sem pontuação, sem cronômetro e sem tela de erro.
- Nada leva a criança para fora do jogo: sair para o portal exige a Área dos adultos.

## Controles
- **Desktop:** mouse. Tab, Enter e Espaço acionam as formas e os botões. Esc volta ao menu.
- **Mobile:** toque e arraste, com trava de rolagem e de gestos.
- **Área dos adultos:** segurar o botão do adulto por 1,5 s (ou Enter/Espaço mantido).

## Integração Plataforma
- KRUUJ SDK v1.0: `gameLoadingFinished`, `gameplayStart`, `gameplayStop`.
- Pausa ao trocar de aba: o áudio e a voz param e o SDK recebe `gameplayStop`.
- Idiomas: pt, en e es (`?lang=`), inclusive a voz.
- Botões de som e de voz sempre visíveis.
