# Changelog — Kruuj Neon Blocks

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [2.0.1] - 2026-12-16
### Corrigido
- Nome do jogo mantido como Neon Blocks no título, loader, tela inicial e aviso de 4 linhas (antes aparecia Lumifall).

## [2.0.0] - 2026-12-15
### Alterado
- Novo visual (blocos com brilho, fundo estrelado) e novas telas de início, pausa e fim; nome Neon Blocks.
- Layout reconstruído para celular em pé, deitado, iframe de portal e computador.
- Botões do celular fora da zona de 68px do canto superior esquerdo.
- Idioma segue `?lang=`/navegador quando não há escolha salva.
### Adicionado
- Efeitos sonoros suaves, música gerada no navegador e controles de volume de música e efeitos no menu.
- Efeitos visuais: partículas, ondas de luz, pontos flutuantes e contador de combo.
- Loader Kruuj Studio atualizado.
- Ciclo do SDK com `gameplayStart`/`gameplayStop` em jogar, pausa e fim de partida.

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
