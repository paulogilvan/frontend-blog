# PRD — Usuário e post premium

## 1. Visão geral

Um pagamento único no Stripe marca o usuário como premium. Usuário premium vê os posts premium (os dele e os dos outros) e pode criar posts premium. Quem não é premium continua vendo só os posts públicos.

O checkout (`POST /api/me/checkout`) e a conferência da assinatura do webhook (`POST /api/webhook/stripe`) já existem. Esta feature passa a gravar o resultado: o `checkout.session.completed` torna o usuário premium.

Premium não expira e não é revogado neste escopo. Não há assinatura recorrente.

## 2. Requisitos funcionais

### 2.1 Usuário premium

- Usuário novo nasce não premium.
- `checkout.session.completed` com assinatura válida e `client_reference_id` de um usuário existente marca esse usuário como premium.
- O acesso começa quando o webhook é processado, não quando o Stripe redireciona para a URL de sucesso.
- Marcar de novo quem já é premium não muda nada e continua respondendo **200** `OK`.
- O webhook não devolve o id e não inclui o estado premium no corpo.

O cliente precisa saber se o usuário logado é premium. O booleano `premium` entra no objeto do usuário em:

- `POST /api/auth/register` e `POST /api/auth/login`
- `GET /api/me` e `PUT /api/me/avatar`

No cadastro o valor é `false`.

### 2.2 Post premium

- Post tem um booleano `premium`, definido só na criação. Default `false` quando o campo vem ausente.
- `POST /api/posts` aceita `premium` opcional (`true` ou `false`).
- Só usuário premium pode criar com `premium: true`.
- Usuário não premium com `premium: true` recebe **403**. Omitir o campo ou enviar `false` cria post público, também para quem não é premium.
- `PUT /api/posts/:id` não altera a marca. Enviar `premium` no update é campo extra e responde **400**, como qualquer outro campo fora de `title` e `content`.
- `premium` aparece em `PostSummary` e `PostDetail`.

Não há cartão bloqueado nem prévia. Para quem não pode ver, o post premium não existe: sem título, contagem ou placeholder.

### 2.3 Quem vê o quê

A listagem deixa de ignorar o `Authorization` e passa a usar a mesma autenticação opcional de `GET /api/posts/:id`.

| Quem consulta | O que entra na listagem e no `GET /api/posts/:id` |
|---|---|
| Sem header | Só posts públicos |
| Token válido, usuário não premium | Só posts públicos |
| Token válido, usuário premium | Posts públicos e premium, na mesma lista |
| Header presente e inválido | **401** |

- A ordem continua `createdAt DESC, id DESC`. Posts premium não formam uma seção separada.
- `meta.total` e `meta.totalPages` contam só o que aquele consultante pode ver. A mesma `page` pode ter totais diferentes para anônimo e premium.
- Página além da última segue `data: []`, não 404.

Consulta, like, unlike, reply, troca de imagem, edição e exclusão de um post premium invisível para aquele usuário respondem **404** `Post not found` — o mesmo de um id inexistente. **403** revelaria que o id existe.

Regras que não mudam:

- Editar, apagar e trocar a imagem continuam restritos ao autor.
- Like e reply continuam exigindo autenticação, e só têm efeito em post visível para esse usuário.
- Apagar reply continua restrito ao autor da reply. Como a marca do post não muda depois da criação, reply em post premium só é criada por quem já é premium.
- O e-mail de nova reply segue a regra atual, inclusive não enviar quando o autor responde o próprio post.

### 2.4 Checkout

`POST /api/me/checkout` não muda: usuário autenticado, premium ou não, recebe a URL. Um segundo pagamento não é recusado; o webhook só garante que o usuário permanece premium.

## 3. Edge cases

- **Webhook repetido.** O Stripe reenvia o mesmo evento. A gravação é idempotente.
- **`client_reference_id` sem usuário.** Assinatura válida, mas o id não existe: **200** `OK` e ninguém é marcado. Resposta de erro faria o Stripe tentar de novo sem nada a corrigir.
- **Id que não é de usuário** (vazio, não numérico): continua **400**, como hoje, antes de qualquer gravação.
- **Assinatura ausente, inválida ou evento de outro tipo:** inalterado (**400**).
- **Pagou e a tela de sucesso abriu antes do webhook.** `GET /api/me` ainda pode vir `premium: false`. O cliente relê `/api/me`; a API não confirma o pagamento na URL de sucesso.
- **Corrida entre o redirect e o webhook.** Só o webhook concede o acesso.
- **Usuário não premium cria post público.** `premium` omitido ou `false` → **201**.
- **Usuário premium cria post público.** `premium: false` → **201**, e o post aparece para todo mundo.
- **Dono de post premium.** Ele é premium (só premium cria esse post, e a marca de usuário não sai). Vê, edita e apaga o próprio post como qualquer outro dono.
- **Like ou reply em post premium por quem não é premium.** **404**, sem criar like, reply ou e-mail.
- **Arquivo da imagem.** `GET /uploads/posts/<uuid>.webp` continua público para quem já tem a URL. O UUID não é adivinhável, e a API não entrega `imageUrl` de post premium a quem não pode vê-lo. Proteger o arquivo estático fica fora deste escopo.

## 4. Fora de escopo

- Expirar, cancelar ou rebaixar premium.
- Recusar o checkout de quem já é premium.
- Alterar a marca de um post depois de criado.
- Prévia, teaser ou listagem separada de posts premium.
- Posts premium por autor, preço por post ou outro produto Stripe.
- Travar o download em `/uploads` com autenticação.
- Papel de admin.

## 5. Critérios de aceite

- Webhook válido de checkout concluído marca o usuário do `client_reference_id` como premium; repetir o evento não falha nem desmarca.
- Webhook válido com usuário inexistente responde **200** e não marca ninguém.
- `GET /api/me` (e o usuário de login/cadastro) expõe `premium`.
- Anônimo e usuário não premium não recebem post premium na listagem nem no `GET` por id (**404**), e `meta.total` não conta esses posts.
- Usuário premium vê posts públicos e premium na mesma ordem, com `premium` em cada item.
- Header `Authorization` inválido na listagem responde **401**.
- Só premium cria post com `premium: true`; não premium recebe **403**. Campo ausente cria post público.
- `PUT` com `premium` no corpo responde **400** e não muda a marca.
- Like e reply em post premium invisível para o autor da ação respondem **404** e não geram e-mail.
