// Places in The Gardens, Jebel Ali: every building, and how to describe a spot.

import { GARDENS_BUILDINGS } from "@/lib/gardens-buildings";

export const BUILDINGS = GARDENS_BUILDINGS;

/** The middle of The Gardens, used when we don't know where the person is. */
export const GARDENS_CENTRE: [number, number] = [25.0425, 55.1279];

/** Rough distance in metres (fine for short distances). */
export function metresBetween(a: [number, number], b: [number, number]) {
  const dLat = (a[0] - b[0]) * 111_320;
  const dLng = (a[1] - b[1]) * 111_320 * Math.cos((a[0] * Math.PI) / 180);
  return Math.hypot(dLat, dLng);
}

function closest(pos: [number, number]) {
  let best: { id: string; d: number } | null = null;
  for (const b of BUILDINGS) {
    const d = metresBetween(pos, [b.lat, b.lng]);
    if (!best || d < best.d) best = { id: b.id, d };
  }
  return best;
}

/** The nearest building, if the spot is in The Gardens (e.g. "104"). */
export function nearestBuilding(pos: [number, number]): string | null {
  const best = closest(pos);
  return best && best.d < 150 ? best.id : null;
}

/** "Near Building 108", or "Outside The Gardens". */
export function describePlace(pos: [number, number]) {
  const building = nearestBuilding(pos);
  return building ? `Near Building ${building}` : "Outside The Gardens";
}

/** "near Building 108" for the middle of a sentence. */
export function placeInSentence(place: string) {
  return place.charAt(0).toLowerCase() + place.slice(1);
}

export function buildingPosition(id: string): [number, number] | null {
  const b = BUILDINGS.find((x) => x.id === id);
  return b ? [b.lat, b.lng] : null;
}

/** Is the spot within The Gardens (near any building)? */
export function inGardens(pos: [number, number]) {
  return nearestBuilding(pos) !== null;
}

/** A link that opens the map at a spot. */
export function mapLink(lat: number | null, lng: number | null) {
  return lat != null && lng != null ? `/?at=${lat.toFixed(6)},${lng.toFixed(6)}` : null;
}

/** "Near me" means within this distance of the person. */
export const NEAR_ME_METRES = 300;
