import "server-only";

import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/libs/api";

export async function isLoggedIn(): Promise<boolean> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value?.trim();
  return Boolean(token);
}
