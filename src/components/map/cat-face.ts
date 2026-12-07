import { coatInfo } from "@/lib/cats";

// A simple drawn cat face, used until a cat has a real photo.
// Returned as text because Leaflet map pins are built from HTML.

export function catFaceSvg(coatText: string, size = 28, pattern?: string | null) {
  const { value: coat, colour, eyes = "#1F2328" } = coatInfo(coatText);
  const outline = colour === "#FFFFFF" ? ' stroke="#9AA0A6" stroke-width="0.8"' : "";
  const stripes =
    coat === "tabby" ? '<path d="M9 9.5l1 1.6M15 9.5l-1 1.6M12 8.8v1.8" stroke="#5B4430" stroke-width="0.9" stroke-linecap="round"/>' : "";
  // A white cat with patches (like Peter) gets a brown cap over the ears.
  const patches =
    coat === "white" && pattern && /patch/i.test(pattern)
      ? '<path d="M3 3l5 5h4v3.2C9 11.2 5.5 10.6 3 9.6z" fill="#7A5C43"/><path d="M21 3l-5 5h-4v3.2c3 0 6.5-.6 9-1.6z" fill="#7A5C43"/>'
      : coat === "black-white"
        ? '<path d="M3 3l5 5h8l5-5v5.5C17.5 10.4 15 10 12 10s-5.5.4-9-1.5z" fill="#3C4043"/>'
        : coat === "ginger-white"
          ? '<path d="M3 3l5 5h8l5-5v5.5C17.5 10.4 15 10 12 10s-5.5.4-9-1.5z" fill="#E8913A"/>'
          : "";
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><path d="M3 3l5 5h8l5-5v10a9 8 0 0 1-18 0z" fill="${colour}"${outline}/>${patches}${stripes}<circle cx="9" cy="13" r="1.3" fill="${eyes}"/><circle cx="15" cy="13" r="1.3" fill="${eyes}"/><path d="M11.2 15.4h1.6l-0.8 0.9z" fill="#C97A7A"/></svg>`;
}

/** Photo in a circle if there is one, otherwise the drawn face. */
export function catPinFace(cat: { coat: string; pattern: string | null; photo_url: string | null }, size: number) {
  if (cat.photo_url) {
    return `<img src="${encodeURI(cat.photo_url)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:9999px" />`;
  }
  return catFaceSvg(cat.coat, size, cat.pattern);
}
