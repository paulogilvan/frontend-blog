# Blog Fullstack

Frontend do blog. Lista posts, mostra cada um com respostas e, para quem está logado, permite criar, editar, apagar, curtir e responder.

A interface fala com uma API separada. O contrato está em [`docs/openapi.yaml`](docs/openapi.yaml).

## Requisitos

- Node.js
- A API rodando e acessível (no desenvolvimento, `http://localhost:3333`)

## Configuração

```bash
npm install
cp .env.example .env
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

O `.env` tem uma variável, lida só no servidor:

```bash
BACKEND_URL=http://localhost:3333
```

## Scripts

| Comando | O que faz |
|---------|-----------|
| `npm run dev` | Sobe o app em desenvolvimento |
| `npm run build` | Gera a build de produção |
| `npm run start` | Serve a build |

## Telas

| Caminho | Quem acessa | O que faz |
|---------|-------------|-----------|
| `/` | Todos | Lista os posts, com paginação em `?page=` |
| `/posts/[id]` | Todos | Mostra o post, a imagem e as respostas |
| `/posts/novo` | Logado | Publica um post com título e conteúdo |
| `/posts/[id]/editar` | Dono do post | Edita título e conteúdo e envia a imagem |
| `/login` | Visitante | Entra na conta |
| `/cadastro` | Visitante | Cria a conta e entra |

Na página do post, quem está logado curte e responde. O dono edita e apaga o post. O autor de uma resposta apaga a própria resposta. A imagem do post entra só na edição: JPEG, PNG ou WebP, até 5 MB. Enviar de novo substitui a anterior.

O cabeçalho mostra **Login** e **Cadastro** para quem está de fora. Para quem entrou, mostra **Criar post**, **Sair** e o primeiro nome.

## Sessão

Cadastro e login gravam o token num cookie httpOnly chamado `token`. **Sair** apaga esse cookie. A API não tem logout.

As chamadas HTTP ficam em `src/libs/api.ts` e só rodam no servidor. Imagens (`/uploads/...`) são pedidas direto na origem da API.
