"use server";

import { redirect } from "next/navigation";
import { deleteSession } from "@/libs/session";

export async function logout() {
  await deleteSession();
  redirect("/");
}
