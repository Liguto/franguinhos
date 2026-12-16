# Kruuj Circle

Escolha uma categoria, ponha de 2 a 4 participantes no ringue e assista ao duelo até sobrar só um campeão.

- **Slug:** `kruuj-circle`
- **Versão:** 1.1.0
- **Orientação recomendada:** retrato no celular; funciona também na paisagem.
- **Idioma:** português.

## Como jogar
1. Toque em **Jogar** e escolha a categoria: Países, Times do Brasil, Times do mundo, Jogadores de futebol ou Personagens de anime.
2. Escolha de 2 a 4 participantes (ou toque em **Sortear 4**). O ícone de câmera de cada participante permite enviar uma imagem própria, guardada só no aparelho.
3. Escolha o modo de disputa e assista ao duelo. É uma simulação: não há controles durante a partida.

## Modos de disputa
- **Borda:** cada jogador tem um arco na parede. Bater no arco de outro o encolhe; bater no seu o reconstrói.
- **Linhas:** cada batida na parede prende uma linha entre aquele ponto e a bolinha. Encostar na linha de outro a destrói. Sem linhas, o jogador sai.
- **Teia:** cada batida cria uma corda ligada à bolinha. Cortar a corda de outro derruba o que ficou solto.
- **Bomba:** a bomba passa de bolinha em bolinha; quando o pavio acaba, quem a carrega perde uma vida.
- **Parede:** a parede colorida é arrancada aos poucos; bater onde ela já sumiu custa uma vida.

## Controles da tela de jogo
**Pausar**, **Velocidade** (1x a 3x) e **Som**. Ao fim da partida: **Jogar de novo** (soma ponto no placar), **Trocar modo** e **Início**.

## Integração
- Carrega `/sdk/v1/kruuj-sdk.js`, fornecido pelo portal (não vai no pacote).
- `gameLoadingFinished` ao terminar o loader; `gameplayStart` ao iniciar ou retomar a partida; `gameplayStop` em pausa, fim de partida, saída da arena e troca de aba.
- Não há chamadas de anúncio (`commercialBreak` / `rewardedBreak`).
