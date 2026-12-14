# KRUUJ Super Math Run

Corrida de plataforma com contas de matemática. O jogador memoriza a conta, que passa peça por peça, e dá uma cabeçada no bloco com a resposta certa.

- **Versão:** 1.1.0
- **Idiomas:** português, inglês e espanhol (`?lang=pt|en|es`)
- **Orientação recomendada:** horizontal (paisagem)
- **Arquivo único:** imagens e fontes estão embutidas no `index.html`, que funciona mesmo isolado

## Controles

| Ação | Computador | Celular |
|---|---|---|
| Pular (segurar para continuar pulando) | Espaço, seta para cima, W ou clique | Toque |
| Pausar | P, Esc ou botão ⏸ | Botão ⏸ |
| Som | Botão 🔊 | Botão 🔊 |

## Regras

- Cinco seções: Soma, Subtração, Multiplicação, Divisão e Extra (raiz, porcentagem e π).
- Cada seção tem 10 fases, de 3 a 12 questões. A nota vai de 0 a 10.
- Passa de fase com nota **acima de 7** (7,0 não passa).
- Errar uma conta tira nota. Bater em obstáculo tira vida; sem vidas, a fase termina.
- Velocidade: normal, rápido ou super rápido.
- O progresso é salvo no navegador (`localStorage`).

## Integração

SDK em `/sdk/v1/kruuj-sdk.js` (fornecido pelo portal, não vai no pacote).

- `gameLoadingFinished` ao fim da tela de carregamento.
- `gameplayStart` ao começar ou retomar; `gameplayStop` ao pausar, terminar ou voltar ao menu.
- `measure('level', '<seção>-<fase>', 'start' | 'complete' | 'fail')`.
- `postMessage` com `gameSlug: 'math-run'`: `game_loaded`, `game_start` e `game_completed` (`score`, `grade`, `passed`, `section`, `level`, `speed`).
  `score` é 100 por acerto quando o aluno passa, e 0 quando não passa.

Anúncios (`commercialBreak` e `rewardedBreak`) não são usados nesta versão.

Dentro de um iframe, o SDK desativa a tela cheia; a tela cheia fica a cargo do portal.
