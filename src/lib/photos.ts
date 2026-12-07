import { getSupabase } from "@/lib/supabase";

// Photos are redrawn before upload. This shrinks them for phones on mobile data
// and removes hidden information inside the file, such as where it was taken.
// Kept in one place so it can use the native camera later in the app-store version.

const MAX_SIDE = 1600;

async function cleanPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't read that photo."))), "image/jpeg", 0.85),
  );
}

/** Uploads a photo and returns its web address. */
export async function uploadPhoto(file: File): Promise<string> {
  let blob: Blob;
  try {
    blob = await cleanPhoto(file);
  } catch {
    throw new Error("Sorry, we couldn't read that photo. Please try a different one.");
  }
  const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.jpg`;
  const storage = getSupabase().storage.from("photos");
  const { error } = await storage.upload(path, blob, { contentType: "image/jpeg" });
  if (error) throw new Error("The photo didn't upload. Please check your connection and try again.");
  return storage.getPublicUrl(path).data.publicUrl;
}
