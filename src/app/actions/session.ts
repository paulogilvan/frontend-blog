"use server";

import { deleteSessionIfCurrent, getSession } from "@/libs/session";

export async function discardStaleSession() {
  const session = await getSession();
  if (session.status !== "stale") return;
  await deleteSessionIfCurrent(session.token);
}
