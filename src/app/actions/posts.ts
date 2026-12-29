"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  assetUrl,
  createPost,
  deletePost,
  isApiError,
  likePost,
  unlikePost,
  updatePost,
  updatePostImage,
  type ApiErrorDetail,
} from "@/libs/api";
import { authHref } from "@/libs/paths";
import { parsePostId } from "@/libs/params";
import {
  postSchema,
  type DeletePostState,
  type LikePostState,
  type PostField,
  type PostFormState,
  type PostImageState,
} from "@/libs/post-schema";
import { getSession, redirectUnlessAuthenticated } from "@/libs/session";

const FIELDS = new Set<PostField>(["title", "content"]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function createPostAction(
  _state: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const values = readValues(formData);
  const parsed = postSchema.safeParse({
    title: formData.get("title"),
    content: formData.get("content"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, values };
  }

  const image = readImage(formData);
  if (image === "too-large") {
    return { message: "A imagem deve ter no máximo 5 MB.", values };
  }
  if (image === "invalid") {
    return { message: "Use uma imagem JPEG, PNG ou WebP.", values };
  }

  const loaded = await readSession(values);
  if (!loaded.ok) return loaded.state;
  redirectUnlessAuthenticated(loaded.session, "/posts/novo");

  const premium =
    formData.get("premium") === "true" && loaded.session.user.premium;

  let postId: number;
  try {
    const post = await createPost(
      premium ? { ...parsed.data, premium: true } : parsed.data,
    );
    postId = post.id;
  } catch (error) {
    const failure = mapPostError(
      error,
      premium
        ? "Só usuários premium podem publicar um post premium."
        : "Não foi possível publicar o post.",
    );
    if (failure === "unauthenticated") {
      redirect(authHref("/login", "/posts/novo"));
    }
    return { ...failure, values };
  }

  // O post já existe: se só a imagem falhar, a pessoa tenta de novo na edição.
  let imageFailed = false;
  if (image !== "missing") {
    try {
      await updatePostImage(postId, image);
    } catch {
      imageFailed = true;
    }
  }

  revalidatePath("/");
  revalidatePath(`/posts/${postId}`);
  redirect(
    imageFailed ? `/posts/${postId}/editar?imagem=erro` : `/posts/${postId}`,
  );
}

export async function updatePostAction(
  _state: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const values = readValues(formData);
  const postId = readPostId(formData);
  const parsed = postSchema.safeParse({
    title: formData.get("title"),
    content: formData.get("content"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, values };
  }

  if (postId === null) {
    return { message: "Não foi possível salvar o post.", values };
  }

  const next = `/posts/${postId}/editar`;
  const loaded = await readSession(values);
  if (!loaded.ok) return loaded.state;
  redirectUnlessAuthenticated(loaded.session, next);

  try {
    await updatePost(postId, parsed.data);
  } catch (error) {
    const failure = mapPostError(
      error,
      "Você só pode editar os seus posts.",
    );
    if (failure === "unauthenticated") {
      redirect(authHref("/login", next));
    }
    return { ...failure, values };
  }

  revalidatePath("/");
  revalidatePath(`/posts/${postId}`);
  redirect(`/posts/${postId}`);
}

export async function updatePostImageAction(
  state: PostImageState,
  formData: FormData,
): Promise<PostImageState> {
  const postId = readPostId(formData);
  if (postId === null) {
    return keepImage(state, {
      message: "Não foi possível enviar a imagem.",
    });
  }

  const next = `/posts/${postId}/editar`;
  let session;
  try {
    session = await getSession();
  } catch {
    return keepImage(state, {
      message: "O serviço está indisponível. Tente de novo.",
    });
  }

  redirectUnlessAuthenticated(session, next);

  const image = readImage(formData);
  if (image === "missing") {
    return keepImage(state, { message: "Escolha uma imagem para enviar." });
  }
  if (image === "too-large") {
    return keepImage(state, {
      message: "A imagem deve ter no máximo 5 MB.",
    });
  }
  if (image === "invalid") {
    return keepImage(state, {
      message: "Use uma imagem JPEG, PNG ou WebP.",
    });
  }

  try {
    const post = await updatePostImage(postId, image);
    revalidatePath("/");
    revalidatePath(`/posts/${postId}`);
    revalidatePath(next);
    const uploaded = assetUrl(post.imageUrl);
    if (!uploaded) {
      return keepImage(state, {
        message: "A imagem foi enviada, mas não pôde ser exibida.",
      });
    }
    return { imageUrl: uploaded };
  } catch (error) {
    const failure = mapImageError(error);
    if (failure === "unauthenticated") {
      redirect(authHref("/login", next));
    }
    return keepImage(state, failure);
  }
}

export async function deletePostAction(
  _state: DeletePostState,
  formData: FormData,
): Promise<DeletePostState> {
  const postId = readPostId(formData);
  if (postId === null) {
    return { message: "Não foi possível apagar o post." };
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
    await deletePost(postId);
  } catch (error) {
    const failure = mapPostError(
      error,
      "Você só pode apagar os seus posts.",
    );
    if (failure === "unauthenticated") {
      redirect(authHref("/login", next));
    }
    return { message: failure.message ?? "Não foi possível apagar o post." };
  }

  revalidatePath("/");
  revalidatePath(`/posts/${postId}`);
  redirect("/");
}

export async function toggleLikeAction(
  _state: LikePostState,
  formData: FormData,
): Promise<LikePostState> {
  const postId = readPostId(formData);
  const intent = readIntent(formData);
  if (postId === null || intent === null) {
    return { message: "Não foi possível atualizar a curtida." };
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
    const result =
      intent === "like" ? await likePost(postId) : await unlikePost(postId);
    revalidatePath("/");
    revalidatePath(next);
    return { likes: result.likes, liked: intent === "like" };
  } catch (error) {
    if (isApiError(error) && error.status === 401) {
      redirect(authHref("/login", next));
    }
    return { message: likeErrorMessage(error) };
  }
}

async function readSession(values: PostFormState["values"]): Promise<
  | { ok: true; session: Awaited<ReturnType<typeof getSession>> }
  | { ok: false; state: PostFormState }
> {
  try {
    return { ok: true, session: await getSession() };
  } catch {
    return {
      ok: false,
      state: {
        message: "O serviço está indisponível. Tente de novo.",
        values,
      },
    };
  }
}

function readValues(formData: FormData): PostFormState["values"] {
  return {
    title: textValue(formData.get("title")),
    content: textValue(formData.get("content")),
  };
}

function readPostId(formData: FormData): number | null {
  const raw = formData.get("id");
  if (typeof raw !== "string") return null;
  return parsePostId(raw);
}

function textValue(value: FormDataEntryValue | null): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function keepImage(
  state: PostImageState,
  next: PostImageState,
): PostImageState {
  return { ...next, imageUrl: state.imageUrl };
}

function readImage(
  formData: FormData,
): File | "missing" | "too-large" | "invalid" {
  const value = formData.get("image");
  if (!(value instanceof File) || value.name === "" || value.size === 0) {
    return "missing";
  }
  if (value.size > MAX_IMAGE_BYTES) return "too-large";
  if (!isAllowedImage(value)) return "invalid";
  return value;
}

function isAllowedImage(file: File): boolean {
  if (IMAGE_TYPES.has(file.type)) return true;
  const extension = file.name.split(".").pop()?.toLowerCase();
  return (
    extension === "jpg" ||
    extension === "jpeg" ||
    extension === "png" ||
    extension === "webp"
  );
}

function mapImageError(error: unknown): PostImageState | "unauthenticated" {
  if (!isApiError(error)) {
    return { message: "Não foi possível enviar a imagem." };
  }

  if (error.status === 401) return "unauthenticated";
  if (error.status === 403) {
    return { message: "Você só pode alterar a imagem dos seus posts." };
  }
  if (error.status === 404) return { message: "Esse post não existe mais." };

  if (error.status === 400) {
    return { message: imageErrorMessage(error.message) };
  }

  if (error.status === 0 || error.status >= 500) {
    return { message: "O serviço está indisponível. Tente de novo." };
  }

  return { message: "Não foi possível enviar a imagem." };
}

function imageErrorMessage(message: string): string {
  switch (message) {
    case "Image is required":
      return "Escolha uma imagem para enviar.";
    case "Unexpected file field":
      return "Envie apenas um arquivo de imagem.";
    case "File too large":
      return "A imagem deve ter no máximo 5 MB.";
    case "Invalid image":
      return "Use uma imagem JPEG, PNG ou WebP.";
    default:
      return "Não foi possível enviar a imagem. Tente de novo.";
  }
}

function readIntent(formData: FormData): "like" | "unlike" | null {
  const intent = formData.get("intent");
  if (intent === "like" || intent === "unlike") return intent;
  return null;
}

function likeErrorMessage(error: unknown): string {
  if (!isApiError(error)) return "Não foi possível atualizar a curtida.";
  if (error.status === 404) return "Esse post não existe mais.";
  if (error.status === 0 || error.status >= 500) {
    return "O serviço está indisponível. Tente de novo.";
  }
  return "Não foi possível atualizar a curtida.";
}

function mapPostError(
  error: unknown,
  denied: string,
): PostFormState | "unauthenticated" {
  if (!isApiError(error)) {
    return { message: "Não foi possível concluir. Tente de novo." };
  }

  if (error.status === 401) return "unauthenticated";
  if (error.status === 403) return { message: denied };
  if (error.status === 404) return { message: "Esse post não existe mais." };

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
): Partial<Record<PostField, string[]>> {
  const errors: Partial<Record<PostField, string[]>> = {};

  for (const detail of details) {
    if (!isPostField(detail.path)) continue;
    const message = translateDetail(detail.path, detail.message);
    errors[detail.path] = [...(errors[detail.path] ?? []), message];
  }

  return errors;
}

function isPostField(path: string): path is PostField {
  return FIELDS.has(path as PostField);
}

function hasFieldError(
  errors: Partial<Record<PostField, string[]>>,
): boolean {
  return Object.values(errors).some(
    (messages) => messages && messages.length > 0,
  );
}

function translateDetail(path: PostField, message: string): string {
  if (message.startsWith("Too small")) {
    return path === "title" ? "Informe o título." : "Informe o conteúdo.";
  }

  if (message.startsWith("Too big") && path === "title") {
    return "O título deve ter no máximo 200 caracteres.";
  }

  return "Revise este campo.";
}
