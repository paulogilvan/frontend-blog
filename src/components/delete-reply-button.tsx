"use client";

import { useActionState, useEffect, useRef } from "react";
import { deleteReplyAction } from "@/app/actions/replies";
import type { DeleteReplyState } from "@/libs/post-schema";

const initialState: DeleteReplyState = {};

export function DeleteReplyButton({
  postId,
  replyId,
  content,
}: {
  postId: number;
  replyId: number;
  content: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = `delete-reply-${replyId}`;
  const [state, action, pending] = useActionState(
    deleteReplyAction,
    initialState,
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !state.message || dialog.open) return;
    dialog.showModal();
  }, [state.message]);

  return (
    <>
      <button
        type="button"
        className="btn btn-error btn-ghost btn-sm shrink-0"
        aria-label="Apagar sua resposta"
        onClick={() => dialogRef.current?.showModal()}
      >
        Apagar
      </button>
      <dialog ref={dialogRef} className="modal" aria-labelledby={titleId}>
        <div className="modal-box">
          <h2 id={titleId} className="text-lg font-semibold">
            Apagar esta resposta?
          </h2>
          <p className="py-4 line-clamp-3 break-words">{content}</p>
          {state.message ? (
            <div role="alert" className="alert alert-error">
              <span>{state.message}</span>
            </div>
          ) : null}
          <div className="modal-action">
            <form method="dialog">
              <button type="submit" className="btn" disabled={pending}>
                Cancelar
              </button>
            </form>
            <form action={action}>
              <input type="hidden" name="id" value={postId} />
              <input type="hidden" name="replyId" value={replyId} />
              <button type="submit" className="btn btn-error" disabled={pending}>
                {pending ? (
                  <span
                    className="loading loading-spinner"
                    aria-hidden="true"
                  />
                ) : null}
                Apagar
              </button>
            </form>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button type="submit">Fechar</button>
        </form>
      </dialog>
    </>
  );
}
