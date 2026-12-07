"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef } from "react";
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { catFaceSvg } from "@/components/map/cat-face";
import { GARDENS_CENTRE, timeAgo, type MapCat } from "@/lib/sample-cats";

type Props = {
  cats: MapCat[];
  /** When set, the map moves to this cat and opens its card. */
  focus: { id: string; n: number } | null;
  /** The person's own position, once they tap "Show my location". */
  me: { pos: [number, number]; n: number } | null;
};

function pinIcon(cat: MapCat) {
  const face = catFaceSvg(cat.coat, cat.eyes, cat.status === "ok" ? 26 : 28);

  if (cat.status === "injured") {
    return L.divIcon({
      className: "cat-pin",
      iconSize: [96, 86],
      iconAnchor: [48, 56],
      popupAnchor: [0, -54],
      html: `<div class="pin pin-injured"><span class="pulse"></span><span class="face">${face}</span><span class="tip"></span><span class="tag">${cat.name} · hurt</span></div>`,
    });
  }
  if (cat.status === "missing") {
    return L.divIcon({
      className: "cat-pin",
      iconSize: [110, 80],
      iconAnchor: [55, 50],
      popupAnchor: [0, -48],
      html: `<div class="pin pin-missing"><span class="face">${face}</span><span class="tip"></span><span class="tag">Seen ${cat.name}?</span></div>`,
    });
  }
  return L.divIcon({
    className: "cat-pin",
    iconSize: [44, 52],
    iconAnchor: [22, 52],
    popupAnchor: [0, -50],
    html: `<div class="pin pin-ok"><span class="face">${face}</span><span class="tip"></span></div>`,
  });
}

/** Moves the map when the banner is tapped or the person asks for their location. */
function MapMover({ focus, me, cats, markers }: Props & { markers: React.RefObject<Map<string, L.Marker>> }) {
  const map = useMap();

  useEffect(() => {
    if (!focus) return;
    const cat = cats.find((c) => c.id === focus.id);
    if (!cat) return;
    map.flyTo([cat.lat, cat.lng], 18, { duration: 0.6 });
    map.once("moveend", () => markers.current.get(cat.id)?.openPopup());
  }, [focus, cats, map, markers]);

  useEffect(() => {
    if (me) map.flyTo(me.pos, 18, { duration: 0.6 });
  }, [me, map]);

  return null;
}

export default function CatMap({ cats, focus, me }: Props) {
  const markers = useRef(new Map<string, L.Marker>());

  return (
    <MapContainer
      center={GARDENS_CENTRE}
      zoom={17}
      minZoom={14}
      maxZoom={19}
      zoomControl={false}
      attributionControl={false}
      className="h-full w-full"
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} />

      {cats.map((cat) => (
        <Marker
          key={cat.id}
          position={[cat.lat, cat.lng]}
          icon={pinIcon(cat)}
          zIndexOffset={cat.status === "ok" ? 0 : 1000}
          ref={(m) => {
            if (m) markers.current.set(cat.id, m);
            else markers.current.delete(cat.id);
          }}
        >
          {/* The padding keeps the card clear of the header, banner and bottom buttons */}
          <Popup closeButton={false} autoPanPaddingTopLeft={[16, 240]} autoPanPaddingBottomRight={[16, 90]}>
            <div className="flex flex-col gap-1">
              <span className="font-script text-[22px] font-bold leading-none text-forest">{cat.name}</span>
              {cat.aka.length > 0 && (
                <span className="text-[12px] italic text-moss">AKA {cat.aka.join(", ")}</span>
              )}
              {cat.concern && (
                <span
                  className={`text-[13px] font-semibold ${cat.status === "injured" ? "text-alert" : "text-[#7A4A00]"}`}
                >
                  {cat.concern}
                </span>
              )}
              <span className="text-[13px] text-ink">
                Last seen {timeAgo(cat.lastSeenAt)}, {cat.lastSeenPlace}
              </span>
              <span className="mt-1 text-[12px] text-moss">Profiles open here in the next step.</span>
            </div>
          </Popup>
        </Marker>
      ))}

      {me && (
        <CircleMarker
          center={me.pos}
          radius={8}
          pathOptions={{ color: "#FFFFFF", weight: 3, fillColor: "#1A73E8", fillOpacity: 1 }}
        />
      )}

      <MapMover cats={cats} focus={focus} me={me} markers={markers} />
    </MapContainer>
  );
}
