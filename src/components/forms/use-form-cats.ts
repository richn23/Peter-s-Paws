"use client";

import { useEffect, useMemo, useState } from "react";
import { getCurrentPosition } from "@/lib/location";
import { GARDENS_CENTRE, metresBetween } from "@/lib/places";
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

/**
 * The spot for a form: starts in the middle of The Gardens and, if asked,
 * moves to the person's own location when they are in The Gardens.
 */
export function useStartingSpot(tryMyLocation: boolean) {
  const [pos, setPos] = useState<[number, number]>(GARDENS_CENTRE);

  useEffect(() => {
    if (!tryMyLocation) return;
    let alive = true;
    getCurrentPosition()
      .then((p) => {
        if (alive && metresBetween(p, GARDENS_CENTRE) < 1000) setPos(p);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [tryMyLocation]);

  return [pos, setPos] as const;
}
