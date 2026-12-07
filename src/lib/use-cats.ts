"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchCat, fetchCats } from "@/lib/cats";
import { fetchFeed } from "@/lib/feed";
import { fetchOpenConcerns } from "@/lib/posts";
import { isSupabaseConfigured } from "@/lib/supabase";

type State<T> = { data: T | null; error: string | null; loading: boolean };

export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({ data: null, error: null, loading: true });
  const [n, setN] = useState(0);

  useEffect(() => {
    let alive = true;
    if (!isSupabaseConfigured) {
      Promise.resolve().then(() => {
        if (alive) setState({ data: null, loading: false, error: "The app isn't connected to the database yet." });
      });
      return;
    }
    load()
      .then((data) => alive && setState({ data, error: null, loading: false }))
      .catch((e: Error) => alive && setState({ data: null, error: e.message, loading: false }));
    return () => {
      alive = false;
    };
  }, [load, n]);

  const reload = useCallback(() => setN((x) => x + 1), []);
  return { ...state, reload };
}

/** All cats, including memorial cats. */
export function useCats() {
  return useLoad(fetchCats);
}

export function useCat(id: string) {
  const load = useCallback(() => fetchCat(id), [id]);
  return useLoad(load);
}

/** Hurt, missing and help requests that are still open. */
export function useOpenConcerns() {
  return useLoad(fetchOpenConcerns);
}

/** Sightings, moments, concerns and memories, newest first. */
export function useFeed() {
  return useLoad(fetchFeed);
}
