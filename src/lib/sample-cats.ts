// Pretend cats so we can see the map working.
// In Step 5 these are replaced by real cats from the database.

export type CatStatus = "ok" | "injured" | "missing";

export type MapCat = {
  id: string;
  name: string;
  aka: string[];
  /** Coat colour for the drawn face, until real photos arrive. */
  coat: string;
  eyes?: string;
  /** Where the cat was last confirmed seen. */
  lat: number;
  lng: number;
  lastSeenAt: string; // ISO date
  lastSeenPlace: string;
  status: CatStatus;
  /** Short note shown for an injured or missing cat. */
  concern?: string;
};

/** Buildings 104 to 110, The Gardens, Jebel Ali (from OpenStreetMap). */
export const GARDENS_CENTRE: [number, number] = [25.0431, 55.1305];

export function getSampleCats(): MapCat[] {
  return [
    {
      id: "ginger",
      name: "Ginger",
      aka: ["Marmalade", "Sunny"],
      coat: "#E8913A",
      lat: 25.0427,
      lng: 55.1298,
      lastSeenAt: "2026-12-07T10:00:00+04:00",
      lastSeenPlace: "by the jasmine near Building 104",
      status: "ok",
    },
    {
      id: "shadow",
      name: "Shadow",
      aka: [],
      coat: "#3C4043",
      eyes: "#F9AB00",
      lat: 25.0443,
      lng: 55.1303,
      lastSeenAt: "2026-12-07T11:40:00+04:00",
      lastSeenPlace: "by Building 110",
      status: "ok",
    },
    {
      id: "snowy",
      name: "Snowy",
      aka: ["Snowball"],
      coat: "#FFFFFF",
      lat: 25.0411,
      lng: 55.1305,
      lastSeenAt: "2026-12-06T16:00:00+04:00",
      lastSeenPlace: "the door of Building 106",
      status: "ok",
    },
    {
      id: "mocha",
      name: "Mocha",
      aka: [],
      coat: "#8D6E4C",
      lat: 25.0416,
      lng: 55.1296,
      lastSeenAt: "2026-12-07T07:00:00+04:00",
      lastSeenPlace: "the courtyard by Building 105",
      status: "ok",
    },
    {
      id: "luna",
      name: "Luna",
      aka: [],
      coat: "#9AA0A6",
      lat: 25.0433,
      lng: 55.1308,
      lastSeenAt: "2026-12-07T11:25:00+04:00",
      lastSeenPlace: "near Building 108",
      status: "injured",
      concern: "Luna is limping. Can you help?",
    },
    {
      id: "biscuit",
      name: "Biscuit",
      aka: ["Cookie"],
      coat: "#E6C79C",
      lat: 25.0423,
      lng: 55.1314,
      lastSeenAt: "2026-12-05T18:00:00+04:00",
      lastSeenPlace: "behind Building 107",
      status: "missing",
      concern: "Missing since Sunday.",
    },
  ];
}

/** "20 min ago", "5 h ago", "2 days ago" */
export function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "yesterday" : `${days} days ago`;
}
