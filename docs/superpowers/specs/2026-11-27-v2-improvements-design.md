# Design — Corporação Cápsula V2 (visual + funcionalidades)

## Intenção e porquê

O MVP (fórum + chat em tempo real) já está no ar e cumpre o requisito do
trabalho. Esta rodada é uma melhoria pós-entrega: deixar o produto com cara
de fórum de verdade (editável, reativo, com presença social) e um visual
condizente com a marca "Corporação Cápsula" recém-definida, em vez do tema
genérico que serviu para o MVP.

## Escopo (as 8 melhorias escolhidas)

**Visual**
1. Hero animado na tela de login (logo pulsando, tagline, fundo com padrão
   de circuito/hexágono da marca).
2. Cards de categoria com banner temático (gradiente + padrão geométrico na
   cor da categoria — **não** arte de personagens; ver Restrições).
3. Estados de carregamento (skeleton) e estados vazios ("seja o primeiro a
   postar") onde hoje a tela só fica em branco.
4. Barra superior fixa com avatar + nome do usuário logado, visível em
   todas as páginas autenticadas (hoje só existe botão de sair, e só na
   lista de categorias).

**Funcionalidades**
5. Editar e excluir os próprios posts e comentários.
6. Reações com emoji (além da curtida ❤️ já existente): 🔥 😂 😮, uma por
   usuário por post, trocável.
7. Indicador de "quem está online" no chat de cada categoria (presença em
   tempo real).
8. Página de perfil (`/profile/:uid`): nome, avatar, data de entrada, e
   lista dos posts da pessoa em todas as categorias. Acessível clicando no
   nome/avatar de qualquer autor (post, comentário ou mensagem de chat).

## Fora do escopo desta rodada

- Upload de imagem real para posts/avatar (ainda exige Firebase Storage,
  não pedido agora).
- Mensagens diretas entre usuários.
- Comunidades/categorias criadas por usuário.
- Edição do próprio perfil (trocar avatar/nome depois de criado).

## Restrições

- **Direito autoral**: os banners de categoria usam gradiente + padrão
  geométrico na cor de marca de cada categoria (já definida em
  `CATEGORIES[].color`), nunca arte ou logos oficiais da Marvel/DC — o site
  é público, e usar propriedade intelectual de terceiros seria um risco
  real. Esta é uma decisão minha, documentada aqui.
- Mantém Firebase Realtime Database como único banco (consistente com o
  resto do projeto) e React + Vite como stack.
- Reações e presença são estruturas novas no banco; não alteram o modelo
  de curtidas (`likes`/`likeCount`) já corrigido na revisão anterior.

## Modelo de dados — adições

```jsonc
// uma reação por usuário por post (trocável)
"reactions": {
  "<postId>": {
    "<uid>": "🔥" // ou "😂", "😮"
  }
}

// presença: existe só enquanto a aba do chat daquela categoria está aberta
"presence": {
  "<categoryId>": {
    "<uid>": { "displayName": "...", "avatar": "..." }
  }
}
```

`postsByAuthor` **não** é criado: a página de perfil busca os posts do
usuário lendo as 5 categorias fixas (`CATEGORIES`) e filtrando por
`authorId` no cliente — lista fixa e pequena, sem necessidade de índice
denormalizado.

## Regras de segurança — adições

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

Edição/exclusão de posts e comentários **não precisa de mudança de
regras**: a regra atual de `$postId`/`$commentId` já permite
escrita/remoção pelo próprio autor (`data.child('authorId').val() ===
auth.uid`), e o `.validate` de `authorId` imutável já impede que a edição
troque o autor.

## Componentes novos/alterados

- `src/components/TopBar.jsx` (novo): avatar + nome + sair; montado em
  `CategoryList` e `CategoryPage`.
- `src/components/CategoryBanner` → na prática, CSS aplicado direto no
  `.category-card`/`.category-page h1` (sem componente novo).
- `src/components/ReactionBar.jsx` (novo): linha de emojis com contagem,
  ao lado do `LikeButton` em `PostCard`.
- `src/components/Chat/PresenceList.jsx` (novo): lista "X online" dentro
  do `ChatPanel`.
- `src/routes/ProfilePage.jsx` (novo): rota `/profile/:uid`.
- `PostCard.jsx`: ganha modo de edição inline (toggle) e botão excluir
  (com confirmação simples via `window.confirm`); autor/avatar viram link
  para `/profile/<uid>`.
- `CommentList.jsx`: mesmo padrão de editar/excluir por item; autor vira
  link.
- `ChatMessage.jsx`: autor vira link para o perfil.
- Estados de loading/vazio: `CategoryPage` (posts), `ChatPanel`
  (mensagens) e `CommentList` ganham uma flag `loading` (hoje inferem
  "vazio" só por array vazio, sem diferenciar de "ainda carregando').

## Decisões do builder check

- **Presença ao navegar entre categorias (não só ao fechar a aba):** como
  é uma SPA, trocar de `/category/marvel` para `/category/dc` desmonta o
  `ChatPanel` sem fechar a aba nem derrubar a conexão — `onDisconnect()`
  sozinho não cobre esse caso, e o usuário ficaria "online" em todas as
  categorias que já visitou na sessão. O componente que grava presença
  deve chamar `remove()` explicitamente no cleanup do `useEffect` (ao
  desmontar ou trocar `categoryId`), **além** de registrar
  `onDisconnect().remove()` para o caso de queda abrupta de conexão.
- **Como as regras novas são aplicadas:** este projeto nunca teve
  `firebase.json`/`database.rules.json` versionado — as regras sempre
  foram coladas manualmente no Firebase Console (inclusive a correção da
  revisão anterior). Mantém-se essa convenção nesta rodada: as regras de
  `reactions`/`presence` vão para o SDD.md e o usuário as cola no console,
  sem introduzir Firebase CLI/deploy automatizado agora.

## Plano de design visual

O briefing da marca (hexágono + núcleo-losango pulsante, tipografia
geométrica, azul-petróleo/ciano/dourado) já é específico — a direção é
seguir ele à risca, não reinterpretar para um visual genérico.

**Cor** (tokens, estendendo o que já existe no MVP):
- `--bg` `#071a21` (petróleo profundo, fundo)
- `--bg-panel` `#0d262f` / `--bg-elevated` `#123540` (superfícies)
- `--cyan` `#22d3ee` (pulso primário — ações, links, presença)
- `--gold` `#e3a23d` (pulso secundário — destaque raro, não em tudo)
- `--text` `#e9f6f8` / `--text-muted` `#7fa3ab`

**Tipografia**: duas famílias, papéis distintos — **Space Grotesk**
(geométrica, técnica, com personalidade de "circuito") para marca,
títulos, botões e labels; um sans neutro de alta legibilidade (Inter/
system-ui) para corpo de posts/comentários/chat, onde o que importa é
ler rápido, não a personalidade da marca.

**Layout — hero do login**: em vez do card centralizado atual (logo
pequena + título + formulário apertado), um hero de verdade: a logo
losango-pulsante ganha anéis de pulso animados ao redor (SVG inline,
cor ciano→dourado, um único movimento contínuo e sutil — não vários
elementos piscando), com uma frase de propósito curta abaixo do nome da
marca. O formulário vem depois, mais respirado.

```
┌─────────────────────────────┐
│        (anéis de pulso)      │
│         [losango]            │
│   CORPORAÇÃO CÁPSULA         │
│   "o hub de ideias geeks"    │
│                               │
│   [formulário de login]      │
└─────────────────────────────┘
```

**Layout — identidade de categoria**: banners não usam arte de
personagem (ver Restrições) — usam um padrão hexagonal sutil (o mesmo
hexágono da marca, repetido em grade, baixa opacidade) tingido na cor
própria de cada categoria. Isso faz as 5 categorias parecerem variações
de **um** sistema, não 5 banners desconectados.

**Layout — presença online**: em vez de uma bolinha verde genérica, o
indicador de "online" usa um pulso (anel se expandindo e sumindo) na
cor ciano — o mesmo motivo visual do hero, reaproveitado em miniatura.

**Princípios**:
- O motivo hexágono+pulso se repete em escalas diferentes (hero,
  identidade de categoria, indicador de presença) — um sistema, não
  elementos soltos.
- Um único momento de movimento orquestrado (o pulso do hero); o resto
  da interface fica quieto e funcional — sem fade-in em cada card, sem
  hover-transition em tudo.
- Cards de post/comentário continuam simples e sóbrios (foco em leitura);
  a ousadia visual fica concentrada no hero e na identidade de
  categoria, não espalhada em todo elemento da tela.
- Sem eyebrows em CAIXA ALTA, sem "→" em botões, sem marcadores
  numerados (nada aqui é uma sequência de passos).

## Riscos aceitos

- `window.confirm` para excluir é simples e não combina com o visual, mas
  evita gastar tempo num modal customizado nesta rodada — aceito.
- Presença via `set` + `onDisconnect().remove()` é o padrão oficial do
  Realtime Database, mas não é 100% instantâneo em queda de rede abrupta
  (apenas ao fechar aba/navegador limpo) — aceitável para o escopo.
- Perfil busca posts varrendo as 5 categorias fixas no cliente; não escala
  além desse número fixo de categorias, o que é o caso atual e não deve
  mudar nesta fase.
