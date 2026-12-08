"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { useMyLocation } from "@/lib/location";
import { describePlace, GARDENS_CENTRE } from "@/lib/places";

const PinMap = dynamic(() => import("@/components/forms/pin-map"), {
  ssr: false,
  loading: () => <div className="h-[190px] rounded-2xl bg-sage" />,
});

export type LiveSpot = {
  pos: [number, number];
  /** "asking" while waiting for the phone, "live" when we have its location, "off" if it said no. */
  status: "asking" | "live" | "off";
  /** True once the person has dragged the pin themselves. */
  moved: boolean;
};

/**
 * The pin for a form. It starts at the person's live location and follows it,
 * until they drag the pin to adjust it. If location is off, it starts on The Gardens.
 */
export function useLiveSpot() {
  const loc = useMyLocation();
  const [dragged, setDragged] = useState<[number, number] | null>(null);
  const spot: LiveSpot = {
    pos: dragged ?? loc.pos ?? GARDENS_CENTRE,
    status: loc.status,
    moved: dragged !== null,
  };
  const move = useCallback((p: [number, number]) => setDragged(p), []);
  return [spot, move] as const;
}

/** A small map with the pin. It can always be dragged (or the map tapped) to adjust it. */
export function LiveLocation({ spot, onMove }: { spot: LiveSpot; onMove: (p: [number, number]) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <PinMap pos={spot.pos} draggable onMove={onMove} />
      <span className="flex items-center gap-1.5 text-[14px]">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2F6B3F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
          <circle cx="12" cy="9.5" r="2.5" />
        </svg>
        {spot.status === "asking" && !spot.moved ? "Finding where you are…" : describePlace(spot.pos)}
        {spot.status === "live" && !spot.moved && <span className="text-moss"> · where you are now</span>}
      </span>
      <p className="text-[12px] text-moss">
        {spot.status === "asking"
          ? "If your phone asks, tap Allow."
          : spot.status === "off"
            ? "Location is off, so the pin starts in The Gardens. Drag it, or tap the map, to the right spot."
            : "Drag the pin, or tap the map, if the cat was somewhere else."}{" "}
        Use two fingers to move the map.
      </p>
    </div>
  );
}
