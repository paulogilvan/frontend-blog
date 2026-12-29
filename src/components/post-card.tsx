import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { PremiumBadge } from "@/components/premium-badge";
import { assetUrl, type PostSummary } from "@/libs/api";
import { countLabel, formatDateTime } from "@/libs/format";

export function PostCard({
  post,
}: {
  post: PostSummary;
}) {
  const image = assetUrl(post.imageUrl);

  return (
    <article className="card relative overflow-hidden border border-base-300 bg-base-100 transition-colors focus-within:border-primary hover:border-primary">
      {image ? (
        <img
          src={image}
          alt=""
          className="aspect-2/1 w-full object-cover"
        />
      ) : null}
      <div className="card-body sm:p-8">
        <h2 className="card-title text-xl font-bold tracking-tight sm:text-2xl">
          <Link href={`/posts/${post.id}`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
          {post.premium ? <PremiumBadge small /> : null}
        </h2>
        <div className="flex items-center gap-2 text-sm text-base-content/70">
          <Avatar id={post.author.id} name={post.author.name} />
          <p>
            {post.author.name}
            <span aria-hidden="true"> · </span>
            <time dateTime={post.createdAt}>{formatDateTime(post.createdAt)}</time>
          </p>
        </div>
        <p className="line-clamp-3 grow-0 text-base leading-relaxed text-base-content/80">
          {post.content}
        </p>
        <div className="mt-2 flex gap-4 text-sm text-base-content/70">
          <span>{countLabel(post.likesCount, "curtida", "curtidas")}</span>
          <span>{countLabel(post.repliesCount, "resposta", "respostas")}</span>
        </div>
      </div>
    </article>
  );
}
