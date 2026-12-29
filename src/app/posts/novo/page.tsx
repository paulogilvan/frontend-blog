import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PostForm, PostFormSkeleton } from "@/components/post-form";
import { getSession, redirectUnlessAuthenticated } from "@/libs/session";

export const metadata: Metadata = {
  title: "Novo post",
};

export default function NewPostPage() {
  return (
    <Suspense fallback={<PostFormSkeleton />}>
      <NewPost />
    </Suspense>
  );
}

async function NewPost() {
  let session;

  try {
    session = await getSession();
  } catch {
    return <RequestError message="Não foi possível confirmar a sessão." />;
  }

  redirectUnlessAuthenticated(session, "/posts/novo");

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <Link href="/" className="btn btn-ghost -ml-4 w-fit">
        Voltar
      </Link>
      <PostForm mode="create" canCreatePremium={session.user.premium} />
    </div>
  );
}

function RequestError({ message }: { message: string }) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <Link href="/" className="btn btn-ghost -ml-4 w-fit">
        Voltar
      </Link>
      <div role="alert" className="alert alert-error">
        <span>{message}</span>
      </div>
    </div>
  );
}
