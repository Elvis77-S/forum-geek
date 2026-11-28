# Corporação Cápsula

Projeto de extensão universitária: um fórum para o público geek (Marvel, DC,
Animes & Mangás, Quadrinhos e Games), com categorias temáticas, posts,
comentários, curtidas e **chat em tempo real por categoria** usando o
Realtime Database do Firebase.

Documentação completa: [PRD](docs/PRD.md) e [SDD](docs/SDD.md).

## Stack

React + Vite, Firebase (Auth + Realtime Database), deploy no Netlify.

## Rodando localmente

1. `npm install`
2. Crie um arquivo `.env.local` na raiz com as chaves do seu projeto Firebase:

   ```
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_DATABASE_URL=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_STORAGE_BUCKET=
   VITE_FIREBASE_MESSAGING_SENDER_ID=
   VITE_FIREBASE_APP_ID=
   ```

3. `npm run dev`
4. `npm test` — roda a suíte de testes (Vitest)

## Deploy

Publicado no Netlify: **https://forum-geek-ext.netlify.app**
