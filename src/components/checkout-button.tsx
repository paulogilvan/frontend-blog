"use client";

import { useActionState } from "react";
import {
  startCheckoutAction,
  type CheckoutState,
} from "@/app/actions/checkout";

const initialState: CheckoutState = {};

export function CheckoutButton({
  className = "btn btn-warning",
}: {
  className?: string;
}) {
  const [state, action, pending] = useActionState(
    startCheckoutAction,
    initialState,
  );

  return (
    <form action={action} className="flex flex-col gap-1">
      <button type="submit" className={className} disabled={pending}>
        {pending ? (
          <span className="loading loading-spinner" aria-hidden="true" />
        ) : null}
        Seja premium
      </button>
      {state.message ? (
        <p role="alert" className="text-sm text-error">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
