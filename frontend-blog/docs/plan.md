# Plano: telas e endpoints

Base da API: `http://localhost:3333`.

Rotas JSON ficam em `/api`. Imagens ficam fora desse prefixo, em `/uploads`.
`imageUrl` e `avatarUrl` vêm como caminho (`/uploads/posts/<uuid>.webp`,
`/uploads/avatars/<uuid>.webp`). O `<img>` usa a origem da API, não a do Next.

Sessão: cadastro e login devolvem `token` (64 hex) e `user`. O cliente guarda o
token e envia `Authorization: Bearer <token>`. Cada login gera um token novo e
invalida o anterior. Não existe endpoint de logout: sair é apagar o token no
cliente.

Erros de `/api` usam `{ "error": { "code", "message", "details"? } }`.
`details` só vem em validação (`path` + `message`).

| HTTP | `code` | Quando |
|------|--------|--------|
| 400 | `VALIDATION_ERROR` | Body, params ou query inválidos |
| 401 | `UNAUTHORIZED` | Token ausente ou inválido, ou login recusado |
| 403 | `FORBIDDEN` | Autenticado, sem posse do recurso |
| 404 | `NOT_FOUND` | Recurso inexistente |
| 409 | `CONFLICT` | E-mail já cadastrado |
| 500 | `INTERNAL_ERROR` | Falha inesperada |

---

## Header

Presente em todas as telas. Os botões de navegação não chamam a API.
O estado logado / deslogado depende da sessão.

| Estado | UI | Endpoint |
|--------|----|----------|
| Sem token | Botões Login e Cadastro | nenhum |
| Com token | Botões Criar post e Sair | `GET /api/me` para confirmar a sessão |
| Sair | Descarta o token local | nenhum |

`GET /api/me` (auth) devolve `{ id, name, email, avatarUrl, createdAt }`.
`401` significa token inválido: tratar como deslogado e limpar o token.
Sem essa chamada, um token guardado só falha quando alguma rota protegida responde `401`.

O avatar do header, se for exibido, usa `avatarUrl` dessa resposta
(`GET /uploads/avatars/<uuid>.webp`).

---

## Página inicial

Lista pública de posts. O header `Authorization` é ignorado: a lista não traz
`likedByMe` nem as replies.

| Uso | Endpoint | Auth |
|-----|----------|------|
| Carregar a página | `GET /api/posts?page=` | não |
| Exibir a imagem do card | `GET /uploads/posts/<uuid>.webp` | não |

`page` é inteiro ≥ 1. Ausente vale `1`. `limit` é fixo em 10 e não é query.
Resposta: `{ data: PostSummary[], meta: { page, limit, total, totalPages } }`.
Página além da última responde `200` com `data: []`.

Cada `PostSummary`: `id`, `title`, `content`, `imageUrl` (ou `null`),
`createdAt`, `author` (`{ id, name }`), `likesCount`, `repliesCount`.
Ordem: `createdAt` decrescente, `id` decrescente no empate.

`400` quando `page` é inválida (`0`, `01`, repetida).

---

## Post individual

Mostra um post pelo id da URL. A leitura é pública. Like e resposta só aparecem
para quem está logado.

| Uso | Endpoint | Auth | Notas |
|-----|----------|------|-------|
| Carregar o post e as replies | `GET /api/posts/{id}` | opcional | Ver token abaixo |
| Exibir a imagem | `GET /uploads/posts/<uuid>.webp` | não | Só se `imageUrl` não for `null` |
| Curtir | `POST /api/posts/{id}/likes` | sim | Sem body. Idempotente |
| Descurtir | `DELETE /api/posts/{id}/likes` | sim | Sem body. Idempotente |
| Responder | `POST /api/posts/{id}/replies` | sim | Body `{ content }` |

`GET /api/posts/{id}` devolve `PostDetail`: o `PostSummary` mais `likedByMe` e
`replies`. Replies vêm todas de uma vez, da mais antiga para a mais nova.
`replies` é `[]` quando não há respostas.

Token nesse GET:

- sem o header, a leitura é anônima e `likedByMe` é `false`;
- com token válido, `likedByMe` reflete o usuário;
- com header presente e token inválido, a resposta é `401`. Não cai para anônimo.
  Se o token guardado estiver ruim, limpar a sessão em vez de reenviar o header.

Like e unlike respondem `{ likes }` (a contagem nova). `404` se o post não existe.
Qualquer autenticado pode curtir, inclusive o autor.

Reply: `201` com `{ id, content, createdAt, author }`. `content` de 1 a 1000
caracteres, depois de tirar espaços das pontas. Chave extra no JSON é `400`.
O e-mail ao autor do post é do servidor; falha nesse envio não muda o `201`.
Quem responde o próprio post não recebe e-mail.

`404` `Post not found` no GET, no like e na reply quando o id não existe.
`400` quando o id da URL não é inteiro positivo sem zero à esquerda.

---

## Login

| Uso | Endpoint | Auth |
|-----|----------|------|
| Entrar | `POST /api/auth/login` | não |

Body: `{ email, password }`. `password` com no mínimo 6 caracteres.

`200`: `{ token, user: { id, name, email, avatarUrl } }`. Guardar o token e
tratar como logado. O login anterior desse usuário deixa de valer.

`401` `Invalid email or password` cobre e-mail inexistente e senha errada.
`400` em e-mail inválido ou senha curta.

---

## Cadastro

| Uso | Endpoint | Auth |
|-----|----------|------|
| Criar conta e entrar | `POST /api/auth/register` | não |

Body: `{ name, email, password }`.

- `name`: 1 a 100 caracteres
- `email`: até 255, gravado em minúsculas
- `password`: mínimo 6 caracteres, máximo 72 bytes UTF-8

`201`: mesma forma do login (`token` + `user`). `avatarUrl` vem `null`.
A tela já pode seguir logada, sem chamar o login.

`409` `Email already registered`. `400` nos campos inválidos.

---

## Criar um novo post

Tela protegida. Sem token válido, não chama a API: manda para o login.
A API responde `401` se o token faltar ou for inválido.

| Uso | Endpoint | Auth | Notas |
|-----|----------|------|-------|
| Publicar | `POST /api/posts` | sim | Body `{ title, content }` |

`201`: `PostSummary` com `imageUrl: null`, `likesCount: 0`, `repliesCount: 0`.
O autor é o dono do token. `title` de 1 a 200. `content` sem tamanho máximo
além da coluna `text`.

`400` em título ou conteúdo vazio.

O braindump não pede imagem nessa tela. A criação não aceita arquivo.
Se a task incluir imagem, ela é um segundo request, depois do `201`,
descrito na seção seguinte.

---

## API sem tela no braindump

Estes endpoints existem e não têm tela no `docs/braindump.md`.
Entram numa task só se o escopo crescer.

| Funcionalidade | Endpoint | Auth | Quem pode |
|----------------|----------|------|-----------|
| Editar título e/ou conteúdo | `PUT /api/posts/{id}` | sim | dono do post |
| Apagar post | `DELETE /api/posts/{id}` | sim | dono do post |
| Enviar ou trocar a imagem | `PUT /api/posts/{id}/image` | sim | dono do post |
| Apagar uma reply | `DELETE /api/posts/{id}/replies/{replyId}` | sim | autor da reply |
| Enviar ou trocar o avatar | `PUT /api/me/avatar` | sim | dono do token |
| Saúde da API | `GET /api/health` | não | — |

`PUT /api/posts/{id}` é parcial: `{ title }`, `{ content }` ou os dois.
Objeto vazio ou chave desconhecida é `400`. Post de outro usuário é `403`
`You can only update your own posts`. Resposta `200` com `PostSummary`.

`DELETE /api/posts/{id}` responde `204` sem corpo. Likes, replies e a imagem
saem junto. Post de outro usuário é `403`.

`PUT /api/posts/{id}/image` é `multipart/form-data` com um arquivo no campo
`image` (JPEG, PNG ou WebP, até 5 MB). `200` com `PostSummary` e o `imageUrl`
novo. Enviar de novo substitui e apaga o arquivo anterior. Mensagens de upload,
todas `400` sem `details`: `Image is required`, `Unexpected file field`,
`File too large`, `Invalid image`, `Invalid multipart body`.

`DELETE /api/posts/{id}/replies/{replyId}` responde `204`. Reply de outro post
ou inexistente é `404` `Reply not found`, antes da checagem de posse.
Reply de outro usuário é `403`. O dono do post não apaga reply alheia.

`PUT /api/me/avatar` usa o mesmo multipart (`image`, até 5 MB). `200` com o
perfil `Me` e o `avatarUrl` novo.

`GET /api/health` não usa o envelope de erro. `200` `{ status: "ok", database: "up", timestamp }`
ou `503` com `status: "error"` e `database: "down"`.

Não há endpoint para listar replies à parte, curtir na listagem, editar reply,
apagar avatar, apagar imagem sem substituir, nem logout no servidor.
