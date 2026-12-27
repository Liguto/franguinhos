# Plano de Negócios — Kruuj

Atualizado em 27/12/2026. Substitui o plano anterior (Franguinhos Games).

## 1. Onde estamos

- Portal de jogos HTML5 no ar: kruuj.com.br (branch `siteoficial`) e kruuj-web.vercel.app (branch `main`).
- Catálogo com 46 jogos publicados (8 para bebês, 7 no Sênior Play).
- Equipe: o proprietário e o Claude.
- Script do AdSense carregado no portal e `ads.txt` publicado.
- **Anúncios dentro dos jogos ainda não geram receita:** no portal, `commercialBreak` só exibe campanha direta cadastrada (senão apenas espera) e `rewardedBreak` libera o prêmio sem exibir anúncio. Só 1 jogo (Hill Drive) chama essas pausas.

**A confirmar:** situação da conta AdSense (aprovada, em análise ou pendente) e números reais de acesso.

## 2. Modelo de receita, em ordem

| Fase | Fonte | Quando começa |
|---|---|---|
| 1 | AdSense em espaços do portal | Conta aprovada |
| 2 | Anúncios dentro dos jogos (Google H5 Games Ads: intervalo e recompensado) | Após inscrição e aceite do Google |
| 3 | Patrocínio direto (cota fixa por jogo ou categoria) | Com 3 meses de números reais |
| 4 | Jogo de marca (um jogo nosso com a identidade do anunciante) | Pode ser vendido antes, por projeto |

O H5 Games Ads é por inscrição e exige AdSense aprovado; o aceite não é garantido.

## 3. Quanto esperar (cenários, não previsão)

Receita = sessões ÷ 1.000 × RPM. Referências públicas para sites de jogos vão de cerca de US$ 0,40 a US$ 5 por mil páginas, em público majoritariamente dos EUA; para público brasileiro, planejar na parte baixa.

| Sessões por mês | RPM US$ 0,50 | RPM US$ 1 | RPM US$ 2 |
|---|---|---|---|
| 10 mil | US$ 5 | US$ 10 | US$ 20 |
| 100 mil | US$ 50 | US$ 100 | US$ 200 |
| 1 milhão | US$ 500 | US$ 1.000 | US$ 2.000 |

Conclusão: no começo o anúncio automático paga pouco. A receita que importa antes de centenas de milhares de sessões é patrocínio direto e jogo de marca.

Fontes: https://www.appadrevenue.com/guides/how-much-do-websites-earn e https://adsense.google.com/start/h5-games-ads/

## 4. Metas propostas (a confirmar pelo proprietário)

| Prazo | Sessões por mês | Entregas |
|---|---|---|
| Jan–Fev 2027 | medir a base | Domínio oficial atualizado, medição confiável, AdSense aprovado, inscrição no H5 Games Ads |
| Mar–Jun 2027 | 10 mil | Pausas de anúncio nos 10 jogos mais jogados, mídia kit de 1 página |
| Jul–Dez 2027 | 50 mil | Primeiro patrocinador pago e primeiro jogo de marca |

## 5. Como trazer gente

1. **Busca:** uma página por jogo com título e descrição do que a pessoa pesquisa ("sudoku para idosos", "jogo da cobrinha neon").
2. **Vídeos curtos:** 2 por semana com jogo real (os vídeos de prévia servem de matéria-prima).
3. **Compartilhar:** botão no fim da partida com o recorde e o link do jogo.
4. **Voltar:** missões, níveis e skins (já no Snake Neon, KruujIO e Keyboard Runner) nos jogos mais jogados.
5. **Distribuição:** testar publicação de 2 ou 3 jogos em Poki ou CrazyGames, como receita e vitrine. Ler exclusividade antes.

Não comprar tráfego enquanto a receita por sessão não for conhecida.

## 6. Anunciante direto

- **Quem abordar primeiro:** escolas, cursos, clínicas e comércios locais; marcas para famílias e para o público 60+.
- **O que vender:** selo de patrocínio por categoria, card na página inicial, jogo de marca.
- **O que mostrar:** sessões, tempo de jogo e jogos mais jogados, somente com dados reais medidos (nunca números de exemplo do painel).

## 7. Regras para público infantil (antes de vender ou ligar anúncios)

A Lei 15.211/2025 (ECA Digital), em vigor desde 17/03/2026, proíbe publicidade direcionada por perfilamento a crianças e adolescentes, restringe caixas de recompensa e trata de verificação de idade.

- Bebês: sem anúncios (já é a regra do portal).
- Demais jogos com público infantil: apenas anúncio contextual. **Conferir se a marcação atual no código (`tag_for_child_directed_treatment`) é de fato respeitada pelo AdSense.**
- Cohortes usadas nas campanhas diretas: revisar para não perfilar menores.
- Pedir revisão de um advogado antes da primeira venda.

## 8. Próximas ações

1. Promover a `main` para o kruuj.com.br.
2. Confirmar situação do AdSense e enviar a inscrição no H5 Games Ads.
3. Conferir a medição de acessos e anotar a base de 30 dias.
4. Ligar as pausas de anúncio no portal com a Ad Placement API.
5. Confirmar licenças de áudio e arte (Creative Claw, Gemini, sons do Snake Neon).
