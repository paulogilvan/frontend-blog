import Link from "next/link";
import { getPost, isApiError, listPosts, type Reply } from "@/libs/api";
import { parsePage } from "@/libs/params";
import { DiscardStaleSession } from "@/components/discard-stale-session";
import { Pagination } from "@/components/pagination";
import { PostCard } from "@/components/post-card";

export async function PostList({
  searchParams,
}: {
  searchParams: NonNullable<PageProps<"/">["searchParams"]>;
}) {
  const { page: rawPage } = await searchParams;
  const page = parsePage(rawPage);

  if (page === null) return <InvalidPage />;

  try {
    const { data, meta } = await listPosts(page);

    if (meta.total === 0) {
      return (
        <div role="status" className="alert">
          <span>Nenhum post publicado ainda.</span>
        </div>
      );
    }

    const cards = await Promise.all(
      data.map(async (post) => ({
        post,
        replies: await loadReplies(post.id, post.repliesCount),
      })),
    );

    return (
      <div className="flex flex-col gap-6">
        {cards.length === 0 ? (
          <div role="status" className="alert">
            <span>Não há posts nesta página.</span>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {cards.map(({ post, replies }) => (
              <PostCard key={post.id} post={post} replies={replies} />
            ))}
          </div>
        )}
        <Pagination page={meta.page} totalPages={meta.totalPages} />
      </div>
    );
  } catch (error) {
    if (isApiError(error) && error.status === 400) return <InvalidPage />;
    if (isApiError(error) && error.status === 401) return <StaleSession />;

    return (
      <div role="alert" className="alert alert-error">
        <span>Não foi possível carregar os posts.</span>
      </div>
    );
  }
}

async function loadReplies(id: number, repliesCount: number): Promise<Reply[]> {
  if (repliesCount === 0) return [];

  try {
    const detail = await getPost(id);
    return detail.replies;
  } catch {
    return [];
  }
}

function StaleSession() {
  return (
    <>
      <DiscardStaleSession />
      <div role="status" className="alert">
        <span>Atualizando a sessão...</span>
      </div>
    </>
  );
}

function InvalidPage() {
  return (
    <div role="alert" className="alert alert-warning sm:alert-horizontal">
      <span>A página informada não é válida.</span>
      <Link href="/" className="btn btn-sm">
        Ver a primeira página
      </Link>
    </div>
  );
}

export function PostListSkeleton() {
  return (
    <div
      className="flex flex-col gap-4"
      aria-busy="true"
      aria-label="Carregando posts"
    >
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className="card bg-base-200">
          <div className="card-body gap-3">
            <div className="skeleton h-7 w-2/3" />
            <div className="skeleton h-4 w-1/3" />
            <div className="skeleton h-16 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
