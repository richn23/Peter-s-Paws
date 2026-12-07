"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { getCurrentPosition } from "@/lib/location";
import { describePlace, GARDENS_CENTRE } from "@/lib/places";

const PinMap = dynamic(() => import("@/components/forms/pin-map"), {
  ssr: false,
  loading: () => <div className="h-[190px] rounded-2xl bg-sage" />,
});

export type LiveSpot = {
  pos: [number, number];
  /** "asking" while waiting for the phone, "live" when we have its location, "off" if it said no. */
  status: "asking" | "live" | "off";
};

/** Asks for the phone's location as soon as the form opens. If the answer is no, starts at The Gardens. */
export function useLiveSpot() {
  const [spot, setSpot] = useState<LiveSpot>({ pos: GARDENS_CENTRE, status: "asking" });

  useEffect(() => {
    let alive = true;
    getCurrentPosition()
      .then((pos) => alive && setSpot({ pos, status: "live" }))
      .catch(() => alive && setSpot({ pos: GARDENS_CENTRE, status: "off" }));
    return () => {
      alive = false;
    };
  }, []);

  return [spot, (pos: [number, number]) => setSpot((s) => ({ ...s, pos }))] as const;
}

/** Shows the pin at the phone's location. If location is off, the pin sits on The Gardens and can be dragged. */
export function LiveLocation({ spot, onMove }: { spot: LiveSpot; onMove: (p: [number, number]) => void }) {
  if (spot.status === "asking") {
    return (
      <div className="flex h-[190px] flex-col items-center justify-center gap-1 rounded-2xl bg-sage px-6 text-center text-[14px] text-forest">
        <b>Finding where you are…</b>
        <span className="text-[13px] text-moss">If your phone asks, tap Allow so the pin goes where you are.</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <PinMap pos={spot.pos} draggable={spot.status === "off"} onMove={onMove} />
      <span className="flex items-center gap-1.5 text-[14px]">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2F6B3F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
          <circle cx="12" cy="9.5" r="2.5" />
        </svg>
        {describePlace(spot.pos)}
        {spot.status === "live" && <span className="text-moss"> · your location now</span>}
      </span>
      {spot.status === "off" && (
        <p className="text-[12px] text-moss">
          Location is off, so the pin starts in The Gardens. Drag it, or tap the map, to where the cat hangs out.
        </p>
      )}
    </div>
  );
}
