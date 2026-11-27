"use client";

import { useEffect } from "react";
import { discardStaleSession } from "@/app/actions/session";

export function DiscardStaleSession() {
  useEffect(() => {
    void discardStaleSession();
  }, []);

  return null;
}
