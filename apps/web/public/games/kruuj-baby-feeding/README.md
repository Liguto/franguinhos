# Amiguinhos Kruuj (kruuj-baby-feeding)

## Ficha Técnica (KRUUJ-PROC-001)
- **ID do Jogo:** KJ-kruuj-baby-feeding
- **Versão:** 3.0.0
- **Categoria:** Bebês (associação, família, sombras)
- **Orientação:** Ambos (retrato e paisagem)
- **Idiomas:** pt, en, es (`?lang=`), com voz via Web Speech API do aparelho

## Como jogar
O menu tem três brincadeiras com os mesmos 10 bichinhos. O botão de casinha volta ao menu.
- **Hora do Lanche:** arraste a comidinha certa até a boquinha do bichinho (cenoura, banana, frutinha, peixe, osso, queijo, bambu, mel, legumes e milho).
- **Cadê a Mamãe?:** leve o filhote até a mamãe; os dois ficam juntos e felizes. A mãe do pintinho é a galinha.
- **Sombras:** coloque cada bichinho na sombra com o mesmo formato.

Escolha errada faz o bichinho balançar a cabeça e o item volta para a bandeja. 2 bichinhos na primeira rodada e 3 a partir da segunda. Sem tempo, sem derrota.

## Controles
- **Toque / mouse:** arrastar e soltar (multitoque seguro, `touch-action: none`).
- Botão de som no canto superior direito (liga/desliga música, efeitos e voz). A música começa no primeiro toque. Zona do botão de voltar do portal (68 px no canto superior esquerdo) respeitada.

## Integração
KRUUJ SDK v1: `gameLoadingFinished`, `gameplayStart` (jogo ativo) e `gameplayStop` (fim de rodada, aba oculta). Tela de carregamento oficial `kruuj-loader.js`. O jogo funciona sem o SDK.
