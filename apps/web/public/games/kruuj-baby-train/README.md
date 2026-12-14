# Kruuj Baby Train (Trenzinho das Estrelas)

## Ficha Técnica Oficial (KRUUJ-PROC-001)
- **ID do Jogo:** KJ-kruuj-baby-train
- **Versão:** 3.1.0
- **Categoria:** Bebês (2 a 5 anos)
- **Orientação Recomendada:** Horizontal (aviso para girar o celular quando em pé)
- **Plataformas Homologadas:** Web Desktop (Chromium, Firefox, Safari) e Web Mobile (Android Chrome, iOS Safari)

## Modos
- **Passeio com os animais:** escolher músicos, ouvir a sequência viajar e brincar nas paradas.
- **Adivinhe as sombras:** copiar a sombra do bicho.
- **Músicas:** canção original com letra e modo de cantar (somente em português).
- **Bandinha:** 8 bichos sobem no palco e tocam juntos, sempre em harmonia.

## Controles
- **Desktop:** Mouse (ou Enter/Espaço nos botões)
- **Mobile:** Toque. A área dos adultos abre segurando o botão por cerca de 2 segundos.

## Início
Loader Kruuj completo, carregamento do jogo (2 s), botão Jogar (som e tela cheia), aviso de giro (celular em pé) e menu.

## Integração Plataforma
- Compatível com **KRUUJ SDK v1.0** (retrocompatível com PokiSDK).
- Ciclo de vida: `gameLoadingFinished` (após o loader), `gameplayStart` (ao entrar num modo), `gameplayStop` (ao voltar ao menu, pausar ou trocar de aba).
- Dentro do portal a tela cheia é do portal: o SDK desativa `requestFullscreen` em iframes.
