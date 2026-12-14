# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e [SemVer](https://semver.org/lang/pt-BR/).

## [1.1.1] - 2026-12-14

### Corrigido
- Loja: a compra funcionava, mas a lista voltava ao topo sem aviso e parecia que nada tinha acontecido. Agora a lista mantém a posição, aparece o aviso "Desbloqueado!" com as moedas restantes, toca um som e o item comprado já fica equipado.
- Em celular no modo retrato, o gesto de arrastar no jogo rolava a página do portal e empurrava o botão de votar para fora da tela. A rolagem da página agora fica travada; só o painel de menu rola, quando tem conteúdo extra.

## [1.1.0] - 2026-12-14

### Adicionado
- Novo visual "A Última Batida": heróis, inimigos, chefe (O Silenciador), arena, efeitos, menus, cartas de melhoria e ícones desenhados por código.
- Personagem Kru, a coruja DJ, gratuita.
- Combo visual (Aquecendo, Pegou Fogo, Insano, O Drop) e trilha gerada em tempo real, com opção de desligar música, tremor e flashes.
- Modo visual leve automático em aparelhos lentos.
- Integração com o Kruuj SDK: carregamento concluído, início e parada da partida (pausa, fim, menu e troca de aba).

### Alterado
- Idioma inicial respeita `?lang=`, o SDK e o navegador quando não há preferência salva.
- Zona livre de 68px para o botão de saída do portal em telas de toque.

### Corrigido
- Controle por toque agora responde na tela inteira (antes, só na metade esquerda).
- Respostas de erro do SDK não geram mais rejeição sem tratamento.
- Tela de resultado com os cartões espremidos em uma coluna.

## [1.0.0]
- Versão base, com placeholders gráficos, antes do novo visual.
