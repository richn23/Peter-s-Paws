"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";

// A small map with a pin fixed in the middle. Moving the map moves the spot.

function Sync({ pos, onMove }: { pos: [number, number]; onMove: (p: [number, number]) => void }) {
  const map = useMap();

  useEffect(() => {
    const c = map.getCenter();
    if (Math.abs(c.lat - pos[0]) > 1e-6 || Math.abs(c.lng - pos[1]) > 1e-6) {
      map.setView(pos, map.getZoom(), { animate: true });
    }
  }, [pos, map]);

  useMapEvents({
    moveend() {
      const c = map.getCenter();
      onMove([c.lat, c.lng]);
    },
  });
  return null;
}

export default function LocationMap({ pos, onMove }: { pos: [number, number]; onMove: (p: [number, number]) => void }) {
  return (
    <div className="relative isolate h-[170px] overflow-hidden rounded-2xl border border-[#D5DECB]">
      <MapContainer center={pos} zoom={18} minZoom={15} maxZoom={19} zoomControl={false} attributionControl={false} className="h-full w-full">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} />
        <Sync pos={pos} onMove={onMove} />
      </MapContainer>
      <span className="pointer-events-none absolute left-1/2 top-1/2 z-[500] -translate-x-1/2 -translate-y-full drop-shadow">
        <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 22s-7-6.2-7-11.5A7 7 0 0 1 19 10.5C19 15.8 12 22 12 22z" fill="#2F6B3F" stroke="#FFFDF6" strokeWidth="1.5" />
          <circle cx="12" cy="10.5" r="2.6" fill="#FFFDF6" />
        </svg>
      </span>
      <span className="absolute bottom-1 right-1.5 z-[500] rounded bg-white/85 px-1 text-[9px] text-[#3C4043]">© OpenStreetMap</span>
    </div>
  );
}
