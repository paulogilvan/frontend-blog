import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions/logout";
import { isLoggedIn } from "@/libs/session";

export function Header() {
  return (
    <header className="bg-base-200">
      <div className="navbar mx-auto w-full max-w-5xl px-4 sm:px-6">
        <div className="navbar-start w-auto">
          <Link href="/" className="text-xl font-semibold">
            Blog Fullstack
          </Link>
        </div>
        <div className="navbar-end w-auto flex-1 justify-end gap-2">
          <Suspense fallback={<HeaderActionsFallback />}>
            <HeaderActions />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

function HeaderActionsFallback() {
  return (
    <>
      <div className="skeleton h-10 w-24" aria-hidden="true" />
      <div className="skeleton h-10 w-28" aria-hidden="true" />
    </>
  );
}

async function HeaderActions() {
  const loggedIn = await isLoggedIn();

  if (loggedIn) {
    return (
      <>
        <Link href="/posts/novo" className="btn">
          Criar post
        </Link>
        <form action={logout}>
          <button type="submit" className="btn">
            Sair
          </button>
        </form>
      </>
    );
  }

  return (
    <>
      <Link href="/login" className="btn">
        Login
      </Link>
      <Link href="/cadastro" className="btn">
        Cadastro
      </Link>
    </>
  );
}
