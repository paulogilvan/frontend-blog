"use server";

import { deleteSessionIfCurrent, getSession } from "@/libs/session";

export async function discardStaleSession(): Promise<boolean> {
  const session = await getSession();
  if (session.status !== "stale") return false;
  await deleteSessionIfCurrent(session.token);
  return true;
}
