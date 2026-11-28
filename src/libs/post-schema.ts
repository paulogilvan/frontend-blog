import { z } from "zod";

const title = z
  .string({ error: "Informe o título." })
  .trim()
  .min(1, { error: "Informe o título." })
  .max(200, { error: "O título deve ter no máximo 200 caracteres." });

const content = z
  .string({ error: "Informe o conteúdo." })
  .trim()
  .min(1, { error: "Informe o conteúdo." });

export const postSchema = z.object({
  title,
  content,
});

export type PostField = "title" | "content";

export type PostFormState = {
  errors?: Partial<Record<PostField, string[]>>;
  message?: string;
  values?: Partial<Record<PostField, string>>;
};

export type PostImageState = {
  message?: string;
  imageUrl?: string;
};

export type DeletePostState = {
  message?: string;
};

export type LikePostState = {
  message?: string;
  likes?: number;
  liked?: boolean;
};

const replyContent = z
  .string({ error: "Informe a resposta." })
  .trim()
  .min(1, { error: "Informe a resposta." })
  .max(1000, { error: "A resposta deve ter no máximo 1000 caracteres." });

export const replySchema = z.object({
  content: replyContent,
});

export type ReplyField = "content";

export type ReplyFormState = {
  errors?: Partial<Record<ReplyField, string[]>>;
  message?: string;
  values?: Partial<Record<ReplyField, string>>;
};

export type DeleteReplyState = {
  message?: string;
};
