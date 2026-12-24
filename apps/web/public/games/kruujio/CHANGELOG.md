# Changelog — Kruujio

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [2.0.1] - 2026-12-23
### Corrigido
- Telas de "devorado" e de escolha de coruja ficavam coladas no topo; agora ficam centralizadas no celular e no computador.

## [2.0.0] - 2026-12-23
### Adicionado
- Som de marimba nos cristais, com meio tom de diferença por cor, e sons próprios para eliminar rival, morte, cada poder, turbo e pódio.
- Ao nascer ou renascer a coruja pisca enquanto está protegida; o escudo é uma bolha redonda.
- Renascer (uma vez por partida): ganho por missão concluída e a cada 3 partidas.
- Tela da coruja triste quando a partida acaba antes da hora; o pódio aparece só ao fim dos 3 minutos.
- No turbo o próprio rastro pega fogo (sem segundo rastro).
- Primeira partida guiada com três dicas.
- Missões diárias (3 por dia) e as corujas Aurora (3 missões) e Golden (10 missões).
- Bolinhas-coruja estilizadas, cada skin com cor, padrão e acessório próprios, com rastro, piscada e reações na partida.
- Idiomas Português, Inglês e Espanhol.
- Desbloqueio da Galaxy (3.000 pontos) e da Robo (10 rivais vencidos).
- Proteção contra saída acidental pelo gesto "voltar".
- Partida de 3 minutos com cronômetro e pódio no final.
- Coroa na maior coruja (placar e pódio por tamanho), setas na borda e anéis de perigo (vermelho) e de alvo (verde).
- Três poderes: ímã, escudo e velocidade.
- Música original em loop e novos efeitos sonoros, com opção separada nos ajustes.
- Rastro em cauda de foguete com textura de penas na cor da coruja e orelhas arredondadas.
- Rastro que explode quem encostar, de qualquer tamanho; a borda também elimina.
- Partida começa em andamento, com rivais grandes; gigantes perdem massa aos poucos.
- No celular: joga deitado, em tela cheia quando possível, com controles menores e só durante a partida.
### Alterado
- Joystick aparece onde o dedo toca; botão de turbo maior.
- Começo mais justo: rivais menores, 4 s de proteção, é preciso ser 12% maior para devorar.
### Corrigido
- Nome, coroa e textos deixam de sumir quando a coruja fica grande.
- Colisão com o rastro não deixa passar entre dois pontos em alta velocidade.
- Tela azul ao tocar em Jogar quando o aparelho bloqueia o armazenamento.
- O jogo não força mais tela cheia nem rotação.
- Cristais gigantes quando uma coruja grande era devorada.
- Tela final redesenhada, sem estourar em telas largas ou baixas.
- Fundo do menu que não era desenhado (erro a cada quadro).
- Zoom indevido no celular (`user-scalable=no`).
- Catálogo deixa de anunciar multiplayer (os rivais são controlados pelo jogo).

## [1.0.0] - 2026-10-20
### Adicionado
- Versão inicial homologada para publicação oficial na plataforma KRUUJ.
- Integração completa com o KRUUJ SDK v1.0 (Poki Standard):
  - Sinalização de prontidão via `gameLoadingFinished`.
  - Registro de início de sessão ativa via `gameplayStart`.
  - Encerramento e transição de rodada via `gameplayStop`.
- Viewport móvel padronizado com `viewport-fit=cover` e `user-scalable=no`.
- Trava universal de rolagem e gestos indesejados no navegador mobile via `touch-action: none`.
- Controle de acessibilidade para alternar áudio e efeitos sonoros (`🔊/🔇`).
- Proteção da zona superior esquerda (recuo de 68px do botão de saída do portal).
- Documentação completa de pacote com README.md, LICENSES.md e CHANGELOG.md.
