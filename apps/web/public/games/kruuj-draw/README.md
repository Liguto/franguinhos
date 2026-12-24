# Kruuj Draw

Jogo de desenhar e adivinhar, no estilo dos jogos de sala. Em cada rodada um jogador escolhe uma palavra e desenha; os outros tentam adivinhar o mais rápido possível. Quanto antes acertar, mais pontos.

**Versão 1.1.2:** modo solo, contra o computador, que desenha (traços de pessoas do Quick, Draw! e desenhos próprios) e adivinha. O modo multiplayer com salas (criar, entrar por código) vem em uma próxima versão.

## Como jogar
- Digite seu apelido e toque em **Jogar!**.
- Quando for sua vez, escolha uma de três palavras e desenhe. Não vale desenhar letras, números ou símbolos.
- Nas outras rodadas, digite o palpite no campo de texto. Aparece "está próximo" quando você chega perto.
- Ao fim do desenho (alguns segundos), mande reações (👏 ❤️ 😂 😒 😡 💸). Dá para denunciar um desenho impróprio.
- Ao final de todas as voltas, o pódio mostra os três primeiros.

## Controles
- Mouse: desenhar, balde, borracha, cores, espessura, emojis.
- Teclado: digitar palpites (Enter envia).
- Toque: desenhar com o dedo; o teclado do celular não cobre o desenho.
- Gamepad: não suportado.

## Orientação
Funciona em retrato e em paisagem.

## Regras e segurança
- Mais de 2.000 palavras, filtradas contra termos impróprios.
- Palpites e apelidos passam por filtro de palavrões, links e números de contato.
- Chat livre desligado: só aparecem palpites do jogo.

## SDK Kruuj
Usa `gameLoadingFinished`, `gameplayStart` e `gameplayStop` (pausa ao trocar de aba, no menu e no pódio).
