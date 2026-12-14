# Changelog — Kruuj Baby Train

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [3.1.0] - 2026-12-14
### Adicionado
- Palco na Bandinha: o bicho escolhido sobe no palco (cortinas, tablado e refletor) e volta ao chão ao ser desligado.
- Voz do narrador na área dos adultos: ligar/desligar, escolher entre as vozes do aparelho e botão de teste (a escolha fica salva).
### Alterado
- Dentro do portal (iframe) o botão de tela cheia da área dos adultos fica oculto, pois o SDK desativa a tela cheia em iframes.

## [3.0.0] - 2026-12-14
### Adicionado
- Loader oficial Kruuj exibido por inteiro, seguido de tela de carregamento do jogo (2 s) e botão Jogar (libera som, entra em tela cheia e tenta travar na horizontal).
- Aviso "Gire o celular" quando o celular está em pé.
- Menu inicial com 4 modos: Passeio com os animais, Adivinhe as sombras, Músicas (só em português) e Bandinha.
- Bandinha (estilo Sprunki): 8 bichos tocam camadas da mesma música (100 BPM, dó, lá menor, fá, sol), sempre em harmonia e sincronizadas.
- Botão de menu em todos os modos; a tela de boa noite volta ao menu.
### Alterado
- Área dos adultos em duas colunas, pensada para o celular deitado.
- O `gameLoadingFinished` do SDK passa a ser chamado só depois do loader terminar.
### Removido
- Botão ♪ do topo (virou o modo Músicas) e seletor Criar/Copiar.

## [2.2.2] - 2026-12-08
### Corrigido
- A música agora é montada como um único áudio e tocada num player comum (antes eram centenas de sons ao vivo).
- Acompanhamento contínuo e apito de entrada mais suave.
- Se o navegador bloquear a reprodução, a tela pede um toque.

## [2.2.1] - 2026-12-08
### Corrigido
- Som podia ficar mudo no celular: o áudio agora é liberado quando o dedo solta a tela.
- Aviso na tela quando o navegador bloqueia o som durante a música.

## [2.2.0] - 2026-12-08
### Adicionado
- Modo "Hora de cantar" (em português): canção original "Piuí, lá vai o trem", letra acesa sílaba por sílaba e o trem passando pelos cinco cenários.
- Suporte a gravação cantada: se existir `musica-pt.mp3` na pasta do jogo, ela substitui o instrumental.

## [2.1.0] - 2026-12-08
### Adicionado
- Cinco viagens: floresta, praia, parque, neve e estrelas.
- Uma parada com atividade em cada lugar: plantar flores, cumprimentar animais do mar, soltar pipas, montar boneco de neve e ligar estrelas.
- Quatro músicos novos (pato, elefante, pinguim e macaco), um a cada chegada.
- Opção na área dos adultos para passeio curto (3 viagens) ou completo (5).

## [2.0.0] - 2026-12-08
### Alterado
- Jogo redesenhado em torno de uma brincadeira: escolher três músicos, ouvir a sequência viajar e chegar.
- Cena em SVG com três momentos do dia (floresta, praia, estrelas).
### Adicionado
- Modo "Copiar a sombra" (4+), área dos adultos com as músicas criadas e botão de som.
- Pausa natural após três viagens, com sugestão de brincadeira fora da tela.
### Removido
- Balões, flores, pontuação e troca de altitude.
### Corrigido
- Cada toque na tela era processado duas vezes (pointerdown e touchstart).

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
