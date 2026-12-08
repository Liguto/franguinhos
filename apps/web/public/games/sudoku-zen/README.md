# Sudoku Zen Master

- **Pacote:** kruuj-sudoku-zen-master-1.0.0
- **Versão:** 1.0.0
- **Estúdio:** Kruuj Studio
- **Slug nos eventos:** `sudoku-zen`
- **Orientação recomendada:** retrato (paisagem e desktop também suportados)
- **Idiomas:** português, inglês e espanhol (`?lang=pt|en|es`; sem o parâmetro, segue o `KruujSDK.getLanguage()`)

## Como jogar
Preencha o tabuleiro com os números de 1 a 9 sem repetir na linha, coluna ou bloco 3x3.
Níveis: Broto (42 casas preenchidas), Flor (34) e Montanha (28). Cada partida tem solução única.
Acerto vale +50 pontos, erro vale -15 (mínimo 0). Três erros encerram a partida. Há 3 dicas por partida.

## Controles
| Ação | Toque / mouse | Teclado |
|---|---|---|
| Escolher casa | tocar na casa | setas |
| Inserir número | teclado numérico | 1 a 9 |
| Apagar | Limpar | Backspace, Delete ou 0 |
| Notas | Notas | N |
| Desfazer | Voltar | Z |
| Dica | Dica | — |
| Pausa / nova partida | botão de menu | — |
| Música / efeitos | botões no topo | — |

## Integração
- SDK carregado de `/sdk/v1/kruuj-sdk.js` (fornecido pelo portal, não incluído no pacote).
- `gameLoadingFinished` ao fim da tela de carregamento (o loader está embutido no `index.html`).
- `gameplayStart` ao iniciar, continuar e voltar à aba.
- `gameplayStop` na pausa, vitória, derrota e troca de aba.
- Mensagens `postMessage` mantidas da versão anterior: `game_loaded`, `game_start`, `game_completed` (`score`; 0 em derrota).
- Sem anúncios (`commercialBreak` e `rewardedBreak` não são chamados).
