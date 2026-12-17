# Changelog — Kruuj Baby Animals

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [2.0.0] - 2026-12-17
### Adicionado
- Jogo totalmente refeito, em estilo de desenho infantil (mesma linha do Kruuj Baby Train), para menores de 4 anos.
- Tela inicial com 4 modos: Fazendinha, Quem faz o som?, Cadê o bichinho? e Festa dos bichos.
- Fazendinha com celeiro, lago, floresta e casinha: comida e limpeza do cocô para cada bicho.
- Sons reais dos animais (MP3 embutidos) no lugar dos bipes sintetizados.
- Idiomas português, inglês e espanhol; tela "gire o celular"; botão de som.
### Alterado
- Orientação passa a ser landscape.
- Bezerro usa o som da vaca em tom mais agudo (sem dependência de link externo).
- `gameplayStart`/`gameplayStop` passam a acompanhar entrada e saída dos modos, menu e troca de aba.
### Corrigido
- Toque contado duas vezes no celular (antes `pointerdown` e `touchstart` juntos).
- Qualquer bicho comia qualquer comida; agora cada bicho tem a sua.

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
