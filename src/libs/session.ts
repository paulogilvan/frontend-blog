import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getMe, isApiError, SESSION_COOKIE, type Me } from "@/libs/api";
import { authHref } from "@/libs/paths";

const SESSION_TOKEN = /^[a-f0-9]{64}$/;
const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE,
  };
}

async function readSessionToken(): Promise<string | undefined> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value?.trim();
  return token || undefined;
}

export async function createSession(token: string): Promise<void> {
  if (!SESSION_TOKEN.test(token)) {
    throw new Error("Invalid session token");
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, sessionCookieOptions());
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete({ name: SESSION_COOKIE, path: "/" });
}

export async function deleteSessionIfCurrent(token: string): Promise<void> {
  const current = await readSessionToken();
  if (current !== token) return;
  await deleteSession();
}

export type Session =
  | { status: "anonymous" }
  | { status: "authenticated"; user: Me }
  | { status: "stale"; token: string };

/**
 * Confirma o cookie com `GET /api/me`.
 * Token ausente é anônimo. Token malformado ou recusado (401) é sessão velha.
 * Outra falha da API sobe o erro: a sessão não é tratada como encerrada.
 */
export const getSession = cache(async function getSession(): Promise<Session> {
  const token = await readSessionToken();
  if (!token) return { status: "anonymous" };
  if (!SESSION_TOKEN.test(token)) return { status: "stale", token };

  try {
    const user = await getMe();
    return { status: "authenticated", user };
  } catch (error) {
    if (isApiError(error) && error.status === 401) {
      return { status: "stale", token };
    }
    throw error;
  }
});

/** Sessão anônima ou inválida volta para o login, com o caminho de retorno. */
export function redirectUnlessAuthenticated(
  session: Session,
  next: string,
): asserts session is { status: "authenticated"; user: Me } {
  if (session.status === "authenticated") return;
  redirect(authHref("/login", next));
}

/** Quem já tem sessão válida não permanece em login ou cadastro. */
export async function redirectIfAuthenticated(next: string): Promise<void> {
  let session: Session | undefined;

  try {
    session = await getSession();
  } catch {
    return;
  }

  if (session.status === "authenticated") redirect(next);
}
