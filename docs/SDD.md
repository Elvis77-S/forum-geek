# SDD — Especificação Técnica (Spec-Driven)

Spec técnica derivada do [PRD.md](./PRD.md). Define arquitetura, modelo de
dados, fluxos e fases de implementação.

## Approaches consideradas

| Opção | Descrição | Por que sim/não |
|---|---|---|
| **React + Vite + Firebase (RTDB + Auth) + Netlify** | SPA simples, build rápido, deploy estático no Netlify, listeners do RTDB dão tempo real "de graça" | **Escolhida.** Rápida de montar, sem backend próprio para manter, RTDB resolve o chat nativamente com `onValue`. |
| Next.js (App Router) | Mais recursos (SSR, rotas de API) | Descartada: Netlify + SSR de Next exige mais configuração (adapters), e o projeto não precisa de SSR — custo sem benefício dado o prazo. |
| HTML/CSS/JS puro (sem framework) | Zero build step | Descartada: sem componentização, o código de UI (feed, comentários, chat) vira repetição difícil de manter mesmo num MVP pequeno. |

Decisão: **React + Vite**, confirmada com o usuário.

## Arquitetura geral

```
Browser (React SPA)
   │
   ├─ Firebase Auth        → login/cadastro (email+senha)
   └─ Firebase Realtime DB → posts, comentários, curtidas, mensagens de chat
          (listeners em tempo real via onValue/onChildAdded)

Deploy estático → Netlify (build do Vite)
```

Sem backend próprio: toda regra de acesso vive nas **Realtime Database
Rules** do Firebase. O front fala direto com o Firebase via SDK client-side.

## Estrutura de pastas

```
/
├─ docs/
│  ├─ PRD.md
│  └─ SDD.md
├─ public/
├─ src/
│  ├─ firebase.js          # init do app Firebase (config via env vars)
│  ├─ main.jsx
│  ├─ App.jsx              # rotas
│  ├─ context/
│  │  └─ AuthContext.jsx   # usuário logado, loading, login/logout
│  ├─ routes/
│  │  ├─ Login.jsx
│  │  ├─ CategoryList.jsx
│  │  └─ CategoryPage.jsx  # feed de posts + botão/painel de chat
│  ├─ components/
│  │  ├─ PostCard.jsx
│  │  ├─ PostForm.jsx
│  │  ├─ CommentList.jsx
│  │  ├─ CommentForm.jsx
│  │  ├─ LikeButton.jsx
│  │  └─ Chat/
│  │     ├─ ChatPanel.jsx
│  │     ├─ ChatMessage.jsx
│  │     └─ ChatInput.jsx
│  ├─ data/
│  │  └─ categories.js     # lista fixa de categorias (id, nome, cor/ícone)
│  └─ styles/
├─ .env.local               # chaves do Firebase (git-ignored)
├─ index.html
├─ package.json
└─ vite.config.js
```

## Modelo de dados (Realtime Database)

Árvore JSON única. Categorias são uma lista fixa no código (`data/categories.js`),
não precisam existir no banco — os nós abaixo usam o `categoryId` fixo
(`marvel`, `dc`, `animes`, `quadrinhos`, `geral`) como chave.

```jsonc
{
  "users": {
    "<uid>": {
      "displayName": "string",
      "avatar": "string (emoji/id de ícone)",
      "createdAt": 1234567890
    }
  },

  "posts": {
    "<categoryId>": {
      "<postId>": {
        "authorId": "<uid>",
        "authorName": "string",
        "title": "string",
        "body": "string",
        "createdAt": 1234567890,
        "likeCount": 0
      }
    }
  },

  "likes": {
    "<postId>": {
      "<uid>": true
    }
  },

  "comments": {
    "<postId>": {
      "<commentId>": {
        "authorId": "<uid>",
        "authorName": "string",
        "body": "string",
        "createdAt": 1234567890
      }
    }
  },

  "chats": {
    "<categoryId>": {
      "<messageId>": {
        "authorId": "<uid>",
        "authorName": "string",
        "text": "string",
        "createdAt": 1234567890
      }
    }
  }
}
```

Notas:
- `likeCount` em `posts` é desnormalizado para listar rápido; a fonte da
  verdade do "quem curtiu" é `likes/<postId>/<uid>`. Toggle de curtida faz
  uma transação simples: escreve/remove em `likes` e incrementa/decrementa
  `likeCount` (duas escritas, aceitável para o escopo do MVP).
- Chat usa `push()` (chave cronológica) + listener `onChildAdded` limitado
  aos últimos N (ex: `limitToLast(50)`) para não carregar histórico infinito.
- Sem índice de categorias no banco: a lista de categorias é estática no
  front, o que simplifica e evita uma tela de "admin de categorias".

## Regras de segurança (Realtime Database Rules)

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "auth != null",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "posts": {
      "$category": {
        ".read": "auth != null",
        "$postId": {
          ".write": "auth != null && (!data.exists() || data.child('authorId').val() === auth.uid || (auth.uid === 'Qx8EeubYmWgOr9UriEX4dVIqtCa2' && !newData.exists()))",
          ".validate": "newData.child('authorId').val() === (data.exists() ? data.child('authorId').val() : auth.uid)",
          "title": {
            ".validate": "newData.isString() && newData.val().length > 0 && newData.val().length <= 200"
          },
          "body": {
            ".validate": "newData.isString() && newData.val().length <= 5000"
          },
          "likeCount": {
            ".write": "auth != null",
            ".validate": "newData.isNumber() && newData.val() >= 0"
          },
          "poll": {
            "options": {
              ".validate": "(!data.exists() && newData.child('0').exists() && newData.child('1').exists()) || (data.exists() && newData.val() === data.val())",
              "$i": {
                ".validate": "$i.matches(/^[0-3]$/) && newData.isString() && newData.val().length > 0 && newData.val().length <= 100"
              }
            }
          }
        }
      }
    },
    "pollVotes": {
      "$category": {
        "$postId": {
          ".read": "auth != null",
          "$uid": {
            ".write": "auth != null && auth.uid === $uid",
            ".validate": "newData.isNumber() && newData.val() >= 0 && root.child('posts/' + $category + '/' + $postId + '/poll/options/' + newData.val()).exists()"
          }
        }
      }
    },
    "comments": {
      "$postId": {
        ".read": "auth != null",
        "$commentId": {
          ".write": "auth != null && (!data.exists() || data.child('authorId').val() === auth.uid || (auth.uid === 'Qx8EeubYmWgOr9UriEX4dVIqtCa2' && !newData.exists()))",
          ".validate": "newData.child('authorId').val() === auth.uid",
          "body": {
            ".validate": "newData.isString() && newData.val().length <= 2000"
          }
        }
      }
    },
    "likes": {
      "$postId": {
        ".read": "auth != null",
        "$uid": {
          ".write": "auth != null && auth.uid === $uid"
        }
      }
    },
    "chats": {
      "$category": {
        ".read": "auth != null",
        "$messageId": {
          ".write": "auth != null && (!data.exists() || data.child('authorId').val() === auth.uid)",
          ".validate": "newData.child('authorId').val() === auth.uid"
        }
      }
    },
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
    },
    "notifications": {
      "$recipientUid": {
        ".read": "auth != null && auth.uid === $recipientUid",
        "$notifId": {
          ".write": "auth != null && ((!data.exists() && newData.child('actorId').val() === auth.uid && newData.child('actorId').val() !== $recipientUid) || (data.exists() && auth.uid === $recipientUid))",
          ".validate": "newData.child('type').exists() && newData.child('actorId').exists() && newData.child('actorName').exists() && newData.child('createdAt').exists() && newData.child('read').exists()",
          "actorId": {
            ".validate": "newData.val() === (data.exists() ? data.val() : auth.uid)"
          },
          "read": {
            ".validate": "newData.isBoolean()"
          }
        }
      }
    },
    "dms": {
      "$conversationId": {
        ".read": "auth != null && ($conversationId.beginsWith(auth.uid + '_') || $conversationId.endsWith('_' + auth.uid))",
        "messages": {
          "$messageId": {
            ".write": "auth != null && ($conversationId.beginsWith(auth.uid + '_') || $conversationId.endsWith('_' + auth.uid)) && (!data.exists() || data.child('senderId').val() === auth.uid)",
            ".validate": "newData.child('senderId').exists() && newData.child('text').exists() && newData.child('createdAt').exists() && newData.child('senderId').val() === (data.exists() ? data.child('senderId').val() : auth.uid)"
          }
        }
      }
    },
    "userConversations": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        "$conversationId": {
          ".write": "auth != null && ($conversationId.beginsWith(auth.uid + '_') || $conversationId.endsWith('_' + auth.uid))",
          ".validate": "newData.child('otherUid').exists() && newData.child('otherName').exists() && newData.child('otherAvatar').exists() && newData.child('lastMessage').exists() && newData.child('lastMessageAt').isNumber() && newData.child('lastMessage').isString()"
        }
      }
    },
    "favorites": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        "$postId": {
          ".write": "auth != null && auth.uid === $uid",
          ".validate": "newData.child('categoryId').exists() && newData.child('savedAt').exists() && newData.child('categoryId').isString() && newData.child('savedAt').isNumber()"
        }
      }
    },
    "reports": {
      ".read": "auth != null && auth.uid === 'Qx8EeubYmWgOr9UriEX4dVIqtCa2'",
      "$reportId": {
        ".write": "auth != null && ((!data.exists() && newData.child('reporterId').val() === auth.uid) || (data.exists() && auth.uid === 'Qx8EeubYmWgOr9UriEX4dVIqtCa2'))",
        ".validate": "newData.child('targetType').exists() && newData.child('postId').exists() && newData.child('categoryId').exists() && newData.child('reporterId').exists() && newData.child('reporterName').exists() && newData.child('reason').exists() && newData.child('createdAt').exists()"
      }
    }
  }
}
```

> **Revisão pós-review (2026-11-27):** a versão original destas regras tinha
> dois problemas encontrados na revisão final de código: (1) `likeCount` só
> podia ser alterado pelo próprio autor do post, o que impedia curtidas de
> qualquer outro usuário (quebrava o próprio requisito de curtidas); (2) o
> `.write` com `!data.exists()` permitia criar um post/comentário/mensagem
> com **qualquer** `authorId`, inclusive o de outra pessoa, por quem
> estivesse autenticado (forjável via DevTools). O `.validate` em cada nível
> corrige os dois: garante que `authorId` só pode ser o do próprio usuário
> na criação, e libera `likeCount` para qualquer usuário autenticado
> incrementar/decrementar.

Regra geral: exige autenticação para ler/escrever qualquer coisa; só o
autor de um registro pode criar/alterar o próprio registro. `likeCount`
em `posts` fica de fora dessa validação estrita por simplicidade (MVP) —
risco aceito, documentado abaixo.

> **V2 (2026-11-27):** adicionadas as regras de `reactions` (uma reação
> por usuário por post, só o próprio usuário escreve a própria) e
> `presence` (indicador de "quem está online" no chat, só o próprio
> usuário escreve a própria entrada). Nenhuma mudança nas regras de
> `posts`/`comments`/`chats`: editar e excluir pelo autor já eram
> permitidos pela regra existente.

> **V3 (2026-11-27):** adicionada a regra de `notifications` — qualquer
> usuário autenticado pode **criar** uma notificação na caixa de outra
> pessoa (ao curtir/reagir/comentar em um post dela), mas só o próprio
> destinatário pode lê-la, marcá-la como lida ou excluí-la. O campo
> `actorId` fica travado: uma vez criado, nem o destinatário pode trocar
> quem "fez" a notificação.

> **Mensagens diretas (2026-11-28):** `dms/<conversationId>` guarda as
> mensagens de uma conversa 1 a 1; `conversationId` é sempre os dois uids
> ordenados e unidos por `_` (ex: `abc_xyz`), o que permite checar
> participação sem precisar de um campo "membros" — a regra confere se
> `auth.uid` é o prefixo ou o sufixo do próprio id da conversa.
> `userConversations/<uid>/<conversationId>` é o índice que permite listar
> "minhas conversas" sem varrer `dms` inteiro; quem envia a mensagem
> escreve as duas entradas (a própria e a do destinatário) numa única
> atualização atômica — a regra permite isso porque, de novo, o
> `conversationId` já garante que só os dois participantes conseguem
> escrever ali. Risco aceito: a regra não valida se `otherName`/
> `otherAvatar`/`lastMessage` escritos na entrada do destinatário batem
> com o que realmente foi enviado — só corrompe a pré-visualização da
> caixa de entrada dele, nunca o histórico real de mensagens (que tem
> `senderId` travado).

> **V4 (2026-11-28):** adicionadas `favorites` (posts salvos, mesma
> regra self-keyed por uid de `likes`/`presence`) e `poll/votes` dentro de
> `posts/$category/$postId` (voto é o índice da opção escolhida; qualquer
> usuário autenticado pode escrever só o próprio voto — mesmo padrão já
> usado em `likeCount` — e a regra valida que o índice exista de fato
> entre as opções da enquete). Também adicionados tema claro/escuro,
> PWA, navegação mobile, acessibilidade, formatação rica em texto, link
> direto pra post e posts salvos — nenhum desses exige mudança nas
> regras do banco.
>
> **Denúncias e moderação (2026-11-28):** adicionado `reports` (qualquer
> usuário autenticado pode criar uma denúncia citando a si mesmo como
> `reporterId`; só a conta admin pode ler, descartar ou agir sobre
> denúncias existentes). As regras de `posts`/`comments` ganharam uma
> permissão adicional: a conta admin (uid fixo, hardcoded na regra e em
> `src/config/admin.js`) pode **excluir** (nunca editar) o post ou
> comentário de qualquer pessoa — `!newData.exists()` garante que essa
> permissão extra só vale para apagar, nunca para reescrever conteúdo
> alheio. Essa é uma capacidade nova e deliberada: a partir desta versão,
> a conta admin pode remover conteúdo de qualquer usuário do fórum.

> **Revisão pós-review da V4 (2026-11-28):** a revisão final encontrou um
> problema real em `poll/votes`: por estar aninhado dentro de
> `posts/$category/$postId`, a regra de escrita do próprio autor do post
> (que cobre o nó inteiro) cascateava e dava a ele acesso de escrita aos
> votos de todo mundo — ou seja, o autor de uma enquete conseguia forjar
> votos de outros usuários ou trocar o próprio voto à vontade. Correção:
> os votos saíram de dentro do post e viraram um caminho próprio,
> `pollVotes/<categoryId>/<postId>/<uid>`, com a mesma regra self-keyed
> já usada em `likes`/`reactions`/`presence` — ninguém, nem o autor,
> escreve o voto de outra pessoa. Também adicionada validação de formato
> nas opções da enquete (`poll/options`: 2 a 4 opções, cada uma string
> não vazia de até 100 caracteres, travada/imutável depois de criada) e
> de `title`/`body` em `posts` e `body` em `comments` (precisam ser
> string, com limite de tamanho) — isso impede que um valor malformado
> gravado via DevTools quebre a renderização do feed pra todo mundo.
>
> **Correção de sintaxe (2026-11-28):** o editor de regras do Firebase
> Console rejeitou duas construções do JSON acima: o operador `%`
> (módulo, usado para rejeitar votos fracionários) e
> `hasChildren(['0','1'])` com array literal. Substituí as duas por
> formas mais simples e amplamente testadas: `newData.child('0').exists()
> && newData.child('1').exists()` no lugar de `hasChildren([...])` (em
> todas as regras que usavam esse padrão — `poll/options`,
> `notifications`, `dms`, `userConversations`, `favorites`, `reports`), e
> removi a checagem de voto fracionário em `pollVotes`.
>
> **Segunda correção de sintaxe (2026-11-28):** o console também rejeitou
> `numChildren()` ("No such method/property"), usado em dois lugares: no
> limite de 4 opções da enquete (`poll/options`) e no bound check de
> `pollVotes`. Nenhum dos dois precisa de `numChildren()`: o limite de 4
> opções já é garantido pela regra de cada opção (`$i.matches(/^[0-3]$/)`
> só aceita as chaves 0 a 3, então uma 5ª opção nunca passa); e o bound
> check do voto virou `root.child('.../poll/options/' + newData.val()).exists()`
> — confere diretamente se aquele índice de opção existe, em vez de
> comparar com a contagem total. O JSON completo logo acima já reflete
> as duas correções.

## Fluxos principais

1. **Cadastro/login** → `AuthContext` ouve `onAuthStateChanged`; enquanto
   não autenticado, só a tela de Login é acessível.
2. **Lista de categorias** → grid estático (`data/categories.js`), cada
   card leva para `CategoryPage`.
3. **CategoryPage** → dois painéis: feed de posts (esquerda/topo) e chat
   (direita/baixo, colapsável em mobile). O feed lê `posts/<categoryId>`
   ordenado por `createdAt` desc; o chat lê `chats/<categoryId>` com
   `onChildAdded`.
4. **Criar post** → formulário simples, `push()` em `posts/<categoryId>`.
5. **Comentar** → abre post, lista `comments/<postId>`, `push()` novo
   comentário.
6. **Curtir** → toggle em `likes/<postId>/<uid>` + atualiza `likeCount`.
7. **Chat** → input envia `push()` em `chats/<categoryId>`; lista reordena
   sozinha via listener, sem reload.

## Fases de implementação (ordem pensada para o prazo curto)

1. **Fase 0 — Setup**: Vite + React, Firebase project, `.env`, deploy
   "hello world" no Netlify já funcionando (garante que o pipeline de
   entrega funciona cedo).
2. **Fase 1 — Auth + navegação**: login/cadastro, `AuthContext`, lista de
   categorias.
3. **Fase 2 — Chat** (requisito obrigatório do enunciado, prioridade
   máxima): `ChatPanel` funcional dentro de `CategoryPage`.
4. **Fase 3 — Posts + comentários + curtidas**: feed, criação, comentários,
   like toggle.
5. **Fase 4 — Identidade visual geek**: tema, cores por categoria, polish.
6. **Fase 5 — Deploy final + verificação manual** do critério de sucesso do
   PRD (duas abas/usuários trocando mensagem em tempo real).

Cada fase termina com o app no estado "deployável" — se o tempo acabar
antes da Fase 4 terminar, Fases 0-2 já cumprem o requisito central (chat
com Realtime Database) e o resto do forum existe em versão mínima.

## Riscos e mitigação

- **Risco**: `likeCount` desnormalizado pode dessincronizar sob escrita
  concorrente. *Mitigação*: aceito para o MVP; volume de uso real
  (trabalho acadêmico) é baixo.
- **Risco**: chaves do Firebase expostas no front. *Mitigação*: é esperado
  para apps client-side do Firebase — a segurança real vem das Database
  Rules, não do sigilo da config.
- **Risco**: falta de tempo. *Mitigação*: ordem de fases acima garante que
  o requisito obrigatório (chat) é entregue antes de qualquer polish.
