import { z } from "zod";

const email = z
  .string({ error: "Informe um e-mail válido." })
  .trim()
  .toLowerCase()
  .max(255, { error: "O e-mail deve ter no máximo 255 caracteres." })
  .pipe(z.email({ error: "Informe um e-mail válido." }));

const password = z
  .string({ error: "Informe a senha." })
  .min(6, { error: "A senha deve ter no mínimo 6 caracteres." });

const name = z
  .string({ error: "Informe seu nome." })
  .trim()
  .min(1, { error: "Informe seu nome." })
  .max(100, { error: "O nome deve ter no máximo 100 caracteres." });

function withinPasswordByteLimit(value: string): boolean {
  return new TextEncoder().encode(value).byteLength <= 72;
}

export const loginSchema = z.object({
  email,
  password,
});

export const registerSchema = z.object({
  name,
  email,
  password: password.refine(withinPasswordByteLimit, {
    error: "A senha deve ter no máximo 72 bytes.",
  }),
});

export type AuthField = "name" | "email" | "password";

export type AuthFormState = {
  errors?: Partial<Record<AuthField, string[]>>;
  message?: string;
  values?: Partial<Record<AuthField, string>>;
};
