import Link from "next/link";
import { PremiumBadge } from "@/components/premium-badge";
import { assetUrl, type PostSummary, type Reply } from "@/libs/api";
import { countLabel, formatDateTime } from "@/libs/format";

export function PostCard({
  post,
  replies,
}: {
  post: PostSummary;
  replies: Reply[];
}) {
  const image = assetUrl(post.imageUrl);

  return (
    <article className="card bg-base-200">
      <div className="card-body">
        <h2 className="card-title">
          <Link href={`/posts/${post.id}`} className="link link-hover">
            {post.title}
          </Link>
          {post.premium ? <PremiumBadge small /> : null}
        </h2>
        <p className="grow-0 text-sm text-base-content/70">
          {post.author.name}
          <span aria-hidden="true"> · </span>
          <time dateTime={post.createdAt}>{formatDateTime(post.createdAt)}</time>
        </p>
        {image ? (
          <img
            src={image}
            alt=""
            className="h-auto max-h-56 w-auto max-w-full self-center rounded-box object-contain"
          />
        ) : null}
        <p className="line-clamp-3 grow-0 whitespace-pre-line text-base-content/80">
          {post.content}
        </p>
        {replies.length > 0 ? (
          <section className="flex flex-col gap-3">
            <h3 className="text-lg font-semibold">Respostas</h3>
            <ul className="list rounded-box bg-base-100">
              {replies.map((reply) => (
                <li key={reply.id} className="list-row">
                  <div>
                    <p className="font-medium">{reply.author.name}</p>
                    <time
                      dateTime={reply.createdAt}
                      className="text-sm text-base-content/60"
                    >
                      {formatDateTime(reply.createdAt)}
                    </time>
                  </div>
                  <p className="list-col-wrap whitespace-pre-wrap break-words">
                    {reply.content}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <div className="card-actions">
          <span className="badge badge-ghost">
            {countLabel(post.likesCount, "curtida", "curtidas")}
          </span>
          <span className="badge badge-ghost">
            {countLabel(post.repliesCount, "resposta", "respostas")}
          </span>
        </div>
      </div>
    </article>
  );
}
