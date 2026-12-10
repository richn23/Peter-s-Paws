"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { useShowing } from "@/lib/use-showing";

// A small map with a pin. When `draggable` is on, the pin can be dragged,
// or moved by tapping the map.

const pin = L.divIcon({
  className: "",
  iconSize: [36, 36],
  iconAnchor: [18, 34],
  html: `<svg width="36" height="36" viewBox="0 0 24 24" style="filter:drop-shadow(0 2px 2px rgba(0,0,0,.3))"><path d="M12 22s-7-6.2-7-11.5A7 7 0 0 1 19 10.5C19 15.8 12 22 12 22z" fill="#2F6B3F" stroke="#FFFDF6" stroke-width="1.5"/><circle cx="12" cy="10.5" r="2.6" fill="#FFFDF6"/></svg>`,
});

function Follow({ pos, draggable, onMove }: { pos: [number, number]; draggable: boolean; onMove: (p: [number, number]) => void }) {
  const map = useMap();
  useEffect(() => {
    if (!map.getBounds().pad(-0.2).contains(pos)) map.setView(pos, map.getZoom(), { animate: true });
  }, [pos, map]);
  useMapEvents({
    click(e) {
      if (draggable) onMove([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

export default function PinMap({
  pos,
  draggable,
  onMove,
}: {
  pos: [number, number];
  draggable: boolean;
  onMove: (p: [number, number]) => void;
}) {
  const handlers = useMemo(
    () => ({
      dragend(e: L.LeafletEvent) {
        const p = (e.target as L.Marker).getLatLng();
        onMove([p.lat, p.lng]);
      },
    }),
    [onMove],
  );
  const showing = useShowing();
  if (!showing) return <div className="h-[240px] rounded-2xl bg-sage" />;

  return (
    // "isolate" keeps the map's layers underneath the Save bar when scrolling
    <div className="relative isolate h-[240px] overflow-hidden rounded-2xl border border-[#D5DECB]">
      {/* On phones one finger scrolls the page; two fingers move and zoom the map. The pin can still be dragged. */}
      <MapContainer
        center={pos}
        zoom={18}
        minZoom={15}
        maxZoom={19}
        zoomControl={false}
        attributionControl={false}
        dragging={!L.Browser.mobile}
        className="h-full w-full"
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} />
        <Marker position={pos} icon={pin} draggable={draggable} eventHandlers={handlers} />
        <Follow pos={pos} draggable={draggable} onMove={onMove} />
      </MapContainer>
      <span className="absolute bottom-1 right-1.5 z-[500] rounded bg-white/85 px-1 text-[9px] text-[#3C4043]">© OpenStreetMap</span>
    </div>
  );
}
