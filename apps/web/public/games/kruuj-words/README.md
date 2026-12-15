# KRUUJ WORD: O Enigma das Corujas

- **Slug:** kruuj-words
- **Versão:** 2.0.0
- **Gênero:** palavras / cruzadas
- **Orientação recomendada:** retrato (também funciona em paisagem e desktop)
- **Idiomas da interface:** pt, en, es (as palavras do jogo são em português)

## Como jogar
Ligue as letras da roda para formar as palavras do tema e completar a cruzada.
São 9 mundos, 5 fases por mundo (a 5ª é a Rodada Dourada, com cronômetro), em ciclo sem fim.

## Controles
| Ação | Toque / mouse | Teclado |
|---|---|---|
| Formar palavra | deslizar pelas letras | digitar as letras e Enter |
| Apagar letra | voltar à letra anterior | Backspace |
| Embaralhar | botão central da roda | Espaço |
| Cancelar | — | Esc |
| Poderes | botões Dica, Mira e Revoada | — |
| Som | botão 🔊 | — |

## Integração
- SDK: `/sdk/v1/kruuj-sdk.js` (`gameLoadingFinished`, `gameplayStart`, `gameplayStop`, `measure`, `getLanguage`)
- Loader: `/sdk/v1/kruuj-loader.js`, com substituto embutido caso não carregue
- postMessage (`gameSlug: kruuj-words`): `game_loaded`, `game_start`, `game_save`
- Progresso salvo no `localStorage` (chave `kruuj_words_v2`)
- Anúncios (`commercialBreak` / `rewardedBreak`): não utilizados nesta versão
