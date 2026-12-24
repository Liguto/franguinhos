# KRUUJ Overdrive

Corrida arcade 3D com carreira mundial: 24 corridas, 9 carros e 4 copas.

## Ficha técnica (KRUUJ-PROC-001)
- **ID do jogo:** KJ-kruuj-overdrive
- **Versão:** 2.0.0
- **Orientação recomendada:** paisagem (também funciona em retrato)
- **Plataformas:** navegadores de computador e celular com WebGL
- **Idiomas:** português, inglês e espanhol (Ajustes > Idioma)

## Controles
- **Computador:** WASD ou setas; Espaço ou N para nitro; S + A/D para derrapar; Esc ou P para pausar.
- **Celular:** botões de direção, ACELERA, FREIO e NITRO; FREIO + direção para derrapar; toque no centro para pausar.

## Regras
- Cada corrida começa com uma volta de classificação.
- Termine no top 3 para liberar a corrida seguinte.
- Moedas compram carros e melhorias. Repetir uma corrida já vencida paga 50%.
- Cada copa tem 6 corridas e dá troféu de bronze, prata ou ouro.
- O nitro recarrega depois de uma pausa; se esvaziar, solte o botão antes de usar de novo.

## Integração
- KRUUJ SDK v1: `gameLoadingFinished`, `gameplayStart`, `gameplayStop`.
- Progresso salvo no navegador (`localStorage`), compatível com o da versão 1.0.0.
