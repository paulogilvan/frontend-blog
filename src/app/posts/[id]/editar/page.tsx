import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { PostImageForm } from "@/components/post-image-form";
import { PostForm, PostFormSkeleton } from "@/components/post-form";
import { assetUrl, getPost, isApiError, type PostDetail } from "@/libs/api";
import { authHref } from "@/libs/paths";
import { parsePostId } from "@/libs/params";
import { getSession, redirectUnlessAuthenticated } from "@/libs/session";

export const metadata: Metadata = {
  title: "Editar post",
};

export default function EditPostPage(props: PageProps<"/posts/[id]/editar">) {
  return (
    <Suspense fallback={<PostFormSkeleton image />}>
      <EditPost params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function EditPost({
  params,
  searchParams,
}: {
  params: PageProps<"/posts/[id]/editar">["params"];
  searchParams: PageProps<"/posts/[id]/editar">["searchParams"];
}) {
  const { id } = await params;
  const postId = parsePostId(id);
  if (postId === null) notFound();

  const next = `/posts/${postId}/editar`;
  let session;

  try {
    session = await getSession();
  } catch {
    return (
      <RequestError
        href={`/posts/${postId}`}
        message="Não foi possível confirmar a sessão."
      />
    );
  }

  redirectUnlessAuthenticated(session, next);

  const loaded = await loadOwnPost(postId, session.user.id);
  if (loaded.status === "unauthenticated") redirect(authHref("/login", next));
  if (loaded.status === "missing") notFound();
  if (loaded.status === "forbidden") redirect(`/posts/${postId}`);
  if (loaded.status === "error") {
    return (
      <RequestError
        href={`/posts/${postId}`}
        message="Não foi possível carregar o post."
      />
    );
  }

  const post = loaded.post;
  const imageFailed = (await searchParams).imagem === "erro";

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <Link href={`/posts/${post.id}`} className="btn btn-ghost -ml-4 w-fit">
        Voltar
      </Link>
      {imageFailed ? (
        <div role="alert" className="alert alert-warning">
          <span>
            O post foi publicado, mas a imagem não foi enviada. Envie de novo
            em “Imagem do post”.
          </span>
        </div>
      ) : null}
      <PostForm
        mode="edit"
        postId={post.id}
        title={post.title}
        content={post.content}
        premium={post.premium}
      />
      <PostImageForm postId={post.id} imageUrl={assetUrl(post.imageUrl)} />
    </div>
  );
}

type LoadedPost =
  | { status: "ready"; post: PostDetail }
  | { status: "missing" }
  | { status: "forbidden" }
  | { status: "unauthenticated" }
  | { status: "error" };

async function loadOwnPost(
  postId: number,
  userId: number,
): Promise<LoadedPost> {
  try {
    const post = await getPost(postId);
    if (post.author.id !== userId) return { status: "forbidden" };
    return { status: "ready", post };
  } catch (error) {
    if (isApiError(error) && (error.status === 404 || error.status === 400)) {
      return { status: "missing" };
    }
    if (isApiError(error) && error.status === 401) {
      return { status: "unauthenticated" };
    }
    return { status: "error" };
  }
}

function RequestError({ href, message }: { href: string; message: string }) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <Link href={href} className="btn btn-ghost -ml-4 w-fit">
        Voltar
      </Link>
      <div role="alert" className="alert alert-error">
        <span>{message}</span>
      </div>
    </div>
  );
}
