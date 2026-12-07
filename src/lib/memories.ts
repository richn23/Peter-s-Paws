import { getSupabase } from "@/lib/supabase";
import { getUserName } from "@/lib/user-name";

// Memories, photos and candles for cats who have died.

export type Memory = {
  id: string;
  cat_id: string;
  text: string | null;
  photo_url: string | null;
  source: "app" | "whatsapp";
  created_by: string | null;
  created_at: string;
};

export type Memorial = { memories: Memory[]; candles: number };

export async function fetchMemorial(catId: string): Promise<Memorial> {
  const db = getSupabase();
  const [m, c] = await Promise.all([
    db.from("memories").select("*").eq("cat_id", catId).order("created_at"),
    db.from("candles").select("id", { count: "exact", head: true }).eq("cat_id", catId),
  ]);
  if (m.error) throw new Error(m.error.message);
  if (c.error) throw new Error(c.error.message);
  return { memories: (m.data ?? []) as Memory[], candles: c.count ?? 0 };
}

/** Counts for the Memory gallery: memories, candles and photos per cat. */
export async function fetchMemorialCounts(): Promise<Record<string, { memories: number; candles: number; photos: number }>> {
  const db = getSupabase();
  const [m, c] = await Promise.all([
    db.from("memories").select("cat_id, text, photo_url"),
    db.from("candles").select("cat_id"),
  ]);
  if (m.error) throw new Error(m.error.message);
  if (c.error) throw new Error(c.error.message);
  const counts: Record<string, { memories: number; candles: number; photos: number }> = {};
  const get = (id: string) => (counts[id] ??= { memories: 0, candles: 0, photos: 0 });
  for (const row of m.data ?? []) {
    if (row.text) get(row.cat_id).memories++;
    if (row.photo_url) get(row.cat_id).photos++;
  }
  for (const row of c.data ?? []) get(row.cat_id).candles++;
  return counts;
}

export async function addMemory(catId: string, text: string, photoUrl: string | null) {
  const { error } = await getSupabase()
    .from("memories")
    .insert({ cat_id: catId, text: text.trim() || null, photo_url: photoUrl, created_by: getUserName() });
  if (error) throw new Error("Sorry, that didn't save. Please try again.");
}

// ---------- Candles ----------
// Remember on this phone which cats you've lit a candle for, so the button can say so.

const LIT_KEY = "peterpaws.candles";

export function litCandleFor(catId: string): boolean {
  try {
    return (JSON.parse(localStorage.getItem(LIT_KEY) ?? "[]") as string[]).includes(catId);
  } catch {
    return false;
  }
}

export async function lightCandle(catId: string) {
  const { error } = await getSupabase().from("candles").insert({ cat_id: catId, created_by: getUserName() });
  if (error) throw new Error("Sorry, the candle didn't light. Please try again.");
  try {
    const lit = JSON.parse(localStorage.getItem(LIT_KEY) ?? "[]") as string[];
    localStorage.setItem(LIT_KEY, JSON.stringify([...new Set([...lit, catId])]));
  } catch {
    // Storage blocked: the candle is still saved.
  }
}

// ---------- Adding a memorial ----------

/** Makes a memorial for a cat already in the app, or for a new cat. Returns the cat's id. */
export async function addMemorial(m: {
  catId: string | null;
  name: string;
  coat: string;
  homeBuilding: string | null;
  photoUrl: string | null;
  diedOn: string | null;
  note: string;
}): Promise<string> {
  const { data, error } = await getSupabase().rpc("add_memorial", {
    p_cat: m.catId,
    p_name: m.name.trim() || null,
    p_coat: m.coat || null,
    p_home_building: m.homeBuilding,
    p_photo_url: m.photoUrl,
    p_died_on: m.diedOn,
    p_note: m.note.trim() || null,
    p_by: getUserName(),
  });
  if (error) throw new Error("Sorry, the memorial didn't save. Please try again.");
  return data as string;
}
