"use client";

import { useActionState } from "react";
import { createReplyAction } from "@/app/actions/replies";
import type { ReplyFormState } from "@/libs/post-schema";

const initialState: ReplyFormState = {};

export function ReplyForm({
  postId,
  disabled = false,
}: {
  postId: number;
  disabled?: boolean;
}) {
  const [state, action, pending] = useActionState(
    createReplyAction,
    initialState,
  );
  const value = state.values?.content ?? "";
  const errors = state.errors?.content;
  const invalid = Boolean(errors && errors.length > 0);

  return (
    <form
      action={action}
      noValidate
      aria-busy={pending || undefined}
      aria-disabled={disabled || undefined}
      className={
        disabled
          ? "flex flex-col gap-3 opacity-50"
          : "flex flex-col gap-3"
      }
    >
      <input type="hidden" name="id" value={postId} />
      {state.message ? (
        <div role="alert" className="alert alert-error">
          <span>{state.message}</span>
        </div>
      ) : null}
      <fieldset className="fieldset">
        <label className="label" htmlFor="reply-content">
          Sua resposta
        </label>
        <textarea
          key={`content:${value}`}
          id="reply-content"
          name="content"
          rows={4}
          defaultValue={value}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? "reply-content-error" : undefined}
          className={
            invalid ? "textarea textarea-error w-full" : "textarea w-full"
          }
        />
        {invalid ? (
          <div id="reply-content-error">
            {errors?.map((message) => (
              <p key={message} className="text-sm text-error">
                {message}
              </p>
            ))}
          </div>
        ) : null}
      </fieldset>
      <button
        type="submit"
        className="btn btn-primary w-fit"
        disabled={disabled || pending}
      >
        {pending ? (
          <span className="loading loading-spinner" aria-hidden="true" />
        ) : null}
        Responder
      </button>
    </form>
  );
}
