"use client";

import { useActionState, type ReactNode } from "react";
import { createPostAction, updatePostAction } from "@/app/actions/posts";
import { PremiumBadge } from "@/components/premium-badge";
import type { PostField, PostFormState } from "@/libs/post-schema";

const initialState: PostFormState = {};

export function PostForm({
  mode,
  postId,
  title = "",
  content = "",
  canCreatePremium = false,
  premium = false,
}: {
  mode: "create" | "edit";
  postId?: number;
  title?: string;
  content?: string;
  canCreatePremium?: boolean;
  premium?: boolean;
}) {
  const submit = mode === "create" ? createPostAction : updatePostAction;
  const [state, action, pending] = useActionState(submit, initialState);
  const titleValue = state.values?.title ?? title;
  const contentValue = state.values?.content ?? content;

  return (
    <form
      action={action}
      noValidate
      aria-busy={pending}
      className="card w-full bg-base-200"
    >
      <div className="card-body">
        <h1 className="card-title text-2xl">
          {mode === "create" ? "Novo post" : "Editar post"}
        </h1>
        {mode === "edit" ? (
          <p className="text-sm text-base-content/70">
            Atualize o título e o texto do post.
          </p>
        ) : null}
        {state.message ? (
          <div role="alert" className="alert alert-error">
            <span>{state.message}</span>
          </div>
        ) : null}
        {mode === "edit" && postId !== undefined ? (
          <input type="hidden" name="id" value={postId} />
        ) : null}
        <fieldset className="fieldset">
          <PostField
            label="Título"
            name="title"
            value={titleValue}
            errors={state.errors?.title}
            mark={mode === "edit" && premium ? <PremiumBadge small /> : null}
          />
          <PostField
            label="Conteúdo"
            name="content"
            value={contentValue}
            errors={state.errors?.content}
            multiline
          />
          {mode === "create" ? (
            <div className="flex flex-col">
              <label className="label" htmlFor="image">
                Imagem (opcional)
              </label>
              <input
                id="image"
                name="image"
                type="file"
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                aria-describedby="image-hint"
                className="file-input w-full"
              />
              <p id="image-hint" className="label">
                JPEG, PNG ou WebP, até 5 MB.
              </p>
            </div>
          ) : null}
          {mode === "create" && canCreatePremium ? (
            <label className="label cursor-pointer justify-start gap-3">
              <input
                type="checkbox"
                name="premium"
                value="true"
                className="checkbox"
              />
              <span>Post premium</span>
            </label>
          ) : null}
        </fieldset>
        <button type="submit" className="btn btn-primary w-full sm:w-fit" disabled={pending}>
          {pending ? (
            <span className="loading loading-spinner" aria-hidden="true" />
          ) : null}
          {mode === "create" ? "Publicar" : "Salvar"}
        </button>
      </div>
    </form>
  );
}

function PostField({
  label,
  name,
  value,
  errors,
  multiline = false,
  mark = null,
}: {
  label: string;
  name: PostField;
  value: string;
  errors?: string[];
  multiline?: boolean;
  mark?: ReactNode;
}) {
  const errorId = `${name}-error`;
  const invalid = Boolean(errors && errors.length > 0);
  const describedBy = invalid ? errorId : undefined;

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-2">
        <label className="label" htmlFor={name}>
          {label}
        </label>
        {mark}
      </div>
      {multiline ? (
        <textarea
          key={`${name}:${value}`}
          id={name}
          name={name}
          rows={8}
          defaultValue={value}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={
            invalid
              ? "textarea textarea-error min-h-40 w-full"
              : "textarea min-h-40 w-full"
          }
        />
      ) : (
        <input
          key={`${name}:${value}`}
          id={name}
          name={name}
          type="text"
          defaultValue={value}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={invalid ? "input input-error w-full" : "input w-full"}
        />
      )}
      {invalid ? (
        <div id={errorId}>
          {errors?.map((message) => (
            <p key={message} className="text-sm text-error">
              {message}
            </p>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function PostFormSkeleton({ image = false }: { image?: boolean }) {
  return (
    <div
      className="flex flex-col gap-6"
      aria-busy="true"
      aria-label="Carregando formulário"
    >
      <div className="skeleton h-10 w-24" />
      <div className="card w-full bg-base-200">
        <div className="card-body gap-3">
          <div className="skeleton h-8 w-40" />
          <div className="skeleton h-4 w-2/3" />
          <div className="skeleton h-12 w-full" />
          <div className="skeleton h-40 w-full" />
          <div className="skeleton h-10 w-full" />
        </div>
      </div>
      {image ? (
        <div className="card w-full bg-base-200">
          <div className="card-body gap-3">
            <div className="skeleton h-8 w-40" />
            <div className="skeleton h-40 w-full" />
            <div className="skeleton h-12 w-full" />
            <div className="skeleton h-10 w-full" />
          </div>
        </div>
      ) : null}
    </div>
  );
}
