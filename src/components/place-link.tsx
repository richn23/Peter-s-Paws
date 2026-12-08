import Link from "next/link";
import { describePlace, mapLink, placeInSentence } from "@/lib/places";

/** A place name, like "near Building 108". Tapping it opens the map at that spot. */
export function PlaceLink({
  place,
  lat,
  lng,
  inSentence = false,
}: {
  place: string;
  lat: number | null;
  lng: number | null;
  /** Lowercase the first letter, for the middle of a sentence. */
  inSentence?: boolean;
}) {
  // Work it out from the pin when we can, so older posts also name the nearest building.
  const name = lat != null && lng != null ? describePlace([lat, lng]) : place;
  const text = inSentence ? placeInSentence(name) : name;
  const href = mapLink(lat, lng);
  if (!href) return <>{text}</>;
  return (
    <Link href={href} className="font-semibold text-leaf underline decoration-leaf/40 underline-offset-2">
      {text}
    </Link>
  );
}
