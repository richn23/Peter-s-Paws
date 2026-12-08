import { getSupabase } from "@/lib/supabase";
import { getUserName } from "@/lib/user-name";

// Saving sightings, moments, concerns and new cats.
// Each function only returns once the database has really saved it.

function fail(message: string): never {
  throw new Error(message || "Sorry, that didn't save. Please check your connection and try again.");
}

export type Condition = "fine" | "hungry" | "hurt" | "not sure";

export async function saveSighting(s: {
  catId: string | null;
  pos: [number, number];
  place: string;
  seenAt: Date;
  condition: Condition | null;
  note: string;
  photoUrl: string | null;
}) {
  const { error } = await getSupabase().from("sightings").insert({
    cat_id: s.catId,
    lat: s.pos[0],
    lng: s.pos[1],
    place: s.place,
    seen_at: s.seenAt.toISOString(),
    condition: s.condition,
    note: s.note.trim() || null,
    photo_url: s.photoUrl,
    created_by: getUserName(),
  });
  if (error) fail("Sorry, the sighting didn't save. Please try again.");
}

export async function saveMoment(m: {
  catIds: string[];
  photoUrls: string[];
  caption: string;
  pos: [number, number] | null;
  place: string | null;
}) {
  const { error } = await getSupabase().from("moments").insert({
    cat_ids: m.catIds,
    photo_urls: m.photoUrls,
    caption: m.caption.trim() || null,
    lat: m.pos?.[0] ?? null,
    lng: m.pos?.[1] ?? null,
    place: m.place,
    created_by: getUserName(),
  });
  if (error) fail("Sorry, the moment didn't save. Please try again.");
}

export type ConcernKind = "hurt" | "missing" | "help";
export type ConcernStatus = "open" | "checking" | "resolved" | "found";

export type Concern = {
  id: string;
  kind: ConcernKind;
  cat_id: string | null;
  what: string | null;
  details: string | null;
  place: string | null;
  lat: number | null;
  lng: number | null;
  link: string | null;
  photo_url: string | null;
  status: ConcernStatus;
  created_by: string | null;
  created_at: string;
  updated_by: string | null;
  updated_at: string;
};

export type ConcernUpdate = {
  id: string;
  status: ConcernStatus;
  note: string | null;
  created_by: string | null;
  created_at: string;
};

export async function saveConcern(c: {
  kind: ConcernKind;
  catId: string | null;
  what: string | null;
  details: string;
  pos: [number, number] | null;
  place: string | null;
  link: string;
  photoUrl: string | null;
}): Promise<string> {
  const id = crypto.randomUUID();
  const { error } = await getSupabase().from("concerns").insert({
    id,
    kind: c.kind,
    cat_id: c.catId,
    what: c.what,
    details: c.details.trim() || null,
    lat: c.pos?.[0] ?? null,
    lng: c.pos?.[1] ?? null,
    place: c.place,
    link: c.link.trim() || null,
    photo_url: c.photoUrl,
    created_by: getUserName(),
  });
  if (error) fail("Sorry, that didn't send. Please try again.");
  return id;
}

export async function fetchConcern(id: string) {
  const db = getSupabase();
  const [c, u] = await Promise.all([
    db.from("concerns").select("*").eq("id", id).maybeSingle(),
    db.from("concern_updates").select("*").eq("concern_id", id).order("created_at"),
  ]);
  if (c.error) throw new Error(c.error.message);
  if (u.error) throw new Error(u.error.message);
  return c.data ? { concern: c.data as Concern, updates: (u.data ?? []) as ConcernUpdate[] } : null;
}

export async function fetchOpenConcerns(): Promise<Concern[]> {
  const { data, error } = await getSupabase()
    .from("concerns")
    .select("*")
    .in("status", ["open", "checking"])
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data as Concern[];
}

export async function updateConcern(id: string, status: ConcernStatus, note: string) {
  const { error } = await getSupabase().rpc("update_concern", {
    p_id: id,
    p_status: status,
    p_note: note,
    p_by: getUserName(),
  });
  if (error) fail("Sorry, that didn't save. Please try again.");
}

export async function registerCat(c: {
  name: string;
  aka: string[];
  coat: string;
  homeBuilding: string | null;
  personality: string | null;
  earTipped: boolean;
  marks: string;
  photoUrl: string | null;
  pos: [number, number];
  place: string;
  /** The sighting that puts the new cat on the map (defaults to "just now"). */
  seenAt?: Date;
  condition?: Condition | null;
  note?: string;
}): Promise<string> {
  const db = getSupabase();
  const id = crypto.randomUUID();
  const by = getUserName();
  const { error } = await db.from("cats").insert({
    id,
    name: c.name.trim() || null,
    coat: c.coat,
    home_building: c.homeBuilding,
    personality: c.personality,
    // An ear tip means the cat has been neutered.
    ...(c.earTipped ? { neutered: "yes", ear_tip: "yes" } : {}),
    marks: c.marks.trim() || null,
    photo_url: c.photoUrl,
    created_by: by,
  });
  if (error) fail("Sorry, the cat didn't save. Please try again.");

  const names = [...new Set(c.aka.map((n) => n.trim()).filter(Boolean))].slice(0, 5);
  if (names.length) {
    await db.from("cat_names").insert(names.map((name) => ({ cat_id: id, name, added_by: by })));
  }

  // Registering a cat counts as seeing it, so it appears on the map.
  await saveSighting({
    catId: id,
    pos: c.pos,
    place: c.place,
    seenAt: c.seenAt ?? new Date(),
    condition: c.condition ?? null,
    note: c.note ?? "",
    photoUrl: c.photoUrl,
  });
  return id;
}

export async function setCatPhoto(catId: string, url: string) {
  const { error } = await getSupabase().rpc("set_cat_photo", { p_cat: catId, p_url: url });
  if (error) fail("Sorry, the photo didn't save. Please try again.");
}

/** Opens WhatsApp with a ready-written message the person can send to the group. */
export function shareToWhatsApp(text: string) {
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
}
