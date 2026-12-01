"use server";

import { redirect } from "next/navigation";
import { createCheckout, isApiError } from "@/libs/api";
import { authHref } from "@/libs/paths";
import { getSession, redirectUnlessAuthenticated } from "@/libs/session";

export type CheckoutState = {
  message?: string;
};

export async function startCheckoutAction(
  _state: CheckoutState,
): Promise<CheckoutState> {
  let session;

  try {
    session = await getSession();
  } catch {
    return { message: "O serviço está indisponível. Tente de novo." };
  }

  redirectUnlessAuthenticated(session, "/");

  let url = "";

  try {
    const checkout = await createCheckout();
    url = typeof checkout.url === "string" ? checkout.url.trim() : "";
  } catch (error) {
    if (isApiError(error) && error.status === 401) {
      redirect(authHref("/login", "/"));
    }

    if (isApiError(error) && (error.status === 0 || error.status >= 500)) {
      return { message: "O serviço está indisponível. Tente de novo." };
    }

    return { message: "Não foi possível iniciar o pagamento. Tente de novo." };
  }

  if (!isHttpsUrl(url)) {
    return { message: "Não foi possível iniciar o pagamento. Tente de novo." };
  }

  redirect(url);
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}
