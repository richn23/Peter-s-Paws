// A simple drawn cat face, used on pins until real photos arrive.
// Returned as text because Leaflet pins are built from HTML.

export function catFaceSvg(coat: string, eyes = "#1F2328", size = 28) {
  const outline = coat.toUpperCase() === "#FFFFFF" ? ' stroke="#9AA0A6" stroke-width="0.8"' : "";
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><path d="M3 3l5 5h8l5-5v10a9 8 0 0 1-18 0z" fill="${coat}"${outline}/><circle cx="9" cy="13" r="1.3" fill="${eyes}"/><circle cx="15" cy="13" r="1.3" fill="${eyes}"/><path d="M11.2 15.4h1.6l-0.8 0.9z" fill="#C97A7A"/></svg>`;
}
