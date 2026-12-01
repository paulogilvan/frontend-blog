import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pagamento em análise",
};

export default function PremiumSuccessPage() {
  return (
    <div role="status" className="alert">
      <span>
        O pagamento está sendo analisado. Você já pode fechar esta página.
      </span>
    </div>
  );
}
