import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions/logout";
import { CheckoutButton } from "@/components/checkout-button";
import { DiscardStaleSession } from "@/components/discard-stale-session";
import { PremiumBadge } from "@/components/premium-badge";
import { dailyInitialsColor, givenName, nameInitials } from "@/libs/format";
import { getSession } from "@/libs/session";

export function Header() {
  return (
    <header className="bg-base-200">
      <div className="navbar mx-auto w-full max-w-5xl px-4 sm:px-6">
        <div className="navbar-start w-auto">
          <Link href="/" className="text-xl font-semibold">
            Blog Fullstack
          </Link>
        </div>
        <div className="navbar-end w-auto flex-1 flex-wrap items-center justify-end gap-2">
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
        <MemberLinks name={session.user.name} premium={session.user.premium} />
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

function MemberLinks({
  name,
  premium,
}: {
  name?: string;
  premium?: boolean;
}) {
  return (
    <>
      {premium === false ? <CheckoutButton /> : null}
      {premium === true ? <PremiumBadge /> : null}
      <Link href="/posts/novo" className="btn">
        Criar post
      </Link>
      <form action={logout}>
        <button type="submit" className="btn">
          Sair
        </button>
      </form>
      {name ? <UserBadge name={name} /> : null}
    </>
  );
}

function UserBadge({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-2 rounded-full bg-base-100 py-1 pr-3 pl-1 text-base-content">
      <div className="avatar avatar-placeholder">
        <div
          className={`mask mask-circle h-8 w-8 text-sm font-semibold ${dailyInitialsColor()}`}
        >
          <span>{nameInitials(name)}</span>
        </div>
      </div>
      <span className="text-sm font-medium">{givenName(name)}</span>
    </div>
  );
}

function GuestLinks() {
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
