# Rocket Rise

## Ficha Técnica Oficial (KRUUJ-PROC-001)
- **ID do Jogo:** KJ-rocket-rise
- **Versão:** 2.0.0
- **Categoria:** Arcade
- **Orientação Recomendada:** Ambos (retrato no celular; também funciona em paisagem e no desktop)
- **Plataformas Homologadas:** Web Desktop (Chromium, Firefox, Safari) e Web Mobile (Android Chrome, iOS Safari)

## Como jogar
Suba o mais alto possível: desvie de rochas, cometas e satélites, colete moedas e itens e reabasteça em estações e galões antes que o combustível acabe. Passar rente às rochas (raspão) e pegar moedas em sequência sobe o combo, até x5. Sem combustível ou sem vidas, o voo termina. Moedas, naves, melhorias e missões ficam salvas no navegador.

## Controles
| Ação | Desktop | Celular |
|---|---|---|
| Pilotar | A / D ou setas | Lado esquerdo da tela (pode deslizar) |
| Motor | Espaço, W ou seta para cima | Lado direito da tela |
| Esquiva (arrancada lateral invencível) | Shift ou K | Botão ESQUIVA |
| Pausa | Esc ou P | Botão de pausa |

## Idiomas
Português, inglês e espanhol, escolhidos por `?lang=pt`, `?lang=en` ou `?lang=es`.

## Integração Plataforma
- Compatível com **KRUUJ SDK v1.0** (retrocompatível com PokiSDK). O jogo funciona também sem o SDK.
- Ciclo de vida: `gameLoadingFinished` (fim da abertura Kruuj), `gameplayStart` (início da partida e ao retomar), `gameplayStop` (pausa, fim de jogo e volta ao menu).
