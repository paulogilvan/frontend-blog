import type { Metadata } from "next";
import { Suspense } from "react";
import { PostList, PostListSkeleton } from "@/components/post-list";

export const metadata: Metadata = {
  title: "Posts · Blog Fullstack",
};

export default function Home(props: PageProps<"/">) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <h1 className="text-4xl font-bold tracking-tight">Posts</h1>
      <Suspense fallback={<PostListSkeleton />}>
        <PostList searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
