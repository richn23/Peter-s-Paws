// Saving a photo to the phone, kept in one place so it can be swapped for the
// native version when the app goes to the app stores.

/** Opens the phone's share sheet (where "Save Image" lives), or downloads the photo. */
export async function savePhoto(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("We couldn't get that photo. Please try again.");
  const blob = await res.blob();
  const ext = blob.type.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
  const file = new File([blob], `peter-paws-${Date.now()}.${ext}`, { type: blob.type });

  if (typeof navigator !== "undefined" && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (err) {
      if ((err as Error).name === "AbortError") return; // They closed the share sheet.
    }
  }

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
