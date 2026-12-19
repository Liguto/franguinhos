# Changelog — Rocket Rise

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [2.0.0] - 2026-12-19
### Adicionado
- Esquiva: arrancada lateral invencível com recarga (Shift, K ou botão na tela).
- Combo de até x5 por raspão em rochas e coleta de moedas em sequência.
- Missões com recompensa em moedas e quatro melhorias no hangar (tanque, ímã, escudo e esquiva).
- Novos perigos (rochas errantes, cometas com aviso e satélites) e novos itens (ímã e galão de combustível).
- Estações de reabastecimento e zonas de altitude com cenário próprio (nuvens, planetas e nebulosas).
- Tela de abertura Kruuj embutida.
- Português, inglês e espanhol.
### Alterado
- Visual, HUD, menus e hangar redesenhados na identidade Kruuj.
- Controles de toque por área da tela: o lado esquerdo pilota (com deslize) e o lado direito liga o motor.
- Colisão por círculos, mais justa que o retângulo anterior.
- A simulação usa passo fixo de 60 Hz, igual em telas de 60 e 120 Hz.
- Música de fundo mais alta e com reforço suave nas oitavas, mantendo as mesmas notas e o mesmo ritmo.
- Sair no meio de um voo guarda as moedas e o recorde.
- Posições dos elementos da tela ajustadas para celulares pequenos, sem sobreposição.
### Corrigido
- Velocidade do jogo dependia da taxa de atualização da tela.
- No celular, o botão de pausa cobria o painel de vidas.
- O som do motor podia continuar durante a pausa.
- O progresso salvo das versões anteriores continua válido (mesmas chaves de armazenamento).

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
