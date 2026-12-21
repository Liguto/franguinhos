# Quem Come O Quê? (kruuj-baby-feeding)

## Ficha Técnica (KRUUJ-PROC-001)
- **ID do Jogo:** KJ-kruuj-baby-feeding
- **Versão:** 2.0.0
- **Categoria:** Bebês (associação, lógica leve)
- **Orientação:** Ambos (retrato e paisagem)
- **Idiomas:** pt, en, es (`?lang=`), com voz via Web Speech API do aparelho

## Como jogar
Arraste a comidinha da bandeja até a boquinha do bichinho certo: cenoura para o coelhinho, banana para o macaquinho, frutinha para a corujinha, peixinho para o gatinho e ossinho para o cachorrinho. Comida errada faz o bichinho balançar a cabeça e a comida volta para a bandeja. Tocar no bichinho faz cócegas. A cada rodada o número de bichinhos e de comidas aumenta (2 e depois 3, com uma comida extra). Sem tempo, sem derrota.

## Controles
- **Toque / mouse:** arrastar e soltar (multitoque seguro, `touch-action: none`).
- Botão de som no canto superior direito (liga/desliga efeitos e voz). Zona do botão de voltar do portal (68 px no canto superior esquerdo) respeitada.

## Integração
KRUUJ SDK v1: `gameLoadingFinished`, `gameplayStart` (jogo ativo) e `gameplayStop` (fim de rodada, aba oculta). Tela de carregamento oficial `kruuj-loader.js`. O jogo funciona sem o SDK.
