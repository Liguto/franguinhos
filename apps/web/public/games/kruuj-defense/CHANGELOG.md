# Changelog — Kruuj Defense

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [2.0.0] - 2026-12-16
### Adicionado
- Nova jornada: 10 trilhas temáticas com 5 fases cada, bloqueio de fase até concluir a anterior e tutorial rápido com mãozinha.
- Corujas e lagartos redesenhados, novas corujas (Tempestade, Fênix, Ancestral) com sons próprios, ficha compacta ao tocar na coruja.
- Efeitos visuais novos (névoa, fumaça, explosões, raios do Ancestral vindos de fora da trilha).
- Música épica gerada por WebAudio, uma por trilha, e som suave de impacto no ovo; volumes separados de música e efeitos.
- Barra de vida sobre o ovo.
- Telemetria `measure` por onda e na derrota.
### Alterado
- Economia e dificuldade rebalanceadas (mais renda no início e no fim, lagartos blindados com menos HP).
- Arrastar corujas mais confiável no celular; rolagem na tela de trilhas; botões 2x/Auto sem espremer.
- `gameplayStart`/`gameplayStop` agora acompanham a onda, menus, troca de aba, vitória e derrota.
### Corrigido
- Mapas cortados e layout em telas pequenas; aviso de girar a tela só no celular.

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
