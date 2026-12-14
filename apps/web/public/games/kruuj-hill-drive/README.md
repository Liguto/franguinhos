# KRUUJ Hill Drive

Jogo de corrida em morros com física 2D. Pilote carrinhos e motos no estilo carrinhos de coleção, com a coruja Kruuj ao volante. Vá o mais longe possível antes de o tempo acabar, supere desafios a cada 300 m e pule buracos. Na Corrida Maluca, dispute contra 6 bichinhos.

- **Versão:** 1.0.2
- **Gênero:** corrida / física / casual
- **Idioma:** Português (Brasil)
- **Orientação recomendada:** paisagem (horizontal). No celular em pé, o jogo pede para girar a tela.
- **Plataformas:** desktop (Chrome, Edge, Firefox, Safari) e celular (Android e iOS)
- **Arquivo de entrada:** `index.html` (arquivo único, sem dependências de build)

## Controles

| Ação | Computador | Celular |
|---|---|---|
| Acelerar | Seta → ou D | Tocar na metade direita da tela (pedal do acelerador) |
| Frear / ré | Seta ← ou A | Tocar na metade esquerda da tela (pedal do freio) |
| Girar no ar | ← / → durante o pulo | Pedais durante o pulo |
| Música e efeitos | Botões ♪ e 🔊 na parte de baixo da tela | Os mesmos botões |

## Modos de jogo

- **Distância:** percorra a pista antes de o tempo acabar. Os relógios dão tempo extra. A cada 300 m há um desafio (Rampa Gigante, Lombadas, Paredão, Vale, Saltos Duplos, Escadaria, Montanha-Russa e Salto do Abismo).
- **Corrida Maluca:** são 9 copas, uma por pista, contra 6 adversários sorteados entre 12 bichinhos. A velocidade dos adversários acompanha o nível do veículo do jogador. Vencer uma copa dá um chaveiro de troféu.

## Progressão

- **Jornada do Piloto:** 18 etapas. A distância feita em cada pista libera a próxima pista e os veículos.
- **Veículos:** 15 veículos. Depois de liberados, precisam ser comprados com moedas.
- **Melhorias e peças:** cada veículo tem as próprias melhorias (motor, suspensão, pneus, relógio e freio) e o próprio visual (pintura, adesivos, neon, rodas, aerofólio e saia).
- **Coleção:** 44 chaveiros, com raridade progressiva e exclusivos de cada pista. Até 3 podem ser pendurados em cada veículo.
- **Salvamento:** o progresso fica salvo localmente (`localStorage`, chave `kruuj_save6`). Os saves das versões antigas (`kruuj_save3`, `kruuj_save4` e `kruuj_save5`) são migrados automaticamente.

## Integração com o portal (Kruuj SDK)

- **Carregamento do SDK:** o jogo carrega `/sdk/v1/kruuj-sdk.js` do portal com `<script async>`. Fora do portal, o jogo funciona normalmente sem o SDK.
- **Eventos chamados:**
  - `gameLoadingFinished()`: quando a tela de carregamento termina.
  - `gameplayStart()`: ao iniciar uma corrida (modo Distância ou Corrida Maluca) e ao voltar para a aba durante a partida.
  - `gameplayStop()`: no fim da partida (capotou, caiu no buraco, acabou o tempo ou terminou a corrida) e ao trocar de aba.
  - `commercialBreak()`: só dentro do portal, entre uma partida e a próxima, ao clicar em Jogar ou Correr. O áudio é pausado durante o anúncio. Na primeira partida não há anúncio.
- **Proteção:** todas as chamadas são protegidas. Se o SDK não estiver disponível, o jogo funciona normalmente.

## Áudio

O jogo usa só Web Audio sintetizado em tempo real, sem arquivos de áudio. O som começa depois do primeiro toque ou clique do jogador. As 3 músicas tocam só nos menus. Os botões de música e de efeitos ficam sempre visíveis.

## Estrutura do pacote

```
kruuj-hill-drive/
├── index.html      # jogo completo (código, estilos e imagens embutidas)
├── README.md
├── CHANGELOG.md
└── LICENSES.md
```
