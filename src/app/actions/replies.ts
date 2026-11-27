"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createReply,
  deleteReply,
  isApiError,
  type ApiErrorDetail,
} from "@/libs/api";
import { authHref } from "@/libs/paths";
import { parsePostId } from "@/libs/params";
import {
  replySchema,
  type DeleteReplyState,
  type ReplyField,
  type ReplyFormState,
} from "@/libs/post-schema";
import { getSession, redirectUnlessAuthenticated } from "@/libs/session";

const FIELDS = new Set<ReplyField>(["content"]);

export async function createReplyAction(
  _state: ReplyFormState,
  formData: FormData,
): Promise<ReplyFormState> {
  const values = readValues(formData);
  const postId = readPostId(formData);
  const parsed = replySchema.safeParse({
    content: formData.get("content"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, values };
  }

  if (postId === null) {
    return { message: "Não foi possível publicar a resposta.", values };
  }

  const next = `/posts/${postId}`;
  let session;
  try {
    session = await getSession();
  } catch {
    return {
      message: "O serviço está indisponível. Tente de novo.",
      values,
    };
  }

  redirectUnlessAuthenticated(session, next);

  try {
    await createReply(postId, parsed.data);
  } catch (error) {
    const failure = mapReplyError(error, "Não foi possível publicar a resposta.");
    if (failure === "unauthenticated") {
      redirect(authHref("/login", next));
    }
    return { ...failure, values };
  }

  revalidatePath("/");
  revalidatePath(next);
  redirect(next);
}

export async function deleteReplyAction(
  _state: DeleteReplyState,
  formData: FormData,
): Promise<DeleteReplyState> {
  const postId = readPostId(formData);
  const replyId = readReplyId(formData);
  if (postId === null || replyId === null) {
    return { message: "Não foi possível apagar a resposta." };
  }

  const next = `/posts/${postId}`;
  let session;
  try {
    session = await getSession();
  } catch {
    return { message: "O serviço está indisponível. Tente de novo." };
  }

  redirectUnlessAuthenticated(session, next);

  try {
    await deleteReply(postId, replyId);
  } catch (error) {
    const failure = mapReplyError(
      error,
      "Não foi possível apagar a resposta.",
      "Essa resposta não existe mais.",
      "Você só pode apagar as suas respostas.",
    );
    if (failure === "unauthenticated") {
      redirect(authHref("/login", next));
    }
    return {
      message: failure.message ?? "Não foi possível apagar a resposta.",
    };
  }

  revalidatePath("/");
  revalidatePath(next);
  redirect(next);
}

function readValues(formData: FormData): ReplyFormState["values"] {
  const content = formData.get("content");
  return {
    content: typeof content === "string" ? content : undefined,
  };
}

function readPostId(formData: FormData): number | null {
  const raw = formData.get("id");
  if (typeof raw !== "string") return null;
  return parsePostId(raw);
}

function readReplyId(formData: FormData): number | null {
  const raw = formData.get("replyId");
  if (typeof raw !== "string") return null;
  return parsePostId(raw);
}

function mapReplyError(
  error: unknown,
  fallback: string,
  missing = "Esse post não existe mais.",
  denied = fallback,
): ReplyFormState | "unauthenticated" {
  if (!isApiError(error)) {
    return { message: "Não foi possível concluir. Tente de novo." };
  }

  if (error.status === 401) return "unauthenticated";
  if (error.status === 403) return { message: denied };
  if (error.status === 404) return { message: missing };

  if (error.status === 400 && error.details && error.details.length > 0) {
    const errors = fieldErrorsFromDetails(error.details);
    if (errors.content && errors.content.length > 0) return { errors };
    return { message: "Revise a resposta e tente de novo." };
  }

  if (error.status === 0 || error.status >= 500) {
    return { message: "O serviço está indisponível. Tente de novo." };
  }

  return { message: fallback };
}

function fieldErrorsFromDetails(
  details: ApiErrorDetail[],
): Partial<Record<ReplyField, string[]>> {
  const errors: Partial<Record<ReplyField, string[]>> = {};

  for (const detail of details) {
    if (!FIELDS.has(detail.path as ReplyField)) continue;
    const message = translateDetail(detail.message);
    errors.content = [...(errors.content ?? []), message];
  }

  return errors;
}

function translateDetail(message: string): string {
  if (message.startsWith("Too small")) return "Informe a resposta.";
  if (message.startsWith("Too big")) {
    return "A resposta deve ter no máximo 1000 caracteres.";
  }
  return "Revise este campo.";
}
