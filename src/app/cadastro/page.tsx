import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthFormSkeleton } from "@/components/auth-form-skeleton";
import { RegisterForm } from "@/components/auth-forms";
import { safeNextPath } from "@/libs/paths";
import { redirectIfAuthenticated } from "@/libs/session";

export const metadata: Metadata = {
  title: "Cadastro",
};

export default function RegisterPage(props: PageProps<"/cadastro">) {
  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <RegisterContent searchParams={props.searchParams} />
    </Suspense>
  );
}

async function RegisterContent({
  searchParams,
}: {
  searchParams: PageProps<"/cadastro">["searchParams"];
}) {
  const params = await searchParams;
  const next = safeNextPath(params.next);
  await redirectIfAuthenticated(next);
  return <RegisterForm next={next} />;
}
