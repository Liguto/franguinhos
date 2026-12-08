# Galeria de Arte — Quebra-Cabeças Zen (Kruuj Studio 60+)

Quebra-cabeça de paisagens pintadas, pensado para o público 60+: letras grandes, botões amplos, sem pressa.

## Telas
- **Início**: Continuar/Jogar, Níveis, Galeria de Artes, Configurações.
- **Níveis**: 5 níveis (9, 12, 16, 18 e 25 peças), cada um com 3 pinturas. Concluir as 3 libera o próximo nível.
- **Modo infinito**: libera após os 5 níveis; sorteia pinturas novas (diferentes das dos níveis) com 9/12/16/18/25 peças.
- **Galeria de Artes**: mostra apenas as pinturas concluídas (com o melhor tempo).
- **Configurações**: imagem-guia, cronômetro, som, tamanho das letras e idioma (PT/EN/ES).

## Controles
Toque/clique na peça e depois no lugar dela, ou arraste a peça até o quadro (mouse ou dedo). Botões: Dica, Ver modelo, Recomeçar.

## Orientação
Retrato ou paisagem; layout adaptado a celular, tablet e computador.

## Parâmetros
`?lang=pt|en|es` define o idioma; `?unlock=1` libera todos os níveis (QA). Progresso salvo em `localStorage` (prefixo `kj-gallery:`).

## Arquivos
Jogo em arquivo único (`index.html`); pinturas geradas por código (canvas), sem imagens externas. Usa `/sdk/v1/kruuj-sdk.js` do portal.
