"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";
import type { CatSighting } from "@/lib/cat-details";
import { formatDateTime as when } from "@/lib/cats";
import { describePlace } from "@/lib/places";
import { useShowing } from "@/lib/use-showing";

/** Fits the map around all the sightings. */
function FitAll({ sightings }: { sightings: CatSighting[] }) {
  const map = useMap();
  useEffect(() => {
    if (sightings.length === 1) map.setView([sightings[0].lat, sightings[0].lng], 18);
    else if (sightings.length > 1) map.fitBounds(sightings.map((s) => [s.lat, s.lng] as [number, number]), { padding: [30, 30], maxZoom: 18 });
  }, [sightings, map]);
  return null;
}

/** A pin for each sighting, newest highlighted. Tap a pin for the date, time and who saw them. */
export default function SightingsMap({ sightings }: { sightings: CatSighting[] }) {
  // Older pins first, so the newest sits on top.
  const ordered = [...sightings].reverse();
  const showing = useShowing();
  if (!showing) return <div className="h-[220px] rounded-2xl bg-sage" />;
  return (
    <div className="relative isolate h-[220px] overflow-hidden rounded-2xl border border-[#D5DECB]">
      <MapContainer
        center={[sightings[0].lat, sightings[0].lng]}
        zoom={17}
        minZoom={14}
        maxZoom={19}
        zoomControl={false}
        attributionControl={false}
        // On phones one finger scrolls the page; two fingers move and zoom the map.
        dragging={!L.Browser.mobile}
        className="h-full w-full"
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} />
        {ordered.map((s) => {
          const latest = s.id === sightings[0].id;
          return (
            <CircleMarker
              key={s.id}
              center={[s.lat, s.lng]}
              radius={latest ? 11 : 7}
              pathOptions={
                latest
                  ? { color: "#FFFDF6", weight: 3, fillColor: "#C4683F", fillOpacity: 1 }
                  : { color: "#FFFDF6", weight: 2, fillColor: "#2F6B3F", fillOpacity: 0.85 }
              }
            >
              <Popup closeButton={false}>
                <div className="flex flex-col gap-0.5 text-[13px]">
                  {latest && <b className="text-terracotta">Latest sighting</b>}
                  <span className="font-semibold text-ink">{when(s.seen_at)}</span>
                  <span className="text-moss">{describePlace([s.lat, s.lng])}</span>
                  <span className="text-moss">Seen by {s.created_by || "a neighbour"}</span>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
        <FitAll sightings={sightings} />
      </MapContainer>
      <span className="absolute bottom-1 right-1.5 z-[500] rounded bg-white/85 px-1 text-[9px] text-[#3C4043]">© OpenStreetMap</span>
    </div>
  );
}
