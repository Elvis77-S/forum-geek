# Fórum Geek MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a deployed MVP forum (categorias, posts, comentários, curtidas, chat em tempo real) para o prazo da extensão universitária.

**Architecture:** SPA React (Vite) falando direto com Firebase Auth + Realtime Database via SDK client-side; sem backend próprio; deploy estático no Netlify.

**Tech Stack:** React 18, Vite, react-router-dom, firebase (modular SDK v9+), Vitest + @testing-library/react for pure-logic tests, netlify-cli for deploy.

**Spec:** [docs/PRD.md](../../PRD.md), [docs/SDD.md](../../SDD.md)

## Global Constraints

- Banco de dados obrigatório: **Firebase Realtime Database** (não Firestore).
- Deploy obrigatório: **Netlify**.
- Categorias são uma lista fixa no código: `marvel`, `dc`, `animes`, `quadrinhos`, `geral` (ver SDD → Modelo de dados).
- Todas as rotas exceto `/login` exigem usuário autenticado (ver PRD → Anti-objetivos: sem persistência de sessão quebrada).
- **Estratégia de teste** (decisão do plano, dado o prazo curto): lógica pura (formatação de timestamp, ordenação, cálculo de toggle de curtida) ganha teste automatizado com Vitest. Componentes que dependem de listeners do Realtime Database são verificados manualmente (rodando `npm run dev` e checando no navegador, inclusive com 2 abas para o chat) — configurar o Firebase Emulator Suite não cabe no prazo e não está no escopo do SDD.
- Chaves do Firebase ficam em `.env.local` (git-ignored), lidas via `import.meta.env.VITE_*`.

## Review Focus

- Toggle de curtida clicado 2x rápido (duplo clique) no mesmo post → não deve contabilizar/descontabilizar errado (Task 7).
- Post, comentário ou mensagem de chat enviados com campo vazio/só espaços → não deve criar registro vazio (Tasks 4, 5, 6).
- Usuário acessa `/category/marvel` diretamente pela URL sem estar logado → deve redirecionar para `/login`, não quebrar (Task 3).
- Usuário desloga enquanto `ChatPanel`/feed têm listeners ativos → listeners devem ser removidos (sem leak, sem tentativa de escrita sem auth) (Tasks 2, 4, 5).
- Nome de exibição ou mensagem muito longos (sem quebra) → layout deve quebrar linha, não estourar (CSS `overflow-wrap: break-word` em todo lugar que exibe `authorName`/texto livre: Tasks 4, 5, 6).

---

### Task 1: Scaffold do projeto + integração Firebase

**Files:**
- Create: `package.json`, `vite.config.js`, `index.html`, `.gitignore`, `netlify.toml`
- Create: `src/main.jsx`, `src/App.jsx` (placeholder), `src/firebase.js`
- Create: `src/data/categories.js`
- Create: `.env.local` (não versionado — valores reais vindos do Firebase Console)
- Test: `src/data/categories.test.js`

**Interfaces:**
- Produces: `src/firebase.js` exporta `auth` (instância `Auth`) e `db` (instância `Database`), inicializados a partir de `import.meta.env.VITE_FIREBASE_*`.
- Produces: `src/data/categories.js` exporta `CATEGORIES: Array<{ id: string, name: string, color: string, icon: string }>` com exatamente os 5 ids: `marvel`, `dc`, `animes`, `quadrinhos`, `geral`.

- [ ] **Step 1: Criar `package.json` com as dependências**

```json
{
  "name": "forum-geek",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "firebase": "^11.0.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.26.0"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.5.0",
    "@testing-library/react": "^16.0.0",
    "@vitejs/plugin-react": "^4.3.0",
    "jsdom": "^25.0.0",
    "vite": "^5.4.0",
    "vitest": "^2.1.0"
  }
}
```

- [ ] **Step 2: Rodar `npm install`**

Run: `npm install`
Expected: instala sem erros, cria `node_modules/` e `package-lock.json`.

- [ ] **Step 3: Criar `vite.config.js`**

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: { environment: 'jsdom', globals: true },
})
```

- [ ] **Step 4: Criar `index.html`, `src/main.jsx` e `src/App.jsx` (placeholder)**

`index.html` carrega `/src/main.jsx` como module; `main.jsx` monta `<App />` em `#root` dentro de `<React.StrictMode>`. `App.jsx` por ora retorna `<h1>Fórum Geek</h1>` (será substituído na Task 3).

- [ ] **Step 5: Criar `.gitignore`**

```
node_modules
dist
.env.local
```

- [ ] **Step 6: Criar `.env.local` com a config real do Firebase**

Usar os valores que o usuário copiou do Firebase Console:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_DATABASE_URL=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

- [ ] **Step 7: Implementar `src/firebase.js`**

```js
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getDatabase } from 'firebase/database'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getDatabase(app)
```

- [ ] **Step 8: Escrever o teste de `categories`**

```js
import { describe, it, expect } from 'vitest'
import { CATEGORIES } from './categories'

describe('CATEGORIES', () => {
  it('contém exatamente os 5 ids esperados', () => {
    expect(CATEGORIES.map(c => c.id).sort()).toEqual(
      ['animes', 'dc', 'geral', 'marvel', 'quadrinhos']
    )
  })

  it('cada categoria tem name, color e icon definidos', () => {
    for (const c of CATEGORIES) {
      expect(c.name).toBeTruthy()
      expect(c.color).toBeTruthy()
      expect(c.icon).toBeTruthy()
    }
  })
})
```

- [ ] **Step 9: Rodar o teste e confirmar que falha (arquivo `categories.js` ainda não existe)**

Run: `npm test`
Expected: FAIL com "Cannot find module './categories'"

- [ ] **Step 10: Implementar `src/data/categories.js`**

Array fixo com os 5 objetos (`id`, `name`, `color`, `icon`) — nomes de exibição e ícones ficam a critério do implementador (ex: emojis 🦸/🦇/🎌/💥/🎮), mas os `id` devem ser exatamente `marvel`, `dc`, `animes`, `quadrinhos`, `geral`.

- [ ] **Step 11: Rodar o teste e confirmar que passa**

Run: `npm test`
Expected: PASS (2 testes)

- [ ] **Step 12: Criar `netlify.toml`**

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

- [ ] **Step 13: `git init` + primeiro commit**

```bash
git init
git add package.json vite.config.js index.html .gitignore netlify.toml src docs
git commit -m "chore: scaffold do projeto com Vite, React e Firebase"
```

---

### Task 2: Autenticação (contexto + telas de login/cadastro)

**Files:**
- Create: `src/context/AuthContext.jsx`
- Create: `src/routes/Login.jsx`
- Test: `src/context/AuthContext.test.jsx` (apenas para a parte pura, ver Step 2)

**Interfaces:**
- Consumes: `auth` e `db` de `src/firebase.js` (Task 1).
- Produces: hook `useAuth()` de `src/context/AuthContext.jsx` retornando `{ user, loading, signUp(email, password, displayName, avatar): Promise<void>, logIn(email, password): Promise<void>, logOut(): Promise<void> }`. `user` é o objeto `User` do Firebase Auth (ou `null`).
- Produces: componente `AuthProvider` que envolve a árvore da aplicação.
- Produces: componente `ProtectedRoute({ children })` em `AuthContext.jsx` — renderiza `children` se `user`, `<Navigate to="/login" />` se não (depois de `loading` terminar).
- Produces: registro em `users/<uid>` = `{ displayName, avatar, createdAt }` no Realtime Database (conforme SDD), gravado durante `signUp`.

- [ ] **Step 1: Escrever teste da função pura de validação de cadastro**

Extrair `isValidSignup(email, password, displayName)` (pura, exportada de `AuthContext.jsx`) que retorna `true` apenas se `email` tem `@`, `password.length >= 6` e `displayName.trim().length > 0`.

```js
import { describe, it, expect } from 'vitest'
import { isValidSignup } from './AuthContext'

describe('isValidSignup', () => {
  it('rejeita displayName vazio ou só espaços', () => {
    expect(isValidSignup('a@a.com', '123456', '   ')).toBe(false)
  })
  it('rejeita senha curta', () => {
    expect(isValidSignup('a@a.com', '123', 'Fulano')).toBe(false)
  })
  it('aceita dados válidos', () => {
    expect(isValidSignup('a@a.com', '123456', 'Fulano')).toBe(true)
  })
})
```

- [ ] **Step 2: Rodar teste, confirmar falha**

Run: `npm test`
Expected: FAIL com "Cannot find module './AuthContext'"

- [ ] **Step 3: Implementar `AuthContext.jsx`**

Usa `onAuthStateChanged`, `createUserWithEmailAndPassword` + `updateProfile` (para gravar `displayName`), `signInWithEmailAndPassword`, `signOut` do `firebase/auth`. Após criar o usuário, `signUp` também grava `set(ref(db, `users/${uid}`), { displayName, avatar, createdAt: Date.now() })` usando `db` de `src/firebase.js`. `signUp`/`logIn` lançam o erro do Firebase se `isValidSignup` falhar ou se a chamada ao Firebase rejeitar (o chamador trata o erro).

- [ ] **Step 4: Rodar teste, confirmar que passa**

Run: `npm test`
Expected: PASS

- [ ] **Step 5: Implementar `Login.jsx`**

Formulário com campos e-mail/senha (+ nome de exibição e um seletor de avatar — 5 a 6 emojis fixos pré-definidos no próprio componente — quando em modo "cadastro", alternável via botão); chama `logIn` ou `signUp(email, password, displayName, avatar)` de `useAuth()`; mostra mensagem de erro se a Promise rejeitar; em sucesso, navega para `/`.

- [ ] **Step 6: Verificação manual**

Run: `npm run dev`, abrir o navegador, criar uma conta nova, confirmar que após o cadastro é redirecionado e que `auth.currentUser` existe (checar no Firebase Console → Authentication → Users que o usuário aparece).
Expected: usuário aparece listado no console do Firebase.

- [ ] **Step 7: Commit**

```bash
git add src/context/AuthContext.jsx src/context/AuthContext.test.jsx src/routes/Login.jsx
git commit -m "feat: autenticação com e-mail/senha via Firebase Auth"
```

---

### Task 3: Roteamento + lista de categorias

**Files:**
- Modify: `src/App.jsx`
- Create: `src/routes/CategoryList.jsx`
- Create: `src/routes/CategoryPage.jsx` (placeholder — conteúdo real nas Tasks 4/5)

**Interfaces:**
- Consumes: `CATEGORIES` (Task 1), `useAuth()` e `ProtectedRoute` (Task 2).
- Produces: rotas `/login` (público), `/` → `CategoryList` (protegida), `/category/:categoryId` → `CategoryPage` (protegida). `CategoryPage` lê `categoryId` via `useParams()` e resolve o objeto da categoria em `CATEGORIES.find(c => c.id === categoryId)`.

- [ ] **Step 1: Implementar `App.jsx` com `BrowserRouter`**

Envolve tudo em `<AuthProvider>`; rotas via `react-router-dom`: `/login` renderiza `<Login />`; `/` e `/category/:categoryId` são envolvidas em `<ProtectedRoute>`.

- [ ] **Step 2: Implementar `CategoryList.jsx`**

Grid com um card por item de `CATEGORIES`, cada card é um `<Link to={`/category/${id}`}>`. Inclui botão de logout (`logOut()` de `useAuth()`).

- [ ] **Step 3: Implementar `CategoryPage.jsx` (placeholder)**

Mostra o nome da categoria resolvida via `useParams` e um link "← Voltar". Se `categoryId` não existir em `CATEGORIES`, mostra "Categoria não encontrada" (não quebra).

- [ ] **Step 4: Verificação manual**

Run: `npm run dev`. Deslogado, acessar `http://localhost:5173/category/marvel` diretamente na URL → deve redirecionar para `/login` (cobre o item 3 de Review Focus). Logado, navegar `/` → clicar num card → confirmar que chega em `/category/marvel` e mostra o nome certo. Testar também `/category/inexistente` → mostra "Categoria não encontrada".
Expected: os três comportamentos acima.

- [ ] **Step 5: Commit**

```bash
git add src/App.jsx src/routes/CategoryList.jsx src/routes/CategoryPage.jsx
git commit -m "feat: roteamento protegido e lista de categorias"
```

---

### Task 4: Chat em tempo real por categoria (requisito obrigatório do enunciado)

**Files:**
- Create: `src/components/Chat/ChatPanel.jsx`
- Create: `src/components/Chat/ChatMessage.jsx`
- Create: `src/utils/formatTime.js`
- Test: `src/utils/formatTime.test.js`
- Modify: `src/routes/CategoryPage.jsx` (monta `<ChatPanel categoryId={categoryId} />`)

**Interfaces:**
- Consumes: `db` (Task 1), `useAuth()` (Task 2), `categoryId` (prop, vindo da Task 3).
- Produces: `formatTimestamp(ms: number): string` (formato `HH:MM`, zero-padded) em `src/utils/formatTime.js`, reutilizado nas Tasks 5 e 6.
- Produces: estrutura no Realtime Database `chats/<categoryId>/<messageId>` = `{ authorId, authorName, text, createdAt }`, conforme SDD.

- [ ] **Step 1: Escrever teste de `formatTimestamp`**

```js
import { describe, it, expect } from 'vitest'
import { formatTimestamp } from './formatTime'

describe('formatTimestamp', () => {
  it('formata hora e minuto com zero à esquerda', () => {
    const ms = new Date(2026, 0, 1, 9, 5).getTime()
    expect(formatTimestamp(ms)).toBe('09:05')
  })
})
```

- [ ] **Step 2: Rodar teste, confirmar falha**

Run: `npm test`
Expected: FAIL com "Cannot find module './formatTime'"

- [ ] **Step 3: Implementar `formatTimestamp`**

Usa `Date` + `padStart(2, '0')` em horas e minutos locais.

- [ ] **Step 4: Rodar teste, confirmar que passa**

Run: `npm test`
Expected: PASS

- [ ] **Step 5: Implementar `ChatMessage.jsx`**

Componente puro de apresentação: props `{ authorName, text, createdAt, isOwnMessage }`; usa `formatTimestamp`; estiliza bolha alinhada à direita se `isOwnMessage`. Texto longo deve quebrar linha (`overflow-wrap: break-word` no CSS) — cobre o item 5 de Review Focus.

- [ ] **Step 6: Implementar `ChatPanel.jsx`**

Ao montar, assina `onChildAdded` em `query(ref(db, `chats/${categoryId}`), limitToLast(50))`, acumulando mensagens em estado local ordenadas por `createdAt`; **remove o listener no cleanup do `useEffect`** (cobre o item 4 de Review Focus — sem leak ao desmontar/trocar de categoria ou deslogar). Input + botão "Enviar": no submit, se `text.trim() === ''` não faz nada (cobre o item 2 de Review Focus); senão `push(ref(db, `chats/${categoryId}`), { authorId: user.uid, authorName: user.displayName, text: text.trim(), createdAt: Date.now() })` e limpa o input.

- [ ] **Step 7: Montar `ChatPanel` em `CategoryPage.jsx`**

- [ ] **Step 8: Verificação manual (requisito central do trabalho)**

Run: `npm run dev`. Abrir a mesma categoria em duas abas (ou duas contas), enviar mensagem numa aba e confirmar que aparece na outra **sem dar F5**. Tentar enviar mensagem vazia (só espaços) → não deve aparecer no chat nem no Firebase Console → Realtime Database.
Expected: mensagem aparece ao vivo na outra aba; mensagem vazia é ignorada.

- [ ] **Step 9: Commit**

```bash
git add src/components/Chat src/utils/formatTime.js src/utils/formatTime.test.js src/routes/CategoryPage.jsx
git commit -m "feat: chat em tempo real por categoria via Realtime Database"
```

---

### Task 5: Feed de posts (criar + listar)

**Files:**
- Create: `src/components/PostForm.jsx`
- Create: `src/components/PostCard.jsx`
- Create: `src/utils/sortByCreatedAtDesc.js`
- Test: `src/utils/sortByCreatedAtDesc.test.js`
- Modify: `src/routes/CategoryPage.jsx` (monta `PostForm` + lista de `PostCard`)

**Interfaces:**
- Consumes: `db`, `useAuth()`, `categoryId`, `formatTimestamp` (Task 4).
- Produces: `sortByCreatedAtDesc(items: Array<{ createdAt: number }>): Array` — função pura, não muta o array original.
- Produces: estrutura `posts/<categoryId>/<postId>` = `{ authorId, authorName, title, body, createdAt, likeCount }` no Realtime Database.
- Produces: `PostCard` recebe props `{ post, categoryId }`. `categoryId` é repassado pela Task 7 ao `LikeButton` (precisa saber em qual categoria atualizar `likeCount`); a Task 6 usa apenas `post.id`.

- [ ] **Step 1: Escrever teste de `sortByCreatedAtDesc`**

```js
import { describe, it, expect } from 'vitest'
import { sortByCreatedAtDesc } from './sortByCreatedAtDesc'

describe('sortByCreatedAtDesc', () => {
  it('ordena do mais recente para o mais antigo sem mutar o array original', () => {
    const input = [{ id: 'a', createdAt: 1 }, { id: 'b', createdAt: 3 }, { id: 'c', createdAt: 2 }]
    const result = sortByCreatedAtDesc(input)
    expect(result.map(i => i.id)).toEqual(['b', 'c', 'a'])
    expect(input.map(i => i.id)).toEqual(['a', 'b', 'c'])
  })
})
```

- [ ] **Step 2: Rodar teste, confirmar falha**

Run: `npm test`
Expected: FAIL com "Cannot find module './sortByCreatedAtDesc'"

- [ ] **Step 3: Implementar `sortByCreatedAtDesc`**

`[...items].sort((a, b) => b.createdAt - a.createdAt)`.

- [ ] **Step 4: Rodar teste, confirmar que passa**

Run: `npm test`
Expected: PASS

- [ ] **Step 5: Implementar `PostForm.jsx`**

Campos título + corpo. No submit: se `title.trim() === '' || body.trim() === ''`, não faz nada (cobre item 2 de Review Focus); senão `push(ref(db, `posts/${categoryId}`), { authorId, authorName, title: title.trim(), body: body.trim(), createdAt: Date.now(), likeCount: 0 })`, limpa os campos.

- [ ] **Step 6: Implementar `PostCard.jsx`**

Recebe `{ post, categoryId }` e mostra `title`, `body`, `authorName`, `formatTimestamp(createdAt)` com `overflow-wrap: break-word` no texto (cobre o item 5 de Review Focus). Botões de comentário e curtida são adicionados por `Modify` nas Tasks 6 e 7 — não criar placeholders aqui.

- [ ] **Step 7: Montar em `CategoryPage.jsx`**

`useEffect` assina `onValue` em `ref(db, `posts/${categoryId}`)`, transforma o objeto recebido em array (`Object.entries(data).map(([id, value]) => ({ id, ...value }))`), aplica `sortByCreatedAtDesc`, guarda em estado. **Remove o listener no cleanup.** Renderiza `<PostCard key={post.id} post={post} categoryId={categoryId} />` para cada item.

- [ ] **Step 8: Verificação manual**

Run: `npm run dev`. Criar um post, confirmar que aparece no topo da lista imediatamente. Tentar criar post com título vazio → não deve criar nada (checar Firebase Console).
Expected: post aparece ordenado corretamente; post vazio é ignorado.

- [ ] **Step 9: Commit**

```bash
git add src/components/PostForm.jsx src/components/PostCard.jsx src/utils/sortByCreatedAtDesc.js src/utils/sortByCreatedAtDesc.test.js src/routes/CategoryPage.jsx
git commit -m "feat: feed de posts por categoria"
```

---

### Task 6: Comentários

**Files:**
- Create: `src/components/CommentList.jsx`
- Create: `src/components/CommentForm.jsx`
- Modify: `src/components/PostCard.jsx` (adiciona expandir/colapsar comentários)

**Interfaces:**
- Consumes: `db`, `useAuth()`, `formatTimestamp` (Task 4), `post.id`.
- Produces: estrutura `comments/<postId>/<commentId>` = `{ authorId, authorName, body, createdAt }`.
- Produces: `PostCard` ganha estado interno `commentsOpen: boolean` e um botão "Comentários" que alterna a visibilidade de `<CommentList postId={post.id} />` + `<CommentForm postId={post.id} />`.

- [ ] **Step 1: Implementar `CommentForm.jsx`**

Campo de texto + botão "Comentar". No submit: se `body.trim() === ''`, não faz nada (cobre item 2 de Review Focus); senão `push(ref(db, `comments/${postId}`), { authorId, authorName, body: body.trim(), createdAt: Date.now() })`.

- [ ] **Step 2: Implementar `CommentList.jsx`**

`useEffect` assina `onValue` em `ref(db, `comments/${postId}`)`, converte para array, ordena por `createdAt` ascendente (cronológico), renderiza `authorName`, `body`, `formatTimestamp(createdAt)`. Remove listener no cleanup.

- [ ] **Step 3: Integrar em `PostCard.jsx`**

Botão "💬 Comentários" alterna `commentsOpen`; quando `true`, renderiza `CommentList` + `CommentForm`.

- [ ] **Step 4: Verificação manual**

Run: `npm run dev`. Abrir um post, comentar, confirmar que aparece na lista em ordem cronológica. Comentário vazio não deve ser criado.
Expected: comentário aparece; comentário vazio ignorado.

- [ ] **Step 5: Commit**

```bash
git add src/components/CommentList.jsx src/components/CommentForm.jsx src/components/PostCard.jsx
git commit -m "feat: comentários em posts"
```

---

### Task 7: Curtidas

**Files:**
- Create: `src/components/LikeButton.jsx`
- Create: `src/utils/computeLikeToggle.js`
- Test: `src/utils/computeLikeToggle.test.js`
- Modify: `src/components/PostCard.jsx` (monta `LikeButton`)

**Interfaces:**
- Consumes: `db`, `useAuth()`, `post.id`, `post.likeCount`, `categoryId`.
- Produces: `computeLikeToggle(isCurrentlyLiked: boolean, currentCount: number): { nextLiked: boolean, nextCount: number }` — pura, `nextCount` nunca fica negativo.
- Produces: estrutura `likes/<postId>/<uid> = true` (ou removido) no Realtime Database; `posts/<categoryId>/<postId>/likeCount` atualizado em conjunto.

- [ ] **Step 1: Escrever teste de `computeLikeToggle`**

```js
import { describe, it, expect } from 'vitest'
import { computeLikeToggle } from './computeLikeToggle'

describe('computeLikeToggle', () => {
  it('curtir incrementa e marca como curtido', () => {
    expect(computeLikeToggle(false, 2)).toEqual({ nextLiked: true, nextCount: 3 })
  })
  it('descurtir decrementa e desmarca', () => {
    expect(computeLikeToggle(true, 2)).toEqual({ nextLiked: false, nextCount: 1 })
  })
  it('nunca deixa a contagem negativa', () => {
    expect(computeLikeToggle(true, 0)).toEqual({ nextLiked: false, nextCount: 0 })
  })
})
```

- [ ] **Step 2: Rodar teste, confirmar falha**

Run: `npm test`
Expected: FAIL com "Cannot find module './computeLikeToggle'"

- [ ] **Step 3: Implementar `computeLikeToggle`**

`nextLiked = !isCurrentlyLiked`; `nextCount = Math.max(0, currentCount + (nextLiked ? 1 : -1))`.

- [ ] **Step 4: Rodar teste, confirmar que passa**

Run: `npm test`
Expected: PASS

- [ ] **Step 5: Implementar `LikeButton.jsx`**

Props: `{ postId, categoryId, initialLikeCount }`. Estado local `isLiked` inicializado lendo `likes/${postId}/${uid}` uma vez (`get`, não listener contínuo — simples e suficiente para o MVP). No clique: **desabilita o botão até a escrita no Firebase terminar** (cobre o item 1 de Review Focus — evita duplo clique disparar duas escritas concorrentes); calcula `{ nextLiked, nextCount }` via `computeLikeToggle`; escreve ambos os caminhos (`likes/${postId}/${uid}` e `posts/${categoryId}/${postId}/likeCount`) antes de reabilitar o botão.

- [ ] **Step 6: Integrar em `PostCard.jsx`**

`PostCard` renderiza `<LikeButton postId={post.id} categoryId={categoryId} initialLikeCount={post.likeCount} />`.

- [ ] **Step 7: Verificação manual**

Run: `npm run dev`. Curtir um post, confirmar contador sobe e botão muda de estado. Clicar duas vezes rapidamente → contador deve mudar só uma vez líquida (não pular 2). Descurtir → contador volta.
Expected: sem duplo-count; nunca negativo.

- [ ] **Step 8: Commit**

```bash
git add src/components/LikeButton.jsx src/utils/computeLikeToggle.js src/utils/computeLikeToggle.test.js src/components/PostCard.jsx
git commit -m "feat: curtidas em posts"
```

---

### Task 8: Regras de segurança, identidade visual e deploy final

**Files:**
- Create: regras do Realtime Database (aplicadas via Firebase Console, não é arquivo do repo — ver Step 1)
- Modify: `src/styles/*` (ou CSS modules ao lado de cada componente) — tema visual geek por categoria usando `CATEGORIES[].color`
- Modify: `README.md` (criar, com instruções de setup e link do deploy)

**Interfaces:**
- Não produz interface nova para outras tasks (é a última).

- [ ] **Step 1: Aplicar as regras do SDD no Firebase Console**

Ir em Realtime Database → aba "Regras", colar o JSON de regras definido em [docs/SDD.md](../../SDD.md) (seção "Regras de segurança"), publicar.
Expected: ao tentar ler/escrever deslogado (ex: via DevTools), a operação é negada.

- [ ] **Step 2: Aplicar cor/identidade de cada categoria na UI**

`CategoryPage` e os cards de `CategoryList` usam `category.color` (ex: como `border-left` ou header), dando identidade visual distinta por categoria (Marvel vermelho, DC azul, etc. — valores exatos a critério do implementador).

- [ ] **Step 3: Criar `README.md`**

Nome do projeto, como rodar localmente (`npm install`, `.env.local` com as chaves do Firebase, `npm run dev`), link do app publicado no Netlify.

- [ ] **Step 4: Build de produção**

Run: `npm run build`
Expected: gera `dist/` sem erros.

- [ ] **Step 5: Deploy via Netlify CLI**

Run: `npx netlify-cli deploy --prod` (primeira vez pode pedir `npx netlify-cli login` e `npx netlify-cli init` para linkar o site)
Expected: retorna uma URL pública `https://<site>.netlify.app`.

- [ ] **Step 6: Verificação final do critério de sucesso do PRD**

Acessar a URL do Netlify (não localhost) em duas abas/dispositivos diferentes, logados com duas contas, confirmar: criar conta, ver categorias, postar, comentar, curtir, e trocar mensagem em tempo real no chat de uma categoria.
Expected: todos os passos funcionam na versão publicada.

- [ ] **Step 7: Commit final e push**

```bash
git add README.md src
git commit -m "feat: identidade visual por categoria, regras de segurança e deploy"
git remote add origin <url-do-repo-github>
git push -u origin main
```
