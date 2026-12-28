# KRUUJIDLE

RPG idle com gacha em pixel art. Sua equipe luta sozinha, você abre baús, equipa heróis e sobe de estágio.

## Controles
- Mouse ou toque: todos os botões e abas. Não há controles de teclado nem de gamepad.
- Orientação: paisagem ou retrato (a tela se adapta).

## Regras
- Tutorial jogável para jogadores novos (começa criando o personagem); pode ser refeito em Configurações.
- 10 classes, 7 raridades (Comum a Exótico) e 6 espaços de equipamento.
- 4 baús (Comum, Incomum, Raro, Exótico). Só o baú Exótico dá itens e heróis Exóticos, com pity.
- Recursos: ouro, cristais, fragmentos, materiais e chaves. Missões, coleção e loja.
- Progresso offline (limite ajustável), salvamento automático no aparelho.
- Perfil: nome e visual do jogador, que acompanha a equipe só como enfeite.
- Som: efeitos e música gerados por código, com liga/desliga e volume nas configurações.
- Mercado online entre jogadores: depende do serviço de dados da plataforma Claude. Fora dele, o jogo mostra aviso e o resto funciona normalmente.

## SDK
Usa `/sdk/v1/kruuj-sdk.js` (carregamento assíncrono): `gameLoadingFinished` ao abrir, `gameplayStart` ao jogar e `gameplayStop` ao trocar de aba ou sair. Funciona sem o SDK.
