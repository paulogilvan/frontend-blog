import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions/logout";
import { Avatar } from "@/components/avatar";
import { CheckoutButton } from "@/components/checkout-button";
import { DiscardStaleSession } from "@/components/discard-stale-session";
import { PremiumBadge } from "@/components/premium-badge";
import type { Me } from "@/libs/api";
import { givenName } from "@/libs/format";
import { getSession } from "@/libs/session";

export function Header() {
  return (
    <header className="border-b border-base-300 bg-base-100">
      <div className="navbar mx-auto w-full max-w-5xl px-4 sm:px-6">
        <div className="navbar-start w-auto">
          <Link href="/" className="text-xl font-bold tracking-tight text-primary">
            Blog Fullstack
          </Link>
        </div>
        <div className="navbar-end w-auto flex-1 items-center justify-end gap-2">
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
  try {
    const session = await getSession();

    if (session.status === "authenticated") {
      return (
        <MemberLinks user={session.user} />
      );
    }

    return (
      <>
        {session.status === "stale" ? <DiscardStaleSession /> : null}
        <GuestLinks />
      </>
    );
  } catch {
    return <MemberLinks />;
  }
}

function MemberLinks({ user }: { user?: Me }) {
  const premium = user?.premium;

  return (
    <>
      {premium === false ? (
        <div className="hidden sm:block">
          <CheckoutButton />
        </div>
      ) : null}
      {premium === true ? (
        <span className="hidden sm:inline-flex">
          <PremiumBadge />
        </span>
      ) : null}
      <Link href="/posts/novo" className="btn btn-primary">
        Criar post
      </Link>
      <UserMenu user={user} />
    </>
  );
}

function UserMenu({ user }: { user?: Me }) {
  return (
    <>
      <button
        type="button"
        className="btn btn-ghost px-1 sm:pr-3"
        popoverTarget="user-menu"
        style={{ anchorName: "--user-menu" }}
        aria-label={user ? `Abrir menu de ${givenName(user.name)}` : "Abrir menu"}
      >
        {user ? (
          <>
            <Avatar id={user.id} name={user.name} />
            <span className="hidden sm:inline">{givenName(user.name)}</span>
          </>
        ) : (
          "Menu"
        )}
      </button>
      <div
        id="user-menu"
        popover="auto"
        className="dropdown dropdown-end mt-2 w-56 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg"
        style={{ positionAnchor: "--user-menu" }}
      >
        {user?.premium === false ? (
          <div className="sm:hidden">
            <CheckoutButton className="btn btn-warning mb-1 w-full" />
          </div>
        ) : null}
        {user?.premium === true ? (
          <div className="px-4 py-2 sm:hidden">
            <PremiumBadge />
          </div>
        ) : null}
        <form action={logout}>
          <button type="submit" className="btn btn-ghost w-full justify-start">
            Sair
          </button>
        </form>
      </div>
    </>
  );
}

function GuestLinks() {
  return (
    <>
      <Link href="/login" className="btn btn-ghost">
        Login
      </Link>
      <Link href="/cadastro" className="btn btn-primary">
        Cadastro
      </Link>
    </>
  );
}
