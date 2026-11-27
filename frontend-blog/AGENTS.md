<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Comunicação com o backend

O backend é uma API separada. O contrato é `docs/openapi.yaml`. Toda chamada HTTP fica em `src/libs/api.ts` (axios, `BACKEND_URL` do `.env`, sem prefixo `NEXT_PUBLIC_`).

O módulo tem `import "server-only"`. Importe só em Server Components e Server Actions. Client Components não falam com o backend.

Rotas protegidas leem o cookie httpOnly `token` (`SESSION_COOKIE`) e enviam `Authorization: Bearer <token>`. Sem o cookie, a função lança `ApiError` 401 (`Missing or invalid token`) e não chama a API. `login` e `registerUser` devolvem o token no corpo; grave o cookie numa Server Action com `cookies().set`. Gravar cookie durante o render de um Server Component não é suportado.

`getPost` envia o Bearer só quando o cookie existe, para preencher `likedByMe`. Sem cookie, a leitura é anônima. `listPosts`, `getHealth` e `getUpload` não leem o cookie.

Falhas das rotas `/api` lançam `ApiError` (`status`, `code`, `message`, `details`). Identifique com `isApiError`. `getHealth` devolve o corpo também no 503 (`database: "down"`).

`imageUrl` e `avatarUrl` vêm como `/uploads/...`. Use `assetUrl` antes de exibir no browser. Upload de imagem é multipart, campo `image`, argumento `Blob`.
