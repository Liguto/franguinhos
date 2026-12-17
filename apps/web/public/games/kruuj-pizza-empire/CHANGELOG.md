# Changelog — KRUUJ Pizza Empire

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [1.1.0] - 2026-12-16
### Adicionado
- Satisfação do cliente com emojis (espera, refeição e saída) e porcentagem no resumo do dia.
- Aviso para girar o celular (jogo em modo deitado).
### Alterado
- Painel de dia, hora e dinheiro na vertical, à esquerda; menu e tutorial à direita, sem cobrir a pizzaria.
- Loja em cartões, com botão Fechar na coluna esquerda.
- Botão E à esquerda no computador; joystick mais à esquerda no celular.
### Corrigido
- Botão E funciona com o dedo no direcional.
- Loja não passa mais da borda direita.
- O jogo encolhe para a área visível quando o portal deixa parte dele fora da tela.

## [1.0.0] - 2026-10-22
### Adicionado
- Versão inicial homologada para publicação oficial na plataforma KRUUJ.
- Integração completa com o KRUUJ SDK v1.0 (Poki Standard):
  - Sinalização de prontidão via `gameLoadingFinished`.
  - Registro de início de sessão ativa via `gameplayStart`.
  - Encerramento e transição de rodada via `gameplayStop`.
- Viewport móvel padronizado com `viewport-fit=cover` e `user-scalable=no`.
- Trava universal de rolagem e gestos indesejados no navegador mobile via `touch-action: none`.
- Controle de acessibilidade para alternar áudio e efeitos sonoros no menu de configurações.
- Proteção da zona superior esquerda (recuo de 68px do botão de saída do portal).
- Documentação completa de pacote com README.md, LICENSES.md e CHANGELOG.md.
