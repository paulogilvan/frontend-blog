# Blog Fullstack

Frontend do blog. Lista posts, mostra cada um com respostas e, para quem está logado, permite criar, editar, apagar, curtir e responder. Quem é premium também vê e publica posts premium. Quem não é continua vendo só os públicos.

A interface fala com uma API separada. O contrato está em [`docs/openapi.yaml`](docs/openapi.yaml).

![Página inicial do blog no modo escuro, com a lista de posts](docs/images/pagina-inicial.png)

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
| `/` | Todos | Lista os posts que a pessoa pode ver, com paginação em `?page=` |
| `/posts/[id]` | Quem pode ver o post | Mostra o post, a imagem e as respostas |
| `/posts/novo` | Logado | Publica um post com título, conteúdo e imagem opcional |
| `/posts/[id]/editar` | Dono do post | Edita título e conteúdo e envia a imagem |
| `/premium/sucesso` | Quem volta do pagamento | Avisa que o pagamento está em análise |
| `/login` | Visitante | Entra na conta |
| `/cadastro` | Visitante | Cria a conta e entra |

Na página do post, quem está logado curte e responde. O dono edita e apaga o post. O autor de uma resposta apaga a própria resposta. A imagem do post pode ser enviada na criação ou na edição: JPEG, PNG ou WebP, até 5 MB. Enviar de novo substitui a anterior.

O cabeçalho mostra **Login** e **Cadastro** para quem está de fora. Para quem entrou, mostra **Criar post** e o avatar com o primeiro nome, que abre um menu com **Sair**. No celular, o premium também fica nesse menu. Quem ainda não é premium também vê **Seja premium**. Quem já é vê um badge **Premium** no lugar desse botão.

## Premium

Um pagamento único no Stripe marca o usuário como premium. **Seja premium** abre o checkout. O acesso começa quando a API processa o pagamento, não quando o Stripe redireciona. A tela `/premium/sucesso` só avisa que o pagamento está sendo analisado. O cancelamento volta para a home.

Visitante e usuário comum veem só posts públicos. Usuário premium vê públicos e premium na mesma lista. O post premium leva a palavra **Premium** pequena, à direita do título. Na criação, só quem é premium pode marcar **Post premium**. A edição não muda essa marca. Para quem não pode ver, o post premium não existe: a URL responde como não encontrado.

## Sessão

Cadastro e login gravam o token num cookie httpOnly chamado `token`. **Sair** apaga esse cookie. A API não tem logout.

As chamadas HTTP ficam em `src/libs/api.ts` e só rodam no servidor. A listagem e a leitura de um post enviam o token quando o cookie existe, para a API devolver os posts premium de quem pode vê-los. Imagens (`/uploads/...`) são pedidas direto na origem da API.
