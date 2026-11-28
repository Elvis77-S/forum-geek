# PRD — Corporação Cápsula (Projeto de Extensão)

## Contexto

Trabalho de extensão universitária. Entrega: link do repositório no GitHub +
aplicação publicada no Netlify. Prazo: 2026-11-28, 07:30.

Requisito obrigatório do enunciado: um sistema de chat usando o **Realtime
Database do Firebase**, dentro da opção "Fórum" (estilo Reddit/UOL/Stack
Overflow).

## Visão

Um fórum para público geek — animes, quadrinhos, Marvel, DC e cultura geek em
geral — organizado por categorias temáticas, com posts, comentários, curtidas
e uma sala de chat em tempo real por categoria. A referência de espírito é o
antigo Amino: comunidades temáticas com identidade visual própria e chat ao
vivo, mas sem reproduzir todas as features do app (sem comunidades
criadas pelo usuário, sem stories, sem sistema de níveis).

## Público-alvo

Fãs de cultura geek que quereriam discutir teorias, lançamentos e opiniões
por tema (ex: um espaço só de Marvel, outro só de DC, outro de Animes) e
trocar mensagens em tempo real com quem está no mesmo tema.

## Objetivo / problema que resolve

Fóruns genéricos (Reddit, etc.) misturam tudo num feed só e não têm chat ao
vivo por tema. Aqui cada categoria é ao mesmo tempo um mural de posts e uma
sala de chat.

## Escopo (MVP — o que entra)

1. **Autenticação**: cadastro/login com e-mail e senha (Firebase Auth).
   Perfil simples: nome de exibição + avatar (emoji/ícone escolhido, não
   upload de imagem, para não depender de Storage).
2. **Categorias fixas**: Marvel, DC, Animes & Mangás, Quadrinhos,
   Games & Geek Geral (lista fixa, definida no código — usuário não cria
   categoria nova).
3. **Feed de posts por categoria**: criar post (título + texto), listar
   posts da categoria mais recentes primeiro.
4. **Comentários**: comentar em um post, listar comentários em ordem
   cronológica.
5. **Curtidas**: curtir/descurtir um post (contador + toggle por usuário).
6. **Chat em tempo real por categoria**: uma sala de chat associada a cada
   categoria, usando Realtime Database, mensagens com autor + timestamp,
   atualização ao vivo (sem refresh).
7. **Navegação**: landing/login → lista de categorias → página da
   categoria (feed de posts + acesso ao chat da categoria).

## Fora do escopo (não entra nesta entrega)

- Upload de imagens/avatares customizados (Firebase Storage).
- Comunidades/categorias criadas por usuários.
- Moderação, denúncia de conteúdo, banimento.
- Notificações push.
- Busca textual.
- Edição/exclusão de posts e comentários (fica para uma iteração futura).
- Dark/light mode configurável (se sobrar tempo, é bônus, não requisito).

## Anti-objetivos

Isto seria um fracasso mesmo "funcionando":

- Chat que não atualiza em tempo real (ex: precisa dar F5) — é o requisito
  central do trabalho.
- Login obrigatório para tudo, mas sem persistência de sessão (usuário
  precisa logar de novo a cada F5).
- Interface genérica demais, sem nenhuma identidade visual geek (precisa
  parecer feito para esse público, não um CRUD acadêmico cru).

## Restrições

- Prazo real de desenvolvimento: menos de 24h a partir de agora.
- Banco obrigatório: Firebase Realtime Database (não Firestore).
- Deploy obrigatório: Netlify.
- Entrega múltipla permitida — dá para reenviar se achar algo depois do
  prazo inicial, mas o alvo é ter uma versão funcional publicada antes de
  07:30.

## Critério de sucesso

- App publicado no Netlify, acessível publicamente.
- Repositório público no GitHub com o código.
- Um usuário consegue: criar conta, ver categorias, entrar numa categoria,
  postar, comentar, curtir, e trocar mensagens em tempo real no chat daquela
  categoria com outro usuário/aba.
