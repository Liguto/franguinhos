# Changelog

Todas as mudanças relevantes do KRUUJ Hill Drive. O versionamento segue o [SemVer](https://semver.org/lang/pt-BR/).

## [1.0.2] - 2026-12-14

### Alterado
- **Kruuj SDK:** agora é carregado só do portal, com `<script async src="/sdk/v1/kruuj-sdk.js">`. Saiu a cópia local `kruuj-sdk.js` do pacote.

## [1.0.1] - 2026-12-09

### Corrigido
- **Travamento com buraco fora da tela:** o jogo travava quando um buraco ficava abaixo da borda da tela, por exemplo durante um pulo muito alto na Lua.

## [1.0.0] - 2026-12-03

Primeira versão publicada no portal Kruuj.

### Adicionado
- **Portal:** integração com o Kruuj SDK (`gameLoadingFinished`, `gameplayStart`, `gameplayStop` e `commercialBreak`, com o áudio pausado durante o anúncio).
- **Veículos:** 15 veículos no estilo carrinhos de coleção (11 carros e 4 motos), com física própria e som de motor por tipo.
- **Jornada do Piloto:** 18 etapas que liberam as pistas e os veículos por distância. Os veículos liberados precisam ser comprados.
- **Pistas:** 9 pistas (Colinas, Asfalto, Rally, Deserto, Neve, Praia, Cidade Neon, Lua com gravidade baixa e Vulcão). O terreno é sorteado a cada partida.
- **Desafios:** um desafio a cada 300 m, de 8 tipos, incluindo o Salto do Abismo.
- **Buracos:** buracos com rampa espalhados pela pista, desenhados como fendas no terreno.
- **Corrida Maluca:** 9 copas e 12 adversários bichinhos (6 sorteados por corrida), com velocidade ajustada ao veículo do jogador.
- **Personalização por veículo:** 18 pinturas, 15 adesivos, 8 neons que iluminam o chão, 7 rodas, 5 aerofólios (incluindo Asas de Fada) e saia lateral.
- **Melhorias por veículo:** motor, suspensão, pneus, relógio e freio.
- **Piloto:** a coruja Kruuj redesenhada, com 10 visuais (incluindo os de princesa).
- **Coleção:** 44 chaveiros (comuns, raros, épicos, lendários e de troféu), encontrados em bolhas surpresa. Até 3 podem ser pendurados por veículo.
- **Controles na tela:** teclas no computador e pedais no celular, quase transparentes.
- **Música:** 3 músicas sintetizadas que se revezam nos menus. Nas corridas, só efeitos sonoros.
- **Saves antigos:** os saves das versões de desenvolvimento são migrados automaticamente.

### Corrigido
- **Viewport:** agora impede zoom acidental no celular (`user-scalable=no`).
- **Troca de aba:** pausa o áudio e envia `gameplayStop` ao portal.
