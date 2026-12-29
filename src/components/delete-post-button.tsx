"use client";

import { useActionState, useEffect, useRef } from "react";
import { deletePostAction } from "@/app/actions/posts";
import type { DeletePostState } from "@/libs/post-schema";

const initialState: DeletePostState = {};

export function DeletePostButton({
  postId,
  title,
}: {
  postId: number;
  title: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, action, pending] = useActionState(
    deletePostAction,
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
        className="btn btn-error btn-outline"
        onClick={() => dialogRef.current?.showModal()}
      >
        Apagar
      </button>
      <dialog ref={dialogRef} className="modal" aria-labelledby="delete-post-title">
        <div className="modal-box">
          <h2 id="delete-post-title" className="text-lg font-semibold">
            Apagar este post?
          </h2>
          <p className="py-4 break-words">
            <span className="font-medium">{title}</span> será apagado, junto
            com as respostas e as curtidas.
          </p>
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
              <button
                type="submit"
                className="btn btn-error"
                disabled={pending}
              >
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
