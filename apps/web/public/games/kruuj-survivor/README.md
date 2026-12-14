# KRUUJ Survivor: A Última Batida

Jogo de sobrevivência em arena para a plataforma Kruuj. O Silenciador quer apagar toda a música. Você é Kru, a coruja DJ, e precisa manter a batida viva.

- **Versão:** 1.1.0
- **Categoria:** Arcade
- **Idiomas:** português, inglês e espanhol

## Controles

| Dispositivo | Como jogar |
|---|---|
| Toque | Toque em qualquer ponto da tela e arraste para mover. O joystick nasce onde o dedo encostar. |
| Teclado | WASD ou setas para mover. ESC ou P pausa. As melhorias são escolhidas com clique ou toque. |
| Mouse | Clique e arraste em qualquer ponto da tela. |
| Gamepad | Não suportado. |

Os ataques são automáticos. Há botão de pausa e botão de som na tela.

## Orientação recomendada

Funciona em pé e deitado. Deitado mostra mais da arena.

## Regras

- Derrote monstros para ganhar cristais de experiência. Ao subir de nível, escolha 1 entre 3 melhorias (novas habilidades ou atributos).
- Encadeie abates para subir o combo: Aquecendo, Pegou Fogo, Insano e O Drop. Receber dano reduz o combo.
- Sobreviva até o tempo acabar e derrote o chefe, O Silenciador, para vencer.
- Modos: Sobrevivência, Infinito (sem fim, a dificuldade sobe com o tempo) e Desafio Diário (mesma partida para todos no dia).
- Moedas ganhas liberam personagens e cosméticos. O progresso fica salvo no navegador (`localStorage`, chave `kruuj-survivor-v1`).
- Idioma: preferência salva (`kruuj-lang`), depois `?lang=` do portal, depois o SDK, depois o navegador. Padrão: inglês.

## Integração com o Kruuj SDK

- Carrega `/sdk/v1/kruuj-sdk.js` (fornecido pelo portal; não faz parte do pacote). Se o SDK não carregar, o jogo funciona normalmente.
- `gameLoadingFinished`: quando a tela de carregamento termina.
- `gameplayStart`: ao iniciar a partida e ao retomar de pausa ou de escolha de melhoria.
- `gameplayStop`: ao pausar, ao escolher melhoria, no fim da partida (vitória ou derrota), ao voltar ao menu e quando a aba perde o foco ou fica oculta.
- Também envia `postMessage({ type: 'game_loaded', gameSlug: 'kruuj-survivor' })` ao portal.
- Sem intervalos comerciais nem vídeo recompensado.

## Áudio

Música e efeitos são sintetizados no navegador (Web Audio) e só começam depois do primeiro toque ou clique. Em Configurações é possível ligar ou desligar o som, a música e ajustar o volume.
