"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { useMyLocation } from "@/lib/location";
import { describePlace, GARDENS_CENTRE } from "@/lib/places";

const PinMap = dynamic(() => import("@/components/forms/pin-map"), {
  ssr: false,
  loading: () => <div className="h-[240px] rounded-2xl bg-sage" />,
});
const MapPicker = dynamic(() => import("@/components/forms/map-picker"), { ssr: false });

export type LiveSpot = {
  pos: [number, number];
  /** "asking" while waiting for the phone, "live" when we have its location, "off" if it said no. */
  status: "asking" | "live" | "off";
  /** True once the person has chosen the spot themselves. */
  moved: boolean;
};

/**
 * The pin for a form. It starts at the person's live location and follows it,
 * until they move the pin. If location is off, it starts on The Gardens.
 * `start` (e.g. from a long press on the home map) sets the spot straight away.
 */
export function useLiveSpot(start: [number, number] | null = null) {
  const loc = useMyLocation();
  const [chosen, setChosen] = useState<[number, number] | null>(start);
  const spot: LiveSpot = {
    pos: chosen ?? loc.pos ?? GARDENS_CENTRE,
    status: loc.status,
    moved: chosen !== null,
  };
  const move = useCallback((p: [number, number]) => setChosen(p), []);
  return [spot, move] as const;
}

/** "25.04,55.13" from a link → a spot, or null. */
export function spotFromParam(value: string | null): [number, number] | null {
  const [lat, lng] = (value ?? "").split(",").map(Number);
  return Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 ? [lat, lng] : null;
}

/** A small map with the pin, plus a big map for choosing the spot when you're not there now. */
export function LiveLocation({ spot, onMove }: { spot: LiveSpot; onMove: (p: [number, number]) => void }) {
  const [picking, setPicking] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <PinMap pos={spot.pos} draggable onMove={onMove} />
        <button
          type="button"
          onClick={() => setPicking(true)}
          aria-label="Make the map bigger"
          className="absolute right-2 top-2 z-10 flex size-10 items-center justify-center rounded-full bg-jasmine text-forest shadow-[0_2px_6px_rgba(20,50,30,.3)]"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
          </svg>
        </button>
      </div>
      <span className="flex items-center gap-1.5 text-[14px]">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2F6B3F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
          <circle cx="12" cy="9.5" r="2.5" />
        </svg>
        {spot.status === "asking" && !spot.moved ? "Finding where you are…" : describePlace(spot.pos)}
        {spot.status === "live" && !spot.moved && <span className="text-moss"> · where you are now</span>}
      </span>
      <button
        type="button"
        onClick={() => setPicking(true)}
        className="flex h-11 items-center justify-center gap-2 rounded-full border-[1.5px] border-leaf text-[14px] font-semibold text-leaf"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z" />
          <path d="M9 4v14M15 6v14" />
        </svg>
        {spot.status === "live" && !spot.moved ? "Somewhere else? Choose on a big map" : "Choose the spot on a big map"}
      </button>
      <p className="text-[12px] text-moss">
        {spot.status === "asking" && !spot.moved
          ? "If your phone asks, tap Allow."
          : spot.status === "off" && !spot.moved
            ? "Location is off, so the pin starts in The Gardens. Choose the right spot on the big map."
            : "You can also drag the pin, or tap the small map."}
      </p>
      {picking && (
        <MapPicker
          start={spot.pos}
          onCancel={() => setPicking(false)}
          onDone={(p) => {
            onMove(p);
            setPicking(false);
          }}
        />
      )}
    </div>
  );
}
