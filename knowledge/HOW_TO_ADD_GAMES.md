# Guia Oficial: Como Adicionar Jogos Manualmente no Portal KRUUJ 🎮

Este guia documenta o procedimento padrão (SOP) para que desenvolvedores e colaboradores integrem novos jogos HTML5 diretamente no repositório do **Portal KRUUJ**, garantindo que o jogo apareça na vitrine, no banco de dados e funcione no celular e desktop.

---

## 🗺️ O Que Acontece nos Bastidores (Arquitetura)

Apenas jogar os arquivos dentro da pasta `apps/web/public/games/` **NÃO é suficiente** para o jogo aparecer no portal. O portal KRUUJ utiliza uma arquitetura Poki-grade de vitrine modular, sincronização automática de banco de dados (Supabase/PostgreSQL) e tela de carregamento integrada.

São necessários **4 passos obrigatórios**:
```text
[1. Arquivos Estáticos]       ---> [2. SDK e Loader]          ---> [3. Catálogo Frontend]      ---> [4. Catálogo Backend]
Salvar em /games/<slug>/           Injetar kruuj-sdk.js             Registrar no defaultGamesCatalog    Registrar no REAL_18_GAMES
com index.html na raiz             e kruuj-loader.js no <head>      em apps/web/src/App.tsx             em apps/api/src/catalogSync.ts
```

---

## 🛠️ Passo a Passo Detalhado

### 1. Criar a Pasta do Jogo com Slug Único
- Escolha um identificador único em minúsculas com hifens (ex: `kruuj-ninja-blade`).
- Crie o diretório em:
  `apps/web/public/games/<slug>/`
- O arquivo principal **DEVE se chamar obrigatoriamente `index.html`** e ficar na raiz dessa pasta.
- Todos os arquivos locais (imagens, sons, scripts JS) devem usar **caminhos relativos** (ex: `assets/som.mp3`, nunca `/som.mp3` ou caminhos absolutos do PC `C:\...`).
- ⚠️ **Atenção no Upload do GitHub Web:** Nunca crie tags de versão vazias no nome da pasta (ex: o erro recente que criou um arquivo `kruuj-snake-neon-0.0.0` solto na pasta de jogos).

---

### 2. Injetar o KruujSDK e o KruujLoader no `<head>` do Jogo
Abra o `index.html` do seu jogo e adicione no `<head>`:

```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
  <title>Nome do Jogo — KRUUJ Studio</title>
  
  <!-- SDK e Loader Oficiais KRUUJ -->
  <script src="/sdk/v1/kruuj-sdk.js"></script>
  <script src="/sdk/v1/kruuj-loader.js"></script>
</head>
```

#### Ciclo de Vida no JavaScript do Jogo:
No início do script do jogo:
```javascript
// 1. Inicializar o SDK
if (window.KruujSDK) {
  KruujSDK.init().catch(() => {});
}

// 2. Quando o jogo terminar de carregar os assets:
if (window.KruujSDK) {
  KruujSDK.gameLoadingFinished();
}

// 3. Ao iniciar uma partida ativa:
if (window.KruujSDK) {
  KruujSDK.gameplayStart();
}

// 4. Ao terminar a partida (Game Over / Vitória / Voltar ao Menu):
if (window.KruujSDK) {
  KruujSDK.gameplayStop();
}
```

---

### 3. Registrar o Jogo no Frontend (`apps/web/src/App.tsx`)
Abra o arquivo `apps/web/src/App.tsx`, localize o array `defaultGamesCatalog` (por volta da linha 1400) e adicione o objeto da ficha técnica do jogo:

```typescript
{
  id: '42', // Próximo ID sequencial
  slug: 'kruuj-ninja-blade',
  title: 'KRUUJ Ninja Blade',
  description: 'Corte alvos com precisão ninja e reflexos rápidos neste arcade de ação frenética!',
  category: 'Ação', // Opções: 'Arcade', 'Ação', 'Puzzle', 'Cartas', 'Casual', 'Sênior Play', 'Bebês'
  subcategories: ['Ninja', 'Espada', 'Reflexo', 'Arcade'],
  tags: ['ninja', 'espada', 'kruuj', 'acao', 'arcade'],
  ageRating: 'Livre', // 'Livre', '10+', '14+'
  bannerUrl: 'https://images.unsplash.com/...', // Ou imagem em /banners/kruuj-ninja-blade.jpg
  iconUrl: 'sword', // Ou imagem em /icons/kruuj-ninja-blade.png ou ícone lucide
  prefixUrl: '/games/kruuj-ninja-blade/',
  version: '1.0.0',
  controls: { mouse: true, teclado: true, toque: true, gamepad: false },
  orientation: 'both', // 'both' (adaptável), 'landscape' (horizontal), 'portrait' (vertical)
  statusTechnical: 'aprovado',
  statusEditorial: 'publicado',
  statusDoc: 'aprovado',
  author: 'KRUUJ Studio',
  licenseName: 'Proprietário'
}
```

*(Opcional)* Se quiser que o card seja em destaque duplo no Mosaico Bento Grid:
Localize a função `getTileClass` em `App.tsx`:
- `tile-2x2` para super tiles quadrados (4x área);
- `tile-2x1` para retângulos horizontais;
- `tile-1x1` padrão regular (quadrado padrão).

---

### 4. Registrar o Jogo no Backend (`apps/api/src/catalogSync.ts`)
Abra o arquivo `apps/api/src/catalogSync.ts`, localize o array `REAL_18_GAMES` (ou final da lista de jogos) e adicione o jogo para sincronização automática com o banco de dados Supabase PostgreSQL:

```typescript
{
  title: 'KRUUJ Ninja Blade',
  slug: 'kruuj-ninja-blade',
  description: 'Corte alvos com precisão ninja e reflexos rápidos neste arcade de ação frenética!',
  category: 'Ação',
  subcategories: 'Ninja,Espada,Reflexo,Arcade',
  tags: 'ninja,espada,kruuj,acao,arcade',
  ageRating: 'Livre',
  bannerUrl: 'https://images.unsplash.com/...',
  iconUrl: 'sword',
  prefixUrl: '/games/kruuj-ninja-blade/',
  version: '1.0.0',
  mouse: true,
  teclado: true,
  toque: true,
  gamepad: false,
  orientation: 'both',
  statusTechnical: 'aprovado',
  statusEditorial: 'publicado',
  statusDoc: 'aprovado',
  author: 'KRUUJ Studio',
  licenseName: 'Proprietário',
  contractNumber: 'CON-2026-059' // Próximo número sequencial
}
```

---

### 5. Validação Local de Build e Deploy
Sempre execute o comando de compilação na raiz do projeto antes de enviar:

```bash
npm run build
```
Se o terminal retornar `✓ built in ...` em todos os pacotes com **0 erros**, você pode comitar e subir:

```bash
git add .
git commit -m "feat(games): adiciona novo jogo kruuj-ninja-blade homologado"
$env:GIT_CONFIG_VALUE_0 = 'manager'; git push origin main
```
A **Vercel** atualizará o site automaticamente em menos de 1 minuto!
