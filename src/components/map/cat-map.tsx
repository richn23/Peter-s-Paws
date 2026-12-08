"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { catPinFace } from "@/components/map/cat-face";
import { displayName, timeAgo, type Cat } from "@/lib/cats";

import { GARDENS_CENTRE } from "@/lib/places";
import { useShowing } from "@/lib/use-showing";

/** A cat that has a place on the map, plus its open concern if there is one. */
export type PinnedCat = Cat & { lat: number; lng: number; concernId?: string; unknown?: boolean };

type Props = {
  cats: PinnedCat[];
  /** When set, the map moves to this cat and opens its card. */
  focus: { id: string; n: number } | null;
  /** The person's live position (the blue dot). */
  me: [number, number] | null;
  /** When set, the map moves here (the person, or the locate button). */
  centre: { pos: [number, number]; n: number } | null;
  /** A spot opened from a place link, shown with a marker. */
  spot: [number, number] | null;
  /** A pin dropped with a long press. */
  dropped?: [number, number] | null;
  onLongPress?: (p: [number, number]) => void;
};

const droppedIcon = L.divIcon({
  className: "",
  iconSize: [40, 40],
  iconAnchor: [20, 38],
  html: `<svg width="40" height="40" viewBox="0 0 24 24" style="filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))"><path d="M12 22s-7-6.2-7-11.5A7 7 0 0 1 19 10.5C19 15.8 12 22 12 22z" fill="#C4683F" stroke="#FFFDF6" stroke-width="1.5"/><circle cx="12" cy="10.5" r="2.6" fill="#FFFDF6"/></svg>`,
});

/** Press and hold on the map (or right-click on a computer) to drop a pin. */
function LongPress({ onPress }: { onPress: (p: [number, number]) => void }) {
  const map = useMap();
  useEffect(() => {
    const el = map.getContainer();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let start: [number, number] | null = null;
    const clear = () => {
      clearTimeout(timer);
      start = null;
    };
    const down = (e: PointerEvent) => {
      // A second finger means pinch-zoom, not a long press.
      if (!e.isPrimary || (e.target as HTMLElement).closest(".leaflet-marker-icon")) return clear();
      start = [e.clientX, e.clientY];
      timer = setTimeout(() => {
        const p = map.mouseEventToLatLng(e);
        onPress([p.lat, p.lng]);
        navigator.vibrate?.(30);
      }, 550);
    };
    const move = (e: PointerEvent) => {
      if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 10) clear();
    };
    const rightClick = (e: L.LeafletMouseEvent) => onPress([e.latlng.lat, e.latlng.lng]);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", clear);
    el.addEventListener("pointercancel", clear);
    map.on("contextmenu", rightClick);
    map.on("movestart zoomstart", clear);
    return () => {
      clear();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", clear);
      el.removeEventListener("pointercancel", clear);
      map.off("contextmenu", rightClick);
      map.off("movestart zoomstart", clear);
    };
  }, [map, onPress]);
  return null;
}

function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function pinIcon(cat: PinnedCat) {
  const name = escapeHtml(displayName(cat));

  if (cat.status === "injured") {
    return L.divIcon({
      className: "cat-pin",
      iconSize: [110, 86],
      iconAnchor: [55, 56],
      popupAnchor: [0, -54],
      html: `<div class="pin pin-injured"><span class="pulse"></span><span class="face">${catPinFace(cat, 28)}</span><span class="tip"></span><span class="tag">${name} · hurt</span></div>`,
    });
  }
  if (cat.status === "missing") {
    return L.divIcon({
      className: "cat-pin",
      iconSize: [120, 80],
      iconAnchor: [60, 50],
      popupAnchor: [0, -48],
      html: `<div class="pin pin-missing"><span class="face">${catPinFace(cat, 28)}</span><span class="tip"></span><span class="tag">Seen ${name}?</span></div>`,
    });
  }
  return L.divIcon({
    className: "cat-pin",
    iconSize: [44, 52],
    iconAnchor: [22, 52],
    popupAnchor: [0, -50],
    html: `<div class="pin pin-ok"><span class="face">${catPinFace(cat, 26)}</span><span class="tip"></span></div>`,
  });
}

/** Moves the map when the banner is tapped or the person asks for their location. */
function MapMover({ focus, centre, spot, cats, markers }: Omit<Props, "me"> & { markers: React.RefObject<Map<string, L.Marker>> }) {
  const map = useMap();

  useEffect(() => {
    if (!focus) return;
    const cat = cats.find((c) => c.id === focus.id);
    if (!cat) return;
    map.flyTo([cat.lat, cat.lng], 18, { duration: 0.6 });
    map.once("moveend", () => markers.current.get(cat.id)?.openPopup());
  }, [focus, cats, map, markers]);

  useEffect(() => {
    if (centre) map.flyTo(centre.pos, 17, { duration: 0.6 });
  }, [centre, map]);

  // First time the cats arrive, fit them all in view (clear of the header and buttons).
  const fitted = useRef(false);
  useEffect(() => {
    if (fitted.current || spot || centre || cats.length === 0) return;
    fitted.current = true;
    map.fitBounds(
      cats.map((c) => [c.lat, c.lng] as [number, number]),
      { paddingTopLeft: [40, 200], paddingBottomRight: [40, 110], maxZoom: 17 },
    );
  }, [cats, spot, centre, map]);

  useEffect(() => {
    if (spot) map.setView(spot, 18);
  }, [spot, map]);

  return null;
}

export default function CatMap({ cats, focus, me, centre, spot, dropped, onLongPress }: Props) {
  const markers = useRef(new Map<string, L.Marker>());
  const showing = useShowing();
  if (!showing) return <div className="h-full w-full bg-sage" />;

  return (
    <MapContainer
      center={GARDENS_CENTRE}
      zoom={16}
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
              <span className="font-script text-[22px] font-bold leading-none text-forest">{displayName(cat)}</span>
              {cat.aka.length > 0 && <span className="text-[12px] italic text-moss">AKA {cat.aka.join(", ")}</span>}
              {cat.concern && cat.status !== "ok" && (
                <span className={`text-[13px] font-semibold ${cat.status === "injured" ? "text-alert" : "text-[#7A4A00]"}`}>
                  {cat.concern}
                </span>
              )}
              {cat.last_seen_at && (
                <span className="text-[13px] text-ink">
                  Last seen {timeAgo(cat.last_seen_at)}
                  {cat.last_seen_place ? `, ${cat.last_seen_place}` : ""}
                </span>
              )}
              {cat.concernId && (
                <Link
                  href={`/concerns/${cat.concernId}`}
                  className={`mt-1.5 flex h-10 items-center justify-center rounded-full px-4 text-[14px] font-semibold !text-white no-underline ${
                    cat.status === "missing" ? "bg-[#8A5A00]" : "bg-alert"
                  }`}
                >
                  {cat.status === "missing" ? "Seen them? Help here" : "Can you help?"}
                </Link>
              )}
              {!cat.unknown && (
                <Link
                  href={`/cats/${cat.id}`}
                  className="mt-1.5 flex h-10 items-center justify-center rounded-full bg-leaf px-4 text-[14px] font-semibold !text-jasmine no-underline"
                >
                  Open {displayName(cat)}&apos;s profile
                </Link>
              )}
            </div>
          </Popup>
        </Marker>
      ))}

      {spot && (
        <CircleMarker center={spot} radius={14} pathOptions={{ color: "#2F6B3F", weight: 3, fillColor: "#2F6B3F", fillOpacity: 0.2 }} />
      )}

      {me && (
        <>
          <CircleMarker center={me} radius={16} interactive={false} pathOptions={{ stroke: false, fillColor: "#1A73E8", fillOpacity: 0.15 }} />
          <CircleMarker
            center={me}
            radius={8}
            interactive={false}
            pathOptions={{ color: "#FFFFFF", weight: 3, fillColor: "#1A73E8", fillOpacity: 1 }}
          />
        </>
      )}

      {dropped && <Marker position={dropped} icon={droppedIcon} interactive={false} zIndexOffset={2000} />}
      {onLongPress && <LongPress onPress={onLongPress} />}

      <MapMover cats={cats} focus={focus} centre={centre} spot={spot} markers={markers} />
    </MapContainer>
  );
}
