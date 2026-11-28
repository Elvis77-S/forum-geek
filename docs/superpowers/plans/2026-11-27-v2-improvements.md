# Corporação Cápsula V2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the 8 chosen V2 improvements (4 visual, 4 functional) on top of the already-deployed MVP, under the new "Corporação Cápsula" brand.

**Architecture:** Same as the MVP — React SPA talking directly to Firebase Auth + Realtime Database, no backend. This round adds two new RTDB top-level paths (`reactions`, `presence`), a new route (`/profile/:uid`), and a shared `TopBar` component; no new libraries.

**Tech Stack:** React 18, Vite, react-router-dom, firebase (modular SDK v11), Vitest.

**Spec:** [docs/superpowers/specs/2026-11-27-v2-improvements-design.md](../specs/2026-11-27-v2-improvements-design.md) (visual design plan, data model, rules, builder-check rulings). Builds on [docs/PRD.md](../../PRD.md) and [docs/SDD.md](../../SDD.md).

## Global Constraints

- Brand palette/tokens from the design doc: `--bg #071a21`, `--bg-panel #0d262f`, `--bg-elevated #123540`, `--cyan #22d3ee`, `--gold #e3a23d`, `--text #e9f6f8`, `--text-muted #7fa3ab`. Two type families: **Space Grotesk** (brand/headings/buttons/labels) and **Inter** (body copy — post/comment/chat text).
- Category banners use a hex-pattern tint of `CATEGORIES[].color`, never third-party character art (copyright — design doc's own ruling).
- **Testing strategy** (continues the MVP's established rule): pure logic gets a Vitest test. Components wired to Firebase listeners or to the DOM (presence, reactions' live counts via listener, chat/posts/comments loading states) are verified manually (`npm run dev` + browser) — no Firebase Emulator Suite in this project. If the browser automation tool is unavailable mid-session (it dropped once during the MVP build), ledger the deferral and verify via `npm run build` instead, same as the MVP's precedent.
- Edit/delete of posts and comments needs **no RTDB rules change**: the existing `.write`/`.validate` on `$postId`/`$commentId` already allow the author to update or remove their own node, and the `authorId`-immutability `.validate` already permits editing other fields. Only `reactions` and `presence` are new paths needing new rules (below).
- New RTDB rules to add (user applies by hand in the Firebase Console, same convention as the MVP — no `firebase.json` in this repo):
  ```jsonc
  "reactions": {
    "$postId": {
      ".read": "auth != null",
      "$uid": {
        ".write": "auth != null && auth.uid === $uid",
        ".validate": "newData.isString()"
      }
    }
  },
  "presence": {
    "$category": {
      ".read": "auth != null",
      "$uid": {
        ".write": "auth != null && auth.uid === $uid"
      }
    }
  }
  ```
- Presence must be removed both via `onDisconnect().remove()` (abrupt disconnect) **and** an explicit `remove()` in the component's cleanup (tab navigation within the SPA never fires `onDisconnect`) — builder-check ruling, see design doc.

## Review Focus

- Editing a post or comment to empty/whitespace-only text must be rejected the same way creation is (Task 6).
- Edit/delete controls must not render for a post/comment the logged-in user doesn't own, even though the RTDB rules already deny the write server-side (defense in depth) (Task 6).
- A category with zero chat messages must resolve its `loading` flag to the empty state, not stay on the skeleton forever — `onChildAdded` never fires for an empty node, so loading needs a one-time read to resolve (Task 5).
- Presence must disappear when navigating to a different category or back to the category list inside the SPA, not just on tab close (Task 8).
- Visiting `/profile/:uid` for a user with no posts in any category must show an empty state, not a blank or broken page (Task 9).

---

### Task 1: Visual foundation — tokens, fonts, pulse and hex-pattern primitives

**Files:**
- Modify: `src/styles/index.css`

**Interfaces:**
- Produces CSS custom properties: `--cyan`, `--gold` (renaming/aligning the MVP's `--accent`/`--accent-gold` to these names used throughout the design doc — keep both names as aliases if simpler: `--accent: var(--cyan)` is fine, no need to rewrite every existing usage).
- Produces reusable classes: `.pulse-rings` (container with 2-3 `::before`/`::after`-driven expanding rings, `@keyframes pulse-ring`) and `.hex-pattern` (repeating-hexagon background via a tiled SVG `background-image` data URI, tinted via `background-color` + `mix-blend-mode` or a CSS `mask`, parameterized by whatever text/inline `style` color is applied to the element using it).
- Produces `@import` for Space Grotesk (Google Fonts) alongside the existing Poppins import — replace Poppins with Space Grotesk as the brand/heading font; add Inter for body text. Both via the same `@import url(...)` pattern already in the file.

- [ ] **Step 1: Update the font imports and base typography**

Replace the existing `@import url('...family=Poppins...')` line with one importing both `Space Grotesk:wght@500;700` and `Inter:wght@400;500`. Set `:root { font-family: 'Inter', system-ui, sans-serif; }` as the body default, and add a `.brand-font { font-family: 'Space Grotesk', sans-serif; }` utility class for headings/buttons/labels. Apply `.brand-font` to the existing `button`, `h1` selectors and anywhere brand voice currently relies on the old Poppins import.

- [ ] **Step 2: Add `.pulse-rings` and its keyframes**

```css
.pulse-rings {
  position: relative;
  display: inline-flex;
}
.pulse-rings::before,
.pulse-rings::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px solid var(--cyan);
  animation: pulse-ring 3s ease-out infinite;
}
.pulse-rings::after {
  animation-delay: 1.5s;
  border-color: var(--gold);
}
@keyframes pulse-ring {
  0% { transform: scale(1); opacity: 0.6; }
  100% { transform: scale(1.8); opacity: 0; }
}
```

- [ ] **Step 3: Add `.hex-pattern`**

A tiled background using a small inline SVG hexagon outline as a `background-image: url("data:image/svg+xml,...")`, repeated (`background-repeat: repeat`), at low opacity, layered via `background-blend-mode: overlay` (or a second pseudo-element) over a solid `background-color` set per-use via inline `style={{ backgroundColor: category.color }}`. Exact SVG path is the implementer's call — a simple hexagon outline, stroke-only, is enough.

- [ ] **Step 4: Verify the stylesheet builds**

Run: `npm run build`
Expected: builds without errors; no automated test for CSS-only changes (per Global Constraints testing strategy).

- [ ] **Step 5: Commit**

```bash
git add src/styles/index.css
git commit -m "feat(visual): tokens, fonts e primitivas de pulso/hexágono"
```

---

### Task 2: Login hero redesign

**Files:**
- Modify: `src/routes/Login.jsx`
- Modify: `src/styles/index.css`

**Interfaces:**
- Consumes `.pulse-rings` and `.brand-font` from Task 1.
- No new exports; `Login` keeps its existing `useAuth()`-based behavior untouched, only the JSX/markup around the existing form changes.

- [ ] **Step 1: Restructure `Login.jsx`'s markup into a hero + form**

Wrap the existing `<img className="brand-logo" .../>` in a `<div className="hero-pulse pulse-rings">`; add a one-line tagline below the `<h1>Corporação Cápsula</h1>` (copy is the implementer's call — short, active voice, e.g. "O hub de quem vive o universo geek"); keep the existing form and mode-toggle exactly as they are, just visually separated (`<div className="login-form-section">` wrapping the form).

- [ ] **Step 2: Style the hero section in `index.css`**

Add `.hero-pulse` (sizes the logo + ring container, centers it), `.login-hero` (vertical spacing between logo, title, tagline), `.login-tagline` (muted, smaller than the title, `.brand-font` off — taglines are body voice, not brand voice). Give `.login-page` more vertical breathing room than the MVP's cramped version.

- [ ] **Step 3: Verify the stylesheet and markup build**

Run: `npm run build`
Expected: builds without errors.

- [ ] **Step 4: Manual verification**

Run: `npm run dev`, open `/login`.
Expected: the logo has a visible, slow, continuous pulse (two rings, cyan and gold, staggered); the page doesn't feel like a cramped centered card anymore; the form below still works (can still submit login/signup) — if the browser tool is unavailable, ledger the deferral and rely on Step 3's build instead.

- [ ] **Step 5: Commit**

```bash
git add src/routes/Login.jsx src/styles/index.css
git commit -m "feat(visual): hero animado na tela de login"
```

---

### Task 3: Shared TopBar

**Files:**
- Create: `src/components/TopBar.jsx`
- Modify: `src/routes/CategoryList.jsx` (remove its own inline header, use `TopBar`)
- Modify: `src/routes/CategoryPage.jsx` (add `TopBar` above the existing content)
- Modify: `src/styles/index.css`

**Interfaces:**
- Produces `TopBar({ showBack }: { showBack?: boolean })`: renders the small brand mark (`/logo.png`, `.brand-logo-small`), the logged-in user's `avatar` + `user.displayName` (from `useAuth()`), a "Sair" button (`logOut()`), and — when `showBack` is true — a "← Categorias" `Link` to `/`.
- Consumes `useAuth()` (`user`, `avatar`, `logOut`) from Task-MVP's `AuthContext`.

- [ ] **Step 1: Implement `TopBar.jsx`**

```jsx
export default function TopBar({ showBack }) { /* ... */ }
```
Props: `showBack` (optional boolean, default falsy). Layout: brand mark + (if `showBack`) back link on the left, avatar + name + "Sair" on the right. No new CSS classes beyond what Task 1's `.brand-font`/tokens already provide plus a `.topbar` container class (flex row, space-between, bottom border using a `linear-gradient(90deg, var(--cyan), var(--gold))` 1-2px line — ties back to the design doc's "thin gradient line" idea for the topbar).

- [ ] **Step 2: Replace `CategoryList.jsx`'s inline `<header>` with `<TopBar />`**

Remove the old `brand-row`/`h1`/logout-button markup that Task "rebrand" added; `CategoryList` now renders `<TopBar />` followed by the category grid.

- [ ] **Step 3: Mount `<TopBar showBack />` at the top of `CategoryPage.jsx`**

This also resolves the earlier-deferred minor from the MVP review ("no logout button on CategoryPage").

- [ ] **Step 4: Verify build**

Run: `npm run build`
Expected: builds without errors.

- [ ] **Step 5: Manual verification**

Run: `npm run dev`. Confirm the topbar appears identically (avatar, name, sair) on both `/` and any `/category/:id`, and that "← Categorias" only shows on the category page. If the browser tool is unavailable, ledger the deferral.

- [ ] **Step 6: Commit**

```bash
git add src/components/TopBar.jsx src/routes/CategoryList.jsx src/routes/CategoryPage.jsx src/styles/index.css
git commit -m "feat: barra superior compartilhada com perfil do usuário"
```

---

### Task 4: Category identity banners

**Files:**
- Modify: `src/routes/CategoryList.jsx` (category cards get the hex-pattern tint)
- Modify: `src/routes/CategoryPage.jsx` (header banner strip above the title)
- Modify: `src/styles/index.css`

**Interfaces:**
- Consumes `.hex-pattern` from Task 1 and `category.color` (existing `CATEGORIES` data, unchanged).

- [ ] **Step 1: Apply `.hex-pattern` to `.category-card` in `CategoryList.jsx`**

Each card already sets `style={{ borderColor: category.color }}`; add `style={{ borderColor: category.color, backgroundColor: category.color }}` is too strong (would make the whole card solid) — instead keep the card's existing dark panel background and add a second absolutely-positioned child `<span className="hex-pattern" style={{ color: category.color }} />` behind the icon/name (the implementer decides exact stacking via `position: relative` on the card and `position: absolute; inset: 0; z-index: 0` on the pattern span, with icon/name at `z-index: 1`).

- [ ] **Step 2: Add a header banner strip to `CategoryPage.jsx`**

A `<div className="category-banner hex-pattern" style={{ color: category.color }} />` placed above the existing `<h1>`, short fixed height (e.g. 80-100px), giving each category page a distinct identity band without touching real artwork.

- [ ] **Step 3: Style `.category-banner` and adjust `.category-card` for the layered pattern in `index.css`**

- [ ] **Step 4: Verify build**

Run: `npm run build`
Expected: builds without errors.

- [ ] **Step 5: Manual verification**

Run: `npm run dev`. Confirm all 5 category cards show a visibly different hex-pattern tint matching their own color, and that text/icons stay legible over the pattern (adjust pattern opacity if not). If the browser tool is unavailable, ledger the deferral.

- [ ] **Step 6: Commit**

```bash
git add src/routes/CategoryList.jsx src/routes/CategoryPage.jsx src/styles/index.css
git commit -m "feat(visual): identidade hexagonal por categoria"
```

---

### Task 5: Loading and empty states

**Files:**
- Modify: `src/routes/CategoryPage.jsx` (posts)
- Modify: `src/components/CommentList.jsx` (comments)
- Modify: `src/components/Chat/ChatPanel.jsx` (messages)
- Modify: `src/styles/index.css` (skeleton shimmer)

**Interfaces:**
- No new exports; each component gains an internal `loading` boolean, `true` until the first snapshot/read resolves.

- [ ] **Step 1: Add `postsLoading` to `CategoryPage.jsx`**

`useState(true)`; the existing `onValue(postsRef, ...)` callback already fires on first attach even for an empty node — set `postsLoading` to `false` as the first line of that callback (before computing `list`). Render: while `postsLoading`, show 2-3 `.post-skeleton` placeholder blocks instead of the feed; once loaded, if `posts.length === 0` show "Nenhum post ainda. Seja o primeiro a postar!"; otherwise the existing `posts.map(...)`.

- [ ] **Step 2: Add `loading` to `CommentList.jsx`**

Same pattern: its existing `onValue` already fires on an empty node, so set `loading` to `false` there too. Empty message: "Nenhum comentário ainda."

- [ ] **Step 3: Add `loading` to `ChatPanel.jsx` — needs a one-time read, not just `onChildAdded`**

`onChildAdded` never fires for an empty `chats/<categoryId>` node, so `loading` would never resolve from it alone (this is the Review Focus item for this task). In the same `useEffect` that sets up the `onChildAdded` subscription, also call `get(chatQuery)` once and set `loading` to `false` in its `.then()`, independent of whether it had data. Empty message once `!loading && messages.length === 0`: "Nenhuma mensagem ainda. Comece a conversa!"

- [ ] **Step 4: Add `.post-skeleton` / `.chat-skeleton` shimmer styles to `index.css`**

A simple `background: linear-gradient(...); animation: shimmer 1.5s infinite;` block, reused by all three loading states via a shared class name (e.g. `.skeleton-block`).

- [ ] **Step 5: Verify build**

Run: `npm run build`
Expected: builds without errors.

- [ ] **Step 6: Manual verification — covers this task's Review Focus item**

Run: `npm run dev`. Open a category whose chat has zero messages (or a brand-new category-like test account) and confirm the chat panel shows the empty-state message, not a permanent skeleton. Open a category with zero posts and confirm the same for the feed. If the browser tool is unavailable, ledger the deferral.

- [ ] **Step 7: Commit**

```bash
git add src/routes/CategoryPage.jsx src/components/CommentList.jsx src/components/Chat/ChatPanel.jsx src/styles/index.css
git commit -m "feat: estados de carregamento e vazio no feed, comentários e chat"
```

---

### Task 6: Edit and delete own posts and comments

**Files:**
- Modify: `src/components/PostCard.jsx`
- Modify: `src/components/CommentList.jsx`

**Interfaces:**
- Consumes `useAuth()` (`user`) in both, to compare `post.authorId`/`comment.authorId` against `user.uid`.
- No RTDB rule changes needed (Global Constraints).

- [ ] **Step 1: Add edit/delete controls to `PostCard.jsx`, visible only when `post.authorId === user.uid`**

New local state `isEditing` (boolean), `editTitle`/`editBody` (seeded from `post.title`/`post.body` when entering edit mode). "Editar" button toggles `isEditing`; while editing, title/body render as inputs instead of text, with "Salvar" and "Cancelar" buttons. "Salvar": if `editTitle.trim() === '' || editBody.trim() === ''` do nothing (same empty-guard pattern as creation — Review Focus item); otherwise `update(ref(db, \`posts/${categoryId}/${post.id}\`), { title: editTitle.trim(), body: editBody.trim() })`, then exit edit mode. "Excluir" button: `window.confirm('Excluir este post?')`, and if confirmed, `remove(ref(db, \`posts/${categoryId}/${post.id}\`))`.

- [ ] **Step 2: Same pattern for each comment in `CommentList.jsx`, visible only when `comment.authorId === user.uid`**

Comment item gains its own `isEditing` local state (per-item, e.g. via a small nested component or a `Set`/object keyed by comment id held in `CommentList`'s state — implementer's call, either works). Edit writes `update(ref(db, \`comments/${postId}/${comment.id}\`), { body: editBody.trim() })` with the same empty-guard; delete writes `remove(ref(db, \`comments/${postId}/${comment.id}\`))` behind the same `window.confirm` pattern.

- [ ] **Step 3: Verify build**

Run: `npm run build`
Expected: builds without errors.

- [ ] **Step 4: Manual verification — covers this task's two Review Focus items**

Run: `npm run dev`. On your own post: edit title to empty and confirm "Salvar" does nothing; edit to real text and confirm it updates; delete and confirm it disappears from the feed. On a post/comment made by a *different* account (use the two test accounts from the MVP's final check), confirm no edit/delete controls render at all. If the browser tool is unavailable, ledger the deferral.

- [ ] **Step 5: Commit**

```bash
git add src/components/PostCard.jsx src/components/CommentList.jsx
git commit -m "feat: editar e excluir posts e comentários próprios"
```

---

### Task 7: Emoji reactions

**Files:**
- Create: `src/utils/aggregateReactions.js`
- Test: `src/utils/aggregateReactions.test.js`
- Create: `src/components/ReactionBar.jsx`
- Modify: `src/components/PostCard.jsx` (mount `ReactionBar` next to `LikeButton`)

**Interfaces:**
- Produces `aggregateReactions(reactionsByUid: Record<string, string>): Record<string, number>` — pure, counts how many uids chose each emoji value. Empty/undefined input returns `{}`.
- Produces `ReactionBar({ postId }: { postId: string })`: consumes `db`, `useAuth()` (`user`). Fixed emoji set `['🔥', '😂', '😮']` (the design doc's choice). Listens `onValue(ref(db, \`reactions/${postId}\`))`, computes counts via `aggregateReactions`, and the current user's own reaction (`data[user.uid]`, possibly `undefined`). Clicking an emoji: if it's already the user's current reaction, `remove(ref(db, \`reactions/${postId}/${user.uid}\`))` (toggle off); otherwise `set(ref(db, \`reactions/${postId}/${user.uid}\`), emoji)` (overwrite — one reaction per user per post, swappable, per the design doc).

- [ ] **Step 1: Write the failing test for `aggregateReactions`**

```js
import { describe, it, expect } from 'vitest'
import { aggregateReactions } from './aggregateReactions'

describe('aggregateReactions', () => {
  it('conta quantos usuários escolheram cada emoji', () => {
    const result = aggregateReactions({ u1: '🔥', u2: '🔥', u3: '😂' })
    expect(result).toEqual({ '🔥': 2, '😂': 1 })
  })

  it('retorna objeto vazio quando não há reações', () => {
    expect(aggregateReactions(undefined)).toEqual({})
    expect(aggregateReactions({})).toEqual({})
  })
})
```

- [ ] **Step 2: Run test, confirm it fails**

Run: `npm test`
Expected: FAIL with "Cannot find module './aggregateReactions'"

- [ ] **Step 3: Implement `aggregateReactions`**

Iterate `Object.values(reactionsByUid || {})`, tally into a plain object, return it.

- [ ] **Step 4: Run test, confirm it passes**

Run: `npm test`
Expected: PASS

- [ ] **Step 5: Implement `ReactionBar.jsx`**

As described in Interfaces above. Render each of the 3 emojis as a small button showing `emoji` + its count (from `aggregateReactions(data)[emoji] || 0`); highlight (e.g. a border or background using `var(--cyan)`) whichever one equals the user's current reaction.

- [ ] **Step 6: Mount `<ReactionBar postId={post.id} />` in `PostCard.jsx`, next to the existing `<LikeButton>`**

- [ ] **Step 7: Verify full suite and build**

Run: `npm test && npm run build`
Expected: all tests pass (including the 2 new ones); build succeeds.

- [ ] **Step 8: Manual verification**

Run: `npm run dev`. React to a post with one emoji, confirm the count increments and the button highlights; click a different emoji, confirm the first one's count decrements and the new one increments; click the active one again, confirm it toggles off. If the browser tool is unavailable, ledger the deferral.

- [ ] **Step 9: Commit**

```bash
git add src/utils/aggregateReactions.js src/utils/aggregateReactions.test.js src/components/ReactionBar.jsx src/components/PostCard.jsx
git commit -m "feat: reações com emoji nos posts"
```

---

### Task 8: Online presence in chat

**Files:**
- Create: `src/components/Chat/PresenceList.jsx`
- Modify: `src/components/Chat/ChatPanel.jsx` (mount `PresenceList`)
- Modify: `src/styles/index.css` (presence pulse dot, reusing Task 1's pulse keyframe at a smaller scale)

**Interfaces:**
- Produces `PresenceList({ categoryId }: { categoryId: string })`: consumes `db`, `useAuth()` (`user`, `avatar`). On mount (and whenever `categoryId` changes): writes its own presence via `set(ref(db, \`presence/${categoryId}/${user.uid}\`), { displayName: user.displayName, avatar })`; registers `onDisconnect(ref(db, \`presence/${categoryId}/${user.uid}\`)).remove()` for the abrupt-disconnect case; **and** the `useEffect`'s own cleanup function calls `remove(ref(db, \`presence/${categoryId}/${user.uid}\`))` directly (covers in-SPA navigation — this task's Review Focus item, per the builder-check ruling). Listens `onValue(ref(db, \`presence/${categoryId}\`))` to render "X online" + the list of `displayName`s (excluding or including self — implementer's call; including self with a "(você)" suffix is simplest and avoids an off-by-one count).

- [ ] **Step 1: Implement `PresenceList.jsx`**

As described in Interfaces. Use a small pulsing cyan dot (new CSS class, e.g. `.presence-dot`, reusing the `pulse-ring` keyframe from Task 1 scaled down to ~8px) next to the "X online" count.

- [ ] **Step 2: Mount `<PresenceList categoryId={categoryId} />` inside `ChatPanel.jsx`**, above the messages list.

- [ ] **Step 3: Add `.presence-dot`/`.presence-list` styles to `index.css`**

- [ ] **Step 4: Verify build**

Run: `npm run build`
Expected: builds without errors.

- [ ] **Step 5: Manual verification — covers this task's Review Focus item**

Run: `npm run dev`. Open a category's chat (confirm you appear in the online list). Navigate to a *different* category's chat **without closing the tab** and confirm you no longer appear in the first category's online list (only the new one) — this is the exact bug the builder check flagged (`onDisconnect` alone doesn't cover SPA navigation). If the browser tool is unavailable, ledger the deferral.

- [ ] **Step 6: Commit**

```bash
git add src/components/Chat/PresenceList.jsx src/components/Chat/ChatPanel.jsx src/styles/index.css
git commit -m "feat: indicador de presença online no chat"
```

---

### Task 9: User profile page, author links, security rules, and final deploy

**Files:**
- Create: `src/routes/ProfilePage.jsx`
- Create: `src/utils/collectUserPosts.js`
- Test: `src/utils/collectUserPosts.test.js`
- Modify: `src/App.jsx` (add `/profile/:uid` route)
- Modify: `src/components/PostCard.jsx`, `src/components/CommentList.jsx`, `src/components/Chat/ChatMessage.jsx` (author name/avatar becomes a `Link` to `/profile/<authorId>`)
- Modify: `src/components/Chat/ChatPanel.jsx` (pass `authorId` through to `ChatMessage`, which doesn't receive it today)
- Modify: `docs/SDD.md` (formalize the `reactions`/`presence` rules already drafted in the design doc into the SDD's own "Regras de segurança" section, same as the MVP's post-review rules update)
- Modify: `README.md` (deploy link stays the same; no change expected unless the implementer finds one needed)

**Interfaces:**
- Consumes `CATEGORIES` (existing), `sortByCreatedAtDesc` (existing, from the MVP).
- Produces `collectUserPosts(postsByCategory: Array<{ categoryId: string, posts: Array<{ id, createdAt, ... }> }>, uid: string): Array<{ id, categoryId, createdAt, ... }>` — pure: flattens, filters by `authorId === uid`, sorts via `sortByCreatedAtDesc`, does not mutate inputs.
- Produces route `/profile/:uid` → `ProfilePage`, reading `uid` via `useParams()`.

- [ ] **Step 1: Write the failing test for `collectUserPosts`**

```js
import { describe, it, expect } from 'vitest'
import { collectUserPosts } from './collectUserPosts'

describe('collectUserPosts', () => {
  it('filtra por authorId, junta categorias e ordena do mais recente', () => {
    const postsByCategory = [
      { categoryId: 'marvel', posts: [
        { id: 'p1', authorId: 'u1', createdAt: 1 },
        { id: 'p2', authorId: 'u2', createdAt: 5 },
      ]},
      { categoryId: 'dc', posts: [
        { id: 'p3', authorId: 'u1', createdAt: 3 },
      ]},
    ]
    const result = collectUserPosts(postsByCategory, 'u1')
    expect(result.map(p => p.id)).toEqual(['p3', 'p1'])
    expect(result[0].categoryId).toBe('dc')
  })

  it('retorna array vazio quando o usuário não tem posts', () => {
    expect(collectUserPosts([{ categoryId: 'marvel', posts: [] }], 'u1')).toEqual([])
  })
})
```

- [ ] **Step 2: Run test, confirm it fails**

Run: `npm test`
Expected: FAIL with "Cannot find module './collectUserPosts'"

- [ ] **Step 3: Implement `collectUserPosts`**

Flatten with `postsByCategory.flatMap(({ categoryId, posts }) => posts.filter(p => p.authorId === uid).map(p => ({ ...p, categoryId })))`, then `sortByCreatedAtDesc(...)` (imported from `../utils/sortByCreatedAtDesc`, already in the codebase).

- [ ] **Step 4: Run test, confirm it passes**

Run: `npm test`
Expected: PASS

- [ ] **Step 5: Implement `ProfilePage.jsx`**

On mount: `get(ref(db, \`users/${uid}\`))` once for `{ displayName, avatar, createdAt }`; for each of the 5 fixed `CATEGORIES`, `onValue(ref(db, \`posts/${category.id}\`))` accumulating into a `postsByCategory` state array (same shape `collectUserPosts` expects); derive `userPosts = collectUserPosts(postsByCategory, uid)`. Render the profile header (avatar, displayName, "membro desde" from `createdAt` — reuse `formatTimestamp` or a plain date string, implementer's call) and the list of `userPosts` (title + category name + link to that post's category page). If `userPosts.length === 0` (after all 5 listeners have reported at least once), show "Ainda não postou nada por aqui." (this task's Review Focus item).

- [ ] **Step 6: Add the route in `App.jsx`**

`<Route path="/profile/:uid" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />`

- [ ] **Step 7: Make author name/avatar a link in `PostCard.jsx`, `CommentList.jsx`, and `ChatMessage.jsx`**

Wrap the existing `{post.authorAvatar} {post.authorName}` (and the comment/chat equivalents) in `<Link to={\`/profile/${post.authorId}\`}>...</Link>` (comment/chat messages need `authorId` passed through as a prop where it isn't already — `ChatMessage` currently doesn't receive `authorId`; add it as a prop from `ChatPanel`'s mapping).

- [ ] **Step 8: Formalize the `reactions`/`presence` rules into `docs/SDD.md`**

Add them to the existing rules JSON block in the SDD's "Regras de segurança" section (same block already updated with the post-MVP-review fixes), so the file stays the single source of truth for the full ruleset.

- [ ] **Step 9: Run full test suite and build**

Run: `npm test && npm run build`
Expected: all tests pass; build succeeds.

- [ ] **Step 10: Manual verification — covers this task's Review Focus item**

Run: `npm run dev`. Click an author's name on a post, comment, and chat message; confirm each navigates to `/profile/<their-uid>` and shows their posts. Visit the profile of an account that has never posted and confirm the empty-state message, not a blank page. If the browser tool is unavailable, ledger the deferral.

- [ ] **Step 11: Ask the user to paste the full updated rules JSON (from `docs/SDD.md`) into the Firebase Console**

This is a user action, not a code step — same pattern as the MVP's Task 8.

- [ ] **Step 12: Deploy**

Run: `npx netlify-cli deploy --build --prod`
Expected: returns a live Production URL.

- [ ] **Step 13: Commit and push**

```bash
git add src/routes/ProfilePage.jsx src/utils/collectUserPosts.js src/utils/collectUserPosts.test.js src/App.jsx src/components/PostCard.jsx src/components/CommentList.jsx src/components/Chat/ChatMessage.jsx src/components/Chat/ChatPanel.jsx docs/SDD.md
git commit -m "feat: página de perfil, links de autor e regras finais de reações/presença"
git push
```
