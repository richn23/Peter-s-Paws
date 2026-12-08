// Editing a cat's details (with history and undo), comments, and where a cat has been seen.

import { getSupabase } from "@/lib/supabase";

// ---------- Details anyone can edit ----------

export type EditableField = "home_building" | "personality" | "coat" | "sex" | "neutered" | "ear_tip" | "marks" | "notes";

export const FIELD_LABELS: Record<EditableField, string> = {
  home_building: "Home patch",
  personality: "Personality",
  coat: "Colour",
  sex: "Sex",
  neutered: "Neutered",
  ear_tip: "Ear tip",
  marks: "Marks",
  notes: "Notes",
};

/** Choices for the yes/no style details. "unknown" shows as "Not sure". */
export const CHOICES: Partial<Record<EditableField, { value: string; label: string }[]>> = {
  sex: [
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
    { value: "unknown", label: "Not sure" },
  ],
  neutered: [
    { value: "yes", label: "Yes" },
    { value: "no", label: "No" },
    { value: "unknown", label: "Not sure" },
  ],
  ear_tip: [
    { value: "yes", label: "Yes" },
    { value: "no", label: "No" },
    { value: "unknown", label: "Not sure" },
  ],
};

export type CatEdit = {
  id: string;
  cat_id: string;
  field: EditableField;
  old_value: string | null;
  new_value: string | null;
  edited_by: string | null;
  undone: boolean;
  created_at: string;
};

export async function fetchCatEdits(catId: string): Promise<CatEdit[]> {
  const { data, error } = await getSupabase()
    .from("cat_edits")
    .select("*")
    .eq("cat_id", catId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw new Error("We couldn't load the changes.");
  return (data ?? []) as CatEdit[];
}

export async function editCat(catId: string, field: EditableField, value: string, by: string) {
  const { error } = await getSupabase().rpc("edit_cat", { p_cat: catId, p_field: field, p_value: value, p_by: by });
  if (error) throw new Error(friendly(error.message, "Sorry, that didn't save. Please try again."));
}

export async function undoCatEdit(editId: string, by: string) {
  const { error } = await getSupabase().rpc("undo_cat_edit", { p_edit: editId, p_by: by });
  if (error) throw new Error(friendly(error.message, "Sorry, that couldn't be undone. Please try again."));
}

/** Show our own database messages as they are; hide technical ones. */
function friendly(message: string, fallback: string) {
  return /^[A-Z][^_]*[.?]$/.test(message) ? message : fallback;
}

// ---------- Where a cat has been seen ----------

export type CatSighting = {
  id: string;
  lat: number;
  lng: number;
  place: string | null;
  seen_at: string;
  created_by: string | null;
};

export async function fetchCatSightings(catId: string): Promise<CatSighting[]> {
  const { data, error } = await getSupabase()
    .from("sightings")
    .select("id, lat, lng, place, seen_at, created_by")
    .eq("cat_id", catId)
    .not("lat", "is", null)
    .order("seen_at", { ascending: false })
    .limit(100);
  if (error) throw new Error("We couldn't load the sightings.");
  return (data ?? []) as CatSighting[];
}

// ---------- Comments ----------

export type Comment = { id: string; cat_id: string; text: string; created_by: string | null; owner_hash: string; created_at: string };

const DEVICE_KEY = "peterpaws.device";

/** A random secret kept on this phone, so you can delete your own comments. */
function deviceToken() {
  let token = localStorage.getItem(DEVICE_KEY);
  if (!token) {
    token = `${crypto.randomUUID()}${crypto.randomUUID()}`;
    localStorage.setItem(DEVICE_KEY, token);
  }
  return token;
}

/** The fingerprint of this phone's secret, to spot which comments are yours. */
export async function myCommentHash(): Promise<string | null> {
  const token = localStorage.getItem(DEVICE_KEY);
  if (!token || !crypto.subtle) return null;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function fetchComments(catId: string): Promise<Comment[]> {
  const { data, error } = await getSupabase()
    .from("comments")
    .select("*")
    .eq("cat_id", catId)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error("We couldn't load the comments.");
  return (data ?? []) as Comment[];
}

export async function addComment(catId: string, text: string, by: string) {
  const { error } = await getSupabase().rpc("add_comment", { p_cat: catId, p_text: text.trim(), p_by: by, p_token: deviceToken() });
  if (error) throw new Error(friendly(error.message, "Sorry, your comment didn't post. Please try again."));
}

export async function deleteComment(id: string) {
  const { error } = await getSupabase().rpc("delete_comment", { p_id: id, p_token: deviceToken() });
  if (error) throw new Error(friendly(error.message, "Sorry, that didn't delete. Please try again."));
}
