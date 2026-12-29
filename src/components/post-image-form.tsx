"use client";

import { useActionState, useEffect, useState, type ChangeEvent } from "react";
import { updatePostImageAction } from "@/app/actions/posts";
import type { PostImageState } from "@/libs/post-schema";

const initialState: PostImageState = {};

export function PostImageForm({
  postId,
  imageUrl,
}: {
  postId: number;
  imageUrl: string | null;
}) {
  const [state, action, pending] = useActionState(
    updatePostImageAction,
    initialState,
  );
  const [preview, setPreview] = useState<string | null>(null);
  const shown = preview ?? state.imageUrl ?? imageUrl;
  const errorId = "post-image-error";
  const hintId = "post-image-hint";

  useEffect(() => {
    if (!state.imageUrl) return;
    setPreview(null);
  }, [state.imageUrl]);

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setPreview(file ? URL.createObjectURL(file) : null);
  }

  return (
    <form
      action={action}
      aria-busy={pending}
      className="card w-full bg-base-200"
    >
      <div className="card-body">
        <h2 className="card-title text-2xl">Imagem do post</h2>
        {state.message ? (
          <div id={errorId} role="alert" className="alert alert-error">
            <span>{state.message}</span>
          </div>
        ) : null}
        {state.imageUrl && !state.message ? (
          <div role="status" className="alert alert-success">
            <span>Imagem enviada.</span>
          </div>
        ) : null}
        <input type="hidden" name="id" value={postId} />
        {shown ? (
          <img
            src={shown}
            alt=""
            className="h-auto max-h-72 w-auto max-w-full self-center rounded-box object-contain"
          />
        ) : (
          <p className="text-sm text-base-content/70">
            Este post ainda não tem imagem.
          </p>
        )}
        <fieldset className="fieldset">
          <label className="label" htmlFor="image">
            Arquivo
          </label>
          <input
            key={state.imageUrl ?? "current"}
            id="image"
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            required
            disabled={pending}
            aria-invalid={state.message ? true : undefined}
            aria-describedby={
              state.message ? `${hintId} ${errorId}` : hintId
            }
            onChange={onFileChange}
            className={
              state.message
                ? "file-input file-input-error w-full"
                : "file-input w-full"
            }
          />
          <p id={hintId} className="label">
            JPEG, PNG ou WebP, até 5 MB.
          </p>
        </fieldset>
        <button type="submit" className="btn btn-primary btn-outline w-full sm:w-fit" disabled={pending}>
          {pending ? (
            <span className="loading loading-spinner" aria-hidden="true" />
          ) : null}
          Enviar imagem
        </button>
      </div>
    </form>
  );
}
