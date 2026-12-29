import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pagamento em análise",
};

export default function PremiumSuccessPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 py-12 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-warning text-warning-content">
        <svg
          viewBox="0 0 24 24"
          className="size-8"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      </span>
      <h1 className="text-3xl font-bold tracking-tight">
        Pagamento em análise
      </h1>
      <p className="text-base-content/80">
        O pagamento está sendo analisado. Você já pode fechar esta página ou
        continuar lendo.
      </p>
      <Link href="/" className="btn btn-primary mt-2">
        Voltar aos posts
      </Link>
    </div>
  );
}
