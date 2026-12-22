# Changelog — Kruuj Zen Crosswords

Todas as alterações notáveis neste jogo serão documentadas neste arquivo.
O formato é baseado nas diretrizes do **Manual KRUUJ-PROC-001** e segue [Semantic Versioning](https://semver.org/).

## [2.0.0] - 2026-12-22
### Adicionado
- 45 temas (incluindo o Aleatório) e cerca de 3.000 palavras com pistas; o tema é sorteado a cada partida.
- Matrizes montadas na hora e memória de palavras já jogadas (só repetem quando o tema esgota, começando pelas mais antigas).
- 20 níveis de dificuldade, ajustados pelo tempo e pelas ajudas usadas.
- Ajudas limitadas por cruzada: 3 letras e 1 palavra.
- Tema Aleatório no menu e opção de continuar no mesmo tema.
- Teclado na tela, coruja Kruuj ao lado do tema e logo oficial.
- Música de piano com chuva e efeitos sonoros, com volumes separados.

### Alterado
- Visual refeito nas cores azul-marinho e dourado.
- A versão passa a ser somente em português (os modos em inglês e espanhol foram retirados).

### Corrigido
- O loader Kruuj aparece inteiro: o portal só é avisado quando o carregamento termina.
- `gameplayStop` em menu, vitória e troca de aba; `touch-action` contra rolagem acidental.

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
