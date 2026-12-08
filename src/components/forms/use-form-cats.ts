"use client";

import { useMemo } from "react";
import { useCats } from "@/lib/use-cats";

/** Living cats, most recently seen first, for the "Which cat?" row. */
export function useLivingCats() {
  const { data, error, loading, reload } = useCats();
  const cats = useMemo(
    () =>
      (data ?? [])
        .filter((c) => !c.is_memorial)
        .sort((a, b) => (b.last_seen_at ?? "").localeCompare(a.last_seen_at ?? "")),
    [data],
  );
  return { cats, error, loading, reload };
}

