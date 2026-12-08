import { getSupabase } from "@/lib/supabase";

export type CatStatus = "ok" | "injured" | "missing";

export type Cat = {
  id: string;
  name: string | null;
  coat: string;
  pattern: string | null;
  personality: string | null;
  marks: string | null;
  neutered: string;
  sex: string;
  ear_tip: string;
  notes: string | null;
  home_building: string | null;
  photo_url: string | null;
  lat: number | null;
  lng: number | null;
  last_seen_at: string | null;
  last_seen_place: string | null;
  status: CatStatus;
  concern: string | null;
  is_memorial: boolean;
  died_on: string | null;
  memorial_note: string | null;
  created_at: string;
  /** AKA names, oldest first */
  aka: string[];
};

type CatRow = Omit<Cat, "aka"> & { cat_names: { name: string; created_at: string }[] };

const SELECT = "*, cat_names(name, created_at)";

function toCat(row: CatRow): Cat {
  const { cat_names, ...rest } = row;
  const aka = [...(cat_names ?? [])]
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((n) => n.name);
  return { ...rest, aka };
}

export async function fetchCats(): Promise<Cat[]> {
  const { data, error } = await getSupabase().from("cats").select(SELECT).order("name");
  if (error) throw new Error(error.message);
  return (data as CatRow[]).map(toCat);
}

export async function fetchCat(id: string): Promise<Cat | null> {
  const { data, error } = await getSupabase().from("cats").select(SELECT).eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? toCat(data as CatRow) : null;
}

export const MAX_AKA = 5;

export async function addAkaName(catId: string, name: string, addedBy: string) {
  const { error } = await getSupabase()
    .from("cat_names")
    .insert({ cat_id: catId, name: name.trim(), added_by: addedBy });
  if (error) {
    if (error.code === "23505") throw new Error("That name is already on the list.");
    throw new Error(error.message.includes("5 other names") ? "This cat already has 5 other names." : "Sorry, that didn't save. Please try again.");
  }
}

/** "Very Gentle" → "Very gentle". */
export function sentenceCase(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

/** "Ginger", or "Unnamed cat near Building 108" if nobody knows the name yet. */
export function displayName(cat: Pick<Cat, "name"> & { home_building?: string | null }) {
  return cat.name?.trim() || `Unnamed cat${cat.home_building ? ` near Building ${cat.home_building}` : ""}`;
}

// ---------- Coat colours ----------

export const COATS: { value: string; label: string; colour: string; eyes?: string }[] = [
  { value: "ginger", label: "Ginger", colour: "#E8913A" },
  { value: "black", label: "Black", colour: "#3C4043", eyes: "#F2C94C" },
  { value: "white", label: "White", colour: "#FFFFFF" },
  { value: "black-white", label: "Black & white", colour: "#FFFFFF" },
  { value: "ginger-white", label: "Ginger & white", colour: "#FFFFFF" },
  { value: "grey", label: "Grey", colour: "#9AA0A6" },
  { value: "tabby", label: "Tabby", colour: "#8D6E4C" },
  { value: "cream", label: "Cream", colour: "#E6C79C" },
  { value: "brown", label: "Brown", colour: "#6D4C33" },
  { value: "tortoiseshell", label: "Tortoiseshell", colour: "#5B3A29" },
  { value: "calico", label: "Calico", colour: "#D9A066" },
  { value: "other", label: "Other", colour: "#B0A898" },
  { value: "unknown", label: "Not sure", colour: "#B0A898" },
];

/** What a colour button's dot looks like, so patterns like tortoiseshell and calico show. */
export function coatSwatch(value: string): string {
  switch (value) {
    case "black-white":
      return "linear-gradient(90deg, #3C4043 50%, #FFFFFF 50%)";
    case "ginger-white":
      return "linear-gradient(90deg, #E8913A 50%, #FFFFFF 50%)";
    case "tabby":
      return "repeating-linear-gradient(45deg, #A3825C 0 3px, #5B4430 3px 5px)";
    case "tortoiseshell":
      return "radial-gradient(circle at 30% 30%, #D9822B 0 24%, transparent 26%), radial-gradient(circle at 72% 68%, #C46A1F 0 22%, transparent 24%), radial-gradient(circle at 75% 22%, #8A4B1E 0 14%, transparent 16%), #2B211C";
    case "calico":
      return "radial-gradient(circle at 28% 30%, #E8913A 0 25%, transparent 27%), radial-gradient(circle at 72% 70%, #2B2B2B 0 23%, transparent 25%), #FFFFFF";
    default:
      return coatInfo(value).colour;
  }
}

/** A cat can have more than one colour, saved as e.g. "ginger,white". */
export function coatList(coat: string): string[] {
  return coat.split(",").map((c) => c.trim()).filter(Boolean);
}

/** The cat's main colour (the first one picked), with all colours in the label. */
export function coatInfo(coat: string) {
  const all = coatList(coat).map((v) => COATS.find((c) => c.value === v)).filter((c) => c !== undefined);
  if (all.length === 0) return COATS[COATS.length - 1];
  return { ...all[0], label: all.map((c) => c.label).join(", ") };
}

// ---------- Search ----------

/** Does the cat match the search words? Looks at names, AKA names, colour and building. */
export function matchesSearch(cat: Cat, query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = [
    cat.name,
    ...cat.aka,
    coatInfo(cat.coat).label,
    cat.pattern,
    cat.home_building && `building ${cat.home_building} bldg ${cat.home_building}`,
    cat.last_seen_place,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return words.every((w) => haystack.includes(w));
}

// ---------- Dates ----------

/** "20 min ago", "5 h ago", "yesterday", "3 days ago" */
export function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 14) return `${days} days ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** "8 December 2026, 14:05" */
export function formatDateTime(iso: string) {
  return `${formatDate(iso)}, ${new Date(iso).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" })}`;
}

export function formatDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
