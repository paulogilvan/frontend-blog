"use server";

import { redirect } from "next/navigation";
import {
  isApiError,
  login,
  registerUser,
  type ApiErrorDetail,
} from "@/libs/api";
import {
  loginSchema,
  registerSchema,
  type AuthField,
  type AuthFormState,
} from "@/libs/auth-schema";
import { safeNextPath } from "@/libs/paths";
import { createSession } from "@/libs/session";

const FIELDS = new Set<AuthField>(["name", "email", "password"]);

export async function loginAction(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const values = readValues(formData);
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, values };
  }

  try {
    const session = await login(parsed.data);
    await createSession(session.token);
  } catch (error) {
    return { ...apiFailure(error, "login"), values };
  }

  redirect(safeNextPath(formData.get("next")));
}

export async function registerAction(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const values = readValues(formData);
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, values };
  }

  try {
    const session = await registerUser(parsed.data);
    await createSession(session.token);
  } catch (error) {
    return { ...apiFailure(error, "register"), values };
  }

  redirect(safeNextPath(formData.get("next")));
}

function readValues(formData: FormData): AuthFormState["values"] {
  return {
    name: textValue(formData.get("name")),
    email: textValue(formData.get("email")),
    password: textValue(formData.get("password")),
  };
}

function textValue(value: FormDataEntryValue | null): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function apiFailure(
  error: unknown,
  mode: "login" | "register",
): AuthFormState {
  if (!isApiError(error)) {
    return { message: "Não foi possível concluir. Tente de novo." };
  }

  if (error.status === 401 && mode === "login") {
    return { message: "E-mail ou senha incorretos." };
  }

  if (error.status === 409 && mode === "register") {
    return { message: "Este e-mail já está cadastrado." };
  }

  if (error.status === 400 && error.details && error.details.length > 0) {
    const errors = fieldErrorsFromDetails(error.details);
    if (hasFieldError(errors)) return { errors };
    return { message: "Revise os dados e tente de novo." };
  }

  if (error.status === 0 || error.status >= 500) {
    return { message: "O serviço está indisponível. Tente de novo." };
  }

  return { message: "Não foi possível concluir. Tente de novo." };
}

function fieldErrorsFromDetails(
  details: ApiErrorDetail[],
): Partial<Record<AuthField, string[]>> {
  const errors: Partial<Record<AuthField, string[]>> = {};

  for (const detail of details) {
    if (!isAuthField(detail.path)) continue;
    const message = translateDetail(detail.path, detail.message);
    errors[detail.path] = [...(errors[detail.path] ?? []), message];
  }

  return errors;
}

function isAuthField(path: string): path is AuthField {
  return FIELDS.has(path as AuthField);
}

function hasFieldError(errors: Partial<Record<AuthField, string[]>>): boolean {
  return Object.values(errors).some((messages) => messages && messages.length > 0);
}

function translateDetail(path: AuthField, message: string): string {
  if (message === "Invalid email address") return "Informe um e-mail válido.";
  if (message === "Password must be at most 72 bytes") {
    return "A senha deve ter no máximo 72 bytes.";
  }
  if (message.startsWith("Too small")) {
    if (path === "password") return "A senha deve ter no mínimo 6 caracteres.";
    if (path === "name") return "Informe seu nome.";
    return "Informe um e-mail válido.";
  }
  if (message.startsWith("Too big")) {
    if (path === "name") return "O nome deve ter no máximo 100 caracteres.";
    if (path === "email") return "O e-mail deve ter no máximo 255 caracteres.";
  }
  return "Revise este campo.";
}
