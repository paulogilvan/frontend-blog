import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthFormSkeleton } from "@/components/auth-form-skeleton";
import { LoginForm } from "@/components/auth-forms";
import { safeNextPath } from "@/libs/paths";
import { redirectIfAuthenticated } from "@/libs/session";

export const metadata: Metadata = {
  title: "Login",
};

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <LoginContent searchParams={props.searchParams} />
    </Suspense>
  );
}

async function LoginContent({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const params = await searchParams;
  const next = safeNextPath(params.next);
  await redirectIfAuthenticated(next);
  return <LoginForm next={next} />;
}
