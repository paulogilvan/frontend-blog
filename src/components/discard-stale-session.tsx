"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { discardStaleSession } from "@/app/actions/session";

export function DiscardStaleSession() {
  const router = useRouter();

  useEffect(() => {
    let active = true;

    void discardStaleSession().then((discarded) => {
      if (active && discarded) router.refresh();
    });

    return () => {
      active = false;
    };
  }, [router]);

  return null;
}
