"use client";

import { startTransition, useActionState, useOptimistic } from "react";
import { toggleLikeAction } from "@/app/actions/posts";
import { countLabel } from "@/libs/format";
import type { LikePostState } from "@/libs/post-schema";

const initialState: LikePostState = {};

type LikeView = {
  likes: number;
  liked: boolean;
};

export function LikeButton({
  postId,
  likesCount,
  likedByMe,
}: {
  postId: number;
  likesCount: number;
  likedByMe: boolean;
}) {
  const [state, action, pending] = useActionState(
    toggleLikeAction,
    initialState,
  );
  const confirmed: LikeView = {
    likes: state.likes ?? likesCount,
    liked: state.liked ?? likedByMe,
  };
  const [optimistic, addOptimistic] = useOptimistic(
    confirmed,
    (_current, next: LikeView) => next,
  );

  function submit(formData: FormData) {
    const liking = formData.get("intent") === "like";
    startTransition(() => {
      addOptimistic({
        liked: liking,
        likes: Math.max(0, optimistic.likes + (liking ? 1 : -1)),
      });
      action(formData);
    });
  }

  return (
    <>
      <form action={submit}>
        <input type="hidden" name="id" value={postId} />
        <input
          type="hidden"
          name="intent"
          value={optimistic.liked ? "unlike" : "like"}
        />
        <button
          type="submit"
          className={optimistic.liked ? "btn btn-active" : "btn"}
          aria-pressed={optimistic.liked}
          disabled={pending}
        >
          {pending ? (
            <span className="loading loading-spinner" aria-hidden="true" />
          ) : (
            <HeartIcon filled={optimistic.liked} />
          )}
          {optimistic.liked ? "Descurtir" : "Curtir"}
          <span className="badge">
            {countLabel(optimistic.likes, "curtida", "curtidas")}
          </span>
        </button>
      </form>
      {state.message ? (
        <div role="alert" className="alert alert-error basis-full">
          <span>{state.message}</span>
        </div>
      ) : null}
    </>
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className="size-5"
      aria-hidden="true"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={filled ? 0 : 1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
      />
    </svg>
  );
}
