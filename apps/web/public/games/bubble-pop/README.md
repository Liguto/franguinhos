# Bubble Boom

## Ficha técnica (KRUUJ-PROC-001)
- **ID do jogo:** KJ-bubble-pop
- **Versão:** 3.0.0
- **Categoria:** Bebês (sensorial, causa e efeito, letras)
- **Orientação:** ambas (retrato e paisagem)
- **Idiomas da voz:** português, inglês e espanhol (`?lang=pt|en|es`)
- **Plataformas:** web desktop (Chromium, Firefox, Safari) e web mobile (Android Chrome, iOS Safari)

## Brincadeiras (menu inicial, cada uma com seu cenário)
Sem pontos, sem tempo e sem fim de partida.
- **Maquininha:** o botão liga a maquininha, que solta bolhas sem parar e se desliga sozinha após 30 s (ou tocando de novo).
- **Bebê:** tocar no bebê faz ele soprar a varinha e encher o banheiro de bolhas.
- **Varinha:** arrastar o dedo move a varinha, que solta bolhas e empurra as que já existem.
- **Letrinhas:** cada bolha traz uma letra; ao estourar, a letra aparece grande e é falada em voz alta.

Em todas: tocar numa bolha a estoura com efeito de sabão (anel e gotinhas); bolhas se empurram, quicam e, se apertadas, se juntam.

## Controles
Mouse ou toque (multitoque). Sem teclado. Botões redondos no topo: 🏠 volta ao menu e 🔊/🔇 liga e desliga o som e a voz.

## Integração com a plataforma
Compatível com **KRUUJ SDK v1.0** (retrocompatível com PokiSDK): tela de carregamento Kruuj (`KruujLoader`), `gameLoadingFinished` ao carregar, `gameplayStart` ao entrar numa brincadeira e `gameplayStop` no menu ou ao esconder a aba. A animação pausa quando a aba fica oculta. Nenhum dado pessoal é coletado.
