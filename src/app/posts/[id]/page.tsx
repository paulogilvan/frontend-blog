import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { DeletePostButton } from "@/components/delete-post-button";
import { DeleteReplyButton } from "@/components/delete-reply-button";
import { LikeButton } from "@/components/like-button";
import { ReplyForm } from "@/components/reply-form";
import { PremiumBadge } from "@/components/premium-badge";
import { assetUrl, getPost, isApiError, type PostDetail } from "@/libs/api";
import { countLabel, formatDateTime } from "@/libs/format";
import { parsePostId } from "@/libs/params";
import { authHref } from "@/libs/paths";
import { getSession, type Session } from "@/libs/session";

export async function generateMetadata(
  props: PageProps<"/posts/[id]">,
): Promise<{ title: string }> {
  try {
    const post = await loadPost(props.params);
    return { title: post?.title ?? "Post não encontrado" };
  } catch {
    return { title: "Post" };
  }
}

export default function PostPage(props: PageProps<"/posts/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <Link href="/" className="btn w-fit">
        Voltar
      </Link>
      <Suspense fallback={<PostSkeleton />}>
        <PostView params={props.params} />
      </Suspense>
    </div>
  );
}

async function PostView({
  params,
}: {
  params: PageProps<"/posts/[id]">["params"];
}) {
  let post: PostDetail | null;

  try {
    post = await loadPost(params);
  } catch {
    return (
      <div role="alert" className="alert alert-error">
        <span>Não foi possível carregar o post.</span>
      </div>
    );
  }

  if (!post) notFound();

  const image = assetUrl(post.imageUrl);
  const viewer = await loadViewer();
  const viewerId =
    viewer.status === "authenticated" ? viewer.user.id : null;
  const owner = viewerId !== null && viewerId === post.author.id;

  return (
    <article className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <h1 className="flex flex-wrap items-center gap-2 text-3xl font-semibold">
          {post.title}
          {post.premium ? <PremiumBadge small /> : null}
        </h1>
        {owner ? (
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link href={`/posts/${post.id}/editar`} className="btn">
              Editar
            </Link>
            <DeletePostButton postId={post.id} title={post.title} />
          </div>
        ) : null}
      </div>
      <p className="text-sm text-base-content/70">
        {post.author.name}
        <span aria-hidden="true"> · </span>
        <time dateTime={post.createdAt}>{formatDateTime(post.createdAt)}</time>
      </p>
      {image ? (
        <img
          src={image}
          alt=""
          className="h-auto max-h-96 w-auto max-w-full self-center rounded-box object-contain"
        />
      ) : null}
      <div className="whitespace-pre-wrap break-words leading-relaxed">
        {post.content}
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-2">
        {viewer.status === "authenticated" ? (
          <LikeButton
            postId={post.id}
            likesCount={post.likesCount}
            likedByMe={post.likedByMe}
          />
        ) : (
          <span className="badge badge-ghost">
            {countLabel(post.likesCount, "curtida", "curtidas")}
          </span>
        )}
        <span className="badge badge-ghost">
          {countLabel(post.repliesCount, "resposta", "respostas")}
        </span>
      </div>
      <section id="respostas" className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Respostas</h2>
        {viewerId === null ? (
          <p className="text-base-content/70">
            Para responder, você precisa estar{" "}
            <Link
              href={authHref("/login", `/posts/${post.id}`)}
              className="link link-hover"
            >
              logado
            </Link>
            .
          </p>
        ) : null}
        <ReplyForm postId={post.id} disabled={viewerId === null} />
        {post.replies.length === 0 ? (
          <p className="text-base-content/70">Nenhuma resposta ainda.</p>
        ) : (
          <ul className="list rounded-box bg-base-200">
            {post.replies.map((reply) => (
              <li key={reply.id} className="list-row py-6!">
                <div className="col-span-full flex w-full items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium">{reply.author.name}</p>
                    <time
                      dateTime={reply.createdAt}
                      className="text-sm text-base-content/60"
                    >
                      {formatDateTime(reply.createdAt)}
                    </time>
                  </div>
                  {viewerId === reply.author.id ? (
                    <DeleteReplyButton
                      postId={post.id}
                      replyId={reply.id}
                      content={reply.content}
                    />
                  ) : null}
                </div>
                <p className="list-col-wrap col-span-full whitespace-pre-wrap break-words">
                  {reply.content}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}

async function loadViewer(): Promise<Session> {
  try {
    return await getSession();
  } catch {
    return { status: "anonymous" };
  }
}

async function loadPost(
  params: PageProps<"/posts/[id]">["params"],
): Promise<PostDetail | null> {
  const { id } = await params;
  const postId = parsePostId(id);
  if (postId === null) return null;

  try {
    return await getPost(postId);
  } catch (error) {
    if (isApiError(error) && (error.status === 404 || error.status === 400)) {
      return null;
    }
    throw error;
  }
}

function PostSkeleton() {
  return (
    <div
      className="flex flex-col gap-4"
      aria-busy="true"
      aria-label="Carregando post"
    >
      <div className="skeleton h-9 w-2/3" />
      <div className="skeleton h-4 w-1/3" />
      <div className="skeleton h-40 w-full" />
      <div className="skeleton h-16 w-full" />
    </div>
  );
}
