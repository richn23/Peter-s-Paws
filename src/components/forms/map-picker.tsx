"use client";

import "leaflet/dist/leaflet.css";
import type L from "leaflet";
import { useState } from "react";
import { createPortal } from "react-dom";
import { MapContainer, TileLayer, useMapEvents } from "react-leaflet";
import { describePlace } from "@/lib/places";

/** Keeps track of the spot under the pin in the middle as the map moves. */
function TrackCentre({ onMove }: { onMove: (p: [number, number]) => void }) {
  const map = useMapEvents({
    move() {
      const c = map.getCenter();
      onMove([c.lat, c.lng]);
    },
  });
  return null;
}

/** A full-screen map for choosing a spot: move the map with one finger until the pin is in the right place. */
export default function MapPicker({
  start,
  onDone,
  onCancel,
}: {
  start: [number, number];
  onDone: (p: [number, number]) => void;
  onCancel: () => void;
}) {
  const [pos, setPos] = useState(start);
  const [map, setMap] = useState<L.Map | null>(null);

  return createPortal(
    <div className="fixed inset-0 z-[5000] flex flex-col bg-sage" role="dialog" aria-modal="true" aria-label="Choose the spot">
      <div className="z-10 flex items-center gap-2 bg-forest px-3 pb-3 pt-[calc(10px+env(safe-area-inset-top))] text-jasmine">
        <button type="button" onClick={onCancel} className="h-11 px-2 text-[15px] font-semibold">
          Cancel
        </button>
        <span className="flex-1 text-center font-script text-[24px] font-bold">Where was the cat?</span>
        <span className="w-[68px]" />
      </div>

      <div className="relative flex-1">
        <MapContainer
          center={start}
          zoom={18}
          minZoom={14}
          maxZoom={19}
          zoomControl={false}
          attributionControl={false}
          ref={setMap}
          className="h-full w-full"
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} />
          <TrackCentre onMove={setPos} />
        </MapContainer>

        {/* The pin stays in the middle; the map moves under it */}
        <svg
          width="44"
          height="44"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute left-1/2 top-1/2 z-[500] -translate-x-1/2 -translate-y-full drop-shadow-md"
          aria-hidden="true"
        >
          <path d="M12 22s-7-6.2-7-11.5A7 7 0 0 1 19 10.5C19 15.8 12 22 12 22z" fill="#2F6B3F" stroke="#FFFDF6" strokeWidth="1.5" />
          <circle cx="12" cy="10.5" r="2.6" fill="#FFFDF6" />
        </svg>

        <div className="absolute right-3 top-3 z-[500] flex flex-col overflow-hidden rounded-xl bg-jasmine shadow">
          <button type="button" aria-label="Zoom in" onClick={() => map?.zoomIn()} className="size-11 border-b border-line text-xl font-bold text-forest">
            +
          </button>
          <button type="button" aria-label="Zoom out" onClick={() => map?.zoomOut()} className="size-11 text-xl font-bold text-forest">
            −
          </button>
        </div>
        <span className="absolute bottom-1 right-1.5 z-[500] rounded bg-white/85 px-1 text-[9px] text-[#3C4043]">© OpenStreetMap</span>
      </div>

      <div className="flex flex-col gap-2 bg-jasmine px-4 pb-[calc(14px+env(safe-area-inset-bottom))] pt-3">
        <span className="text-center text-[15px] font-semibold text-forest">{describePlace(pos)}</span>
        <span className="text-center text-[12px] text-moss">Move the map until the pin is where you saw the cat.</span>
        <button type="button" onClick={() => onDone(pos)} className="h-[52px] rounded-full bg-leaf text-base font-semibold text-jasmine">
          Use this spot
        </button>
      </div>
    </div>,
    document.body,
  );
}
