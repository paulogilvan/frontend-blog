import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-8 border-t border-base-300">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm text-base-content/70 sm:px-6">
        <p>Blog Fullstack</p>
        <nav aria-label="Rodapé" className="flex gap-4">
          <Link href="/" className="link link-hover">
            Posts
          </Link>
          <Link href="/posts/novo" className="link link-hover">
            Criar post
          </Link>
        </nav>
      </div>
    </footer>
  );
}
