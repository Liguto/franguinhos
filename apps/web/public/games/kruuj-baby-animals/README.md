# Kruuj Animaizinhos e Sons

Fazendinha infantil (menores de 4 anos), sem pontuação, sem derrota e sem leitura obrigatória.

- **Versão:** 2.0.0
- **Orientação:** celular deitado (landscape). Em pé, aparece o aviso "gire o celular".
- **Idiomas:** português, inglês e espanhol (`?lang=pt|en|es`, ou idioma do SDK/navegador).

## Modos
1. **Fazendinha:** cenário com celeiro, lago, floresta e casinha. Tocar em qualquer bicho toca o som dele. Em cada lugar dá para dar comida (arrastar ou tocar) e limpar o cocô.
2. **Quem faz o som?:** toca um som e a criança escolhe entre 2 bichos. Errar só mostra o som do bicho tocado.
3. **Cadê o bichinho?:** esconde-esconde; depois de dois erros, o jogo dá uma dica.
4. **Festa dos bichos:** música, bichos que fazem som ao toque e balões com notas.

## Controles
Toque ou mouse. Botão de som (🔊/🔇) no canto superior direito; seta de voltar no canto esquerdo.

## Integração Kruuj SDK
`gameLoadingFinished` ao terminar o carregamento; `gameplayStart` ao entrar em qualquer modo; `gameplayStop` ao voltar ao menu e ao trocar de aba/esconder a página. O jogo funciona sem o SDK.
