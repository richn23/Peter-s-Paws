import { fetchCats, type Cat } from "@/lib/cats";
import type { Memory } from "@/lib/memories";
import type { Concern, ConcernStatus, Condition } from "@/lib/posts";
import { getSupabase } from "@/lib/supabase";

// Everything people have shared, newest first, for the Feed and the bell.

export type Sighting = {
  id: string;
  cat_id: string | null;
  place: string | null;
  lat: number | null;
  lng: number | null;
  seen_at: string;
  condition: Condition | null;
  note: string | null;
  photo_url: string | null;
  created_by: string | null;
  created_at: string;
};

type Moment = {
  id: string;
  cat_ids: string[];
  photo_urls: string[];
  caption: string | null;
  place: string | null;
  lat: number | null;
  lng: number | null;
  created_by: string | null;
  created_at: string;
};

type Update = { id: string; concern_id: string; status: ConcernStatus; note: string | null; created_by: string | null; created_at: string };
type Candle = { id: string; cat_id: string; created_by: string | null; created_at: string };

export type FeedItem =
  | { kind: "sighting"; id: string; at: string; sighting: Sighting; cat: Cat | null }
  | { kind: "moment"; id: string; at: string; moment: Moment; cats: Cat[] }
  | { kind: "concern"; id: string; at: string; concern: Concern; cat: Cat | null }
  | { kind: "memory"; id: string; at: string; memory: Memory; cat: Cat | null };

export type FeedData = {
  items: FeedItem[];
  /** "Found", "Resolved" and "Someone is checking" updates, for the bell. */
  updates: (Update & { concern: Concern | undefined; cat: Cat | null })[];
  candles: (Candle & { cat: Cat | null })[];
};

const LIMIT = 60;

export async function fetchFeed(): Promise<FeedData> {
  const db = getSupabase();
  const recent = (table: string, order = "created_at") =>
    db.from(table).select("*").order(order, { ascending: false }).limit(LIMIT);

  const [cats, s, m, c, mem, u, can] = await Promise.all([
    fetchCats(),
    recent("sightings"),
    recent("moments"),
    recent("concerns"),
    recent("memories"),
    recent("concern_updates"),
    recent("candles"),
  ]);
  for (const r of [s, m, c, mem, u, can]) if (r.error) throw new Error(r.error.message);

  const byId = new Map(cats.map((cat) => [cat.id, cat]));
  const cat = (id: string | null) => (id ? (byId.get(id) ?? null) : null);
  const concerns = (c.data ?? []) as Concern[];

  const items: FeedItem[] = [
    ...((s.data ?? []) as Sighting[]).map((x) => ({ kind: "sighting" as const, id: x.id, at: x.created_at, sighting: x, cat: cat(x.cat_id) })),
    ...((m.data ?? []) as Moment[]).map((x) => ({
      kind: "moment" as const,
      id: x.id,
      at: x.created_at,
      moment: x,
      cats: x.cat_ids.map((id) => byId.get(id)).filter((k): k is Cat => Boolean(k)),
    })),
    ...concerns.map((x) => ({ kind: "concern" as const, id: x.id, at: x.created_at, concern: x, cat: cat(x.cat_id) })),
    ...((mem.data ?? []) as Memory[]).map((x) => ({ kind: "memory" as const, id: x.id, at: x.created_at, memory: x, cat: cat(x.cat_id) })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  return {
    items,
    updates: ((u.data ?? []) as Update[]).map((x) => {
      const concern = concerns.find((k) => k.id === x.concern_id);
      return { ...x, concern, cat: cat(concern?.cat_id ?? null) };
    }),
    candles: ((can.data ?? []) as Candle[]).map((x) => ({ ...x, cat: cat(x.cat_id) })),
  };
}

export function isOpen(c: Concern) {
  return c.status === "open" || c.status === "checking";
}
