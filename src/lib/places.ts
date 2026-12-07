// Buildings 104 to 110, The Gardens, Jebel Ali (positions from OpenStreetMap).

export const BUILDINGS: { id: string; lat: number; lng: number }[] = [
  { id: "104", lat: 25.0425284, lng: 55.1302868 },
  { id: "105", lat: 25.0413982, lng: 55.129994 },
  { id: "106", lat: 25.0413712, lng: 55.1307541 },
  { id: "107", lat: 25.0425311, lng: 55.1310191 },
  { id: "108", lat: 25.0430715, lng: 55.1305361 },
  { id: "109", lat: 25.0441047, lng: 55.1298603 },
  { id: "110", lat: 25.0445809, lng: 55.13078 },
];

export const GARDENS_CENTRE: [number, number] = [25.0431, 55.1305];

/** Rough distance in metres (fine for short distances). */
export function metresBetween(a: [number, number], b: [number, number]) {
  const dLat = (a[0] - b[0]) * 111_320;
  const dLng = (a[1] - b[1]) * 111_320 * Math.cos((a[0] * Math.PI) / 180);
  return Math.hypot(dLat, dLng);
}

/** The building within 90 m of the spot, if there is one (e.g. "104"). */
export function nearestBuilding(pos: [number, number]): string | null {
  let best: { id: string; d: number } | null = null;
  for (const b of BUILDINGS) {
    const d = metresBetween(pos, [b.lat, b.lng]);
    if (!best || d < best.d) best = { id: b.id, d };
  }
  return best && best.d < 90 ? best.id : null;
}

/** "Near Building 104", or "The Gardens" if no known building is close. */
export function describePlace(pos: [number, number]) {
  const building = nearestBuilding(pos);
  if (building) return `Near Building ${building}`;
  return metresBetween(pos, GARDENS_CENTRE) < 700 ? "The Gardens" : "Outside The Gardens";
}

export function buildingPosition(id: string): [number, number] | null {
  const b = BUILDINGS.find((x) => x.id === id);
  return b ? [b.lat, b.lng] : null;
}
