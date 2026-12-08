"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppHeader } from "@/components/app-header";
import { Jasmine } from "@/components/garden-art";
import type { PinnedCat } from "@/components/map/cat-map";
import { useMyLocation } from "@/lib/location";
import { openAddSheet } from "@/components/add-sheet";
import { CatFace } from "@/components/cat-face";
import { displayName, matchesSearch, timeAgo } from "@/lib/cats";
import { describePlace, inGardens, metresBetween, NEAR_ME_METRES, placeInSentence } from "@/lib/places";
import type { Concern } from "@/lib/posts";
import { useCats, useOpenConcerns } from "@/lib/use-cats";
import { useUserName } from "@/lib/use-user-name";

/** The red banner opens the concern if there is one, otherwise it shows the cat on the map. */
function BannerLink({
  href,
  onClick,
  className,
  children,
}: {
  href: string | null;
  onClick: () => void;
  className: string;
  children: React.ReactNode;
}) {
  return href ? (
    <Link href={href} className={className}>
      {children}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={className}>
      {children}
    </button>
  );
}

// The map only works in the browser, so it loads after the page.
const CatMap = dynamic(() => import("@/components/map/cat-map"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-sage" />,
});

/** A pin for a hurt cat that nobody has named yet. */
function unknownCatPin(c: Concern): PinnedCat {
  return {
    id: `concern-${c.id}`,
    name: "Unnamed cat",
    coat: "unknown",
    pattern: null,
    personality: null,
    marks: null,
    neutered: "unknown",
    sex: "unknown",
    ear_tip: "unknown",
    notes: null,
    home_building: null,
    photo_url: c.photo_url,
    lat: c.lat!,
    lng: c.lng!,
    last_seen_at: c.created_at,
    last_seen_place: c.place,
    status: "injured",
    concern: c.what ?? "Hurt",
    is_memorial: false,
    died_on: null,
    memorial_note: null,
    created_at: c.created_at,
    aka: [],
    concernId: c.id,
    unknown: true,
  };
}

export function MapHome() {
  const { data, error } = useCats();
  // If concerns can't load, the map still works without them.
  const { data: concerns } = useOpenConcerns();

  const cats = useMemo(() => {
    const open = (concerns ?? []).filter((c) => c.kind !== "help");
    // Memorial cats have no pin; a cat needs a sighting before it appears on the map.
    const known = (data ?? [])
      .filter((c): c is PinnedCat => !c.is_memorial && c.lat != null && c.lng != null)
      .map((c) => ({ ...c, concernId: open.find((x) => x.cat_id === c.id)?.id }));
    const unknown = open.filter((c) => !c.cat_id && c.lat != null && c.lng != null).map(unknownCatPin);
    return [...known, ...unknown];
  }, [data, concerns]);

  const injured = cats.find((c) => c.status === "injured");

  const [focus, setFocus] = useState<{ id: string; n: number } | null>(null);
  const [centre, setCentre] = useState<{ pos: [number, number]; n: number } | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [hideBanner, setHideBanner] = useState(false);

  // Ask for location once the person has told us their name.
  const name = useUserName();
  const loc = useMyLocation(Boolean(name));

  // Opened from a place link ("near Building 108"): show that spot.
  const params = useSearchParams();
  const spot = useMemo<[number, number] | null>(() => {
    const [lat, lng] = (params.get("at") ?? "").split(",").map(Number);
    return Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 ? [lat, lng] : null;
  }, [params]);

  // Centre on the person the first time we know where they are, if they're in The Gardens
  // (and no spot was asked for). Outside The Gardens, the map stays on the cats.
  const outside = loc.status === "live" && loc.pos !== null && !inGardens(loc.pos);
  const centredOnce = useRef(false);
  useEffect(() => {
    if (centredOnce.current || spot || loc.status !== "live" || !loc.pos || !inGardens(loc.pos)) return;
    centredOnce.current = true;
    setCentre({ pos: loc.pos, n: Date.now() });
  }, [loc, spot]);

  // Press and hold on the map to drop a pin, then report a cat at that spot.
  const [dropped, setDropped] = useState<[number, number] | null>(null);
  const at = dropped ? `${dropped[0].toFixed(6)},${dropped[1].toFixed(6)}` : "";

  // Searching right here on the map.
  const [query, setQuery] = useState("");
  const matches = query.trim() ? cats.filter((c) => !c.unknown && matchesSearch(c, query)).slice(0, 6) : [];

  // A one-time hint above + for someone new, when no cat has been seen near them lately.
  const [hintSeen, setHintSeen] = useState(() => typeof window !== "undefined" && localStorage.getItem("peterpaws.hintPlus") === "1");
  const [now] = useState(() => Date.now());
  const recentNearby = cats.some(
    (c) =>
      c.last_seen_at &&
      now - new Date(c.last_seen_at).getTime() < 86_400_000 &&
      (!loc.pos || metresBetween(loc.pos, [c.lat, c.lng]) < NEAR_ME_METRES),
  );
  const showHint = Boolean(data) && !hintSeen && !recentNearby;
  function dismissHint() {
    localStorage.setItem("peterpaws.hintPlus", "1");
    setHintSeen(true);
  }

  function showMyLocation() {
    if (loc.status === "live" && loc.pos) setCentre({ pos: loc.pos, n: Date.now() });
    else {
      setHideBanner(false);
      setShowHelp(true);
    }
  }

  return (
    <div className="fixed inset-x-0 top-0 bottom-[calc(76px+env(safe-area-inset-bottom))] mx-auto max-w-md overflow-hidden bg-sage">
      <div className="absolute inset-0 z-0">
        <CatMap cats={cats} focus={focus} me={loc.pos} centre={centre} spot={spot} dropped={dropped} onLongPress={setDropped} />
      </div>

      <div className="absolute inset-x-0 top-0 z-[1000]">
        <AppHeader
          title="Peter's Paws"
          subtitle={data ? `${cats.length} ${cats.length === 1 ? "cat" : "cats"} in The Gardens` : "The Gardens"}
          logo
        >
          <label className="flex h-[46px] items-center gap-2.5 rounded-full bg-jasmine px-4 text-[#4A6150]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a cat: name, colour or building"
              aria-label="Find a cat"
              className="min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-[#4A6150]"
            />
          </label>
        </AppHeader>

        {query.trim() && (
          <div className="mx-3 mt-2 overflow-hidden rounded-2xl bg-jasmine shadow-[0_6px_18px_rgba(20,50,30,.25)]">
            {matches.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setQuery("");
                  setFocus({ id: c.id, n: Date.now() });
                }}
                className="flex w-full items-center gap-3 border-b border-[#EEF1E8] px-3 py-2 text-left last:border-b-0"
              >
                <CatFace cat={c} size={40} />
                <span className="flex flex-1 flex-col">
                  <span className="font-script text-[20px] font-bold leading-tight text-forest">{displayName(c)}</span>
                  <span className="text-[12px] text-moss">
                    {c.last_seen_at ? `Seen ${timeAgo(c.last_seen_at)}` : "Not seen yet"}
                  </span>
                </span>
              </button>
            ))}
            {matches.length === 0 && <p className="px-4 py-3 text-[14px] text-moss">No cats on the map match that.</p>}
            <Link href={`/cats?q=${encodeURIComponent(query.trim())}`} className="block bg-sage/60 px-4 py-2.5 text-[13px] font-semibold text-leaf">
              See all results on the Cats page
            </Link>
          </div>
        )}

        {outside && (
          <button
            type="button"
            onClick={() => loc.pos && setCentre({ pos: loc.pos, n: Date.now() })}
            className="mx-auto mt-2 flex h-9 items-center gap-1.5 rounded-full bg-jasmine px-3.5 text-[13px] text-ink shadow-[0_2px_8px_rgba(20,50,30,.25)]"
          >
            You&apos;re outside The Gardens · <b className="text-leaf">Show me</b>
          </button>
        )}

        {injured && (
          <BannerLink
            href={injured.concernId ? `/concerns/${injured.concernId}` : null}
            onClick={() => setFocus({ id: injured.id, n: Date.now() })}
            className="mx-3 mt-2.5 flex w-[calc(100%-24px)] items-center gap-2.5 rounded-2xl bg-alert px-3.5 py-2.5 text-left text-white no-underline shadow-[0_3px_10px_rgba(197,34,31,.35)]"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
              <path d="M12 3 2 20h20z" />
              <path d="M12 10v4M12 17h.01" />
            </svg>
            <span className="flex-1 text-[14px] leading-snug">
              <b className="font-script text-[20px] font-bold leading-tight">
                Injured cat {injured.last_seen_place ? placeInSentence(injured.last_seen_place) : "nearby"}
              </b>
              <br />
              {injured.concern}
            </span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true" className="shrink-0">
              <path d="m9 6 6 6-6 6" />
            </svg>
          </BannerLink>
        )}
      </div>

      <Link
        href="/memory"
        className="absolute bottom-6 left-4 z-[1000] flex h-11 items-center gap-2 rounded-full bg-jasmine pl-2 pr-3.5 text-[13px] font-semibold text-forest no-underline shadow-[0_3px_10px_rgba(20,50,30,.25)]"
      >
        <span className="flex size-[30px] items-center justify-center rounded-full bg-leaf">
          <Jasmine size={20} />
        </span>
        Remembering Spotty
      </Link>

      <button
        type="button"
        onClick={showMyLocation}
        aria-label="Show my location"
        className="absolute bottom-6 right-4 z-[1000] flex size-12 items-center justify-center rounded-full bg-jasmine text-[#1A73E8] shadow-[0_2px_8px_rgba(60,64,67,.3)]"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </svg>
      </button>

      {dropped && (
        <div className="absolute inset-x-3 bottom-20 z-[1200] flex flex-col gap-2.5 rounded-2xl bg-jasmine p-3.5 shadow-[0_4px_16px_rgba(20,50,30,.35)]">
          <div className="flex items-center gap-2">
            <span className="flex-1 text-[15px] font-semibold text-forest">Pin dropped {placeInSentence(describePlace(dropped))}</span>
            <button type="button" aria-label="Remove the pin" onClick={() => setDropped(null)} className="-mr-1 flex size-9 items-center justify-center text-moss">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <div className="flex gap-2">
            <Link href={`/add/sighting?at=${at}`} className="flex h-11 flex-1 items-center justify-center rounded-full bg-leaf text-[14px] font-semibold text-jasmine no-underline">
              I&apos;ve seen a cat here
            </Link>
            <Link href={`/add/sighting?hurt=1&at=${at}`} className="flex h-11 items-center justify-center rounded-full bg-alert px-4 text-[14px] font-semibold text-white no-underline">
              Hurt cat here
            </Link>
          </div>
        </div>
      )}

      {showHint && !dropped && (
        <button
          type="button"
          onClick={() => {
            dismissHint();
            openAddSheet();
          }}
          className="absolute bottom-3 left-1/2 z-[1100] -translate-x-1/2 animate-bounce rounded-2xl bg-forest px-4 py-2.5 text-[14px] font-semibold text-jasmine shadow-[0_4px_12px_rgba(20,50,30,.35)] after:absolute after:-bottom-1.5 after:left-1/2 after:size-3 after:-translate-x-1/2 after:rotate-45 after:bg-forest"
        >
          Seen a cat? Tap here
        </button>
      )}

      {error && (
        <p
          role="alert"
          className="absolute inset-x-4 bottom-20 z-[1000] rounded-xl bg-jasmine px-3 py-2 text-center text-[13px] text-ink shadow"
        >
          Couldn&apos;t load the cats: {error}
        </p>
      )}

      {loc.status === "off" && !hideBanner && (
        <div role="status" className="absolute inset-x-3 bottom-20 z-[1000] rounded-2xl bg-jasmine px-4 py-3 text-[14px] text-ink shadow-[0_3px_12px_rgba(20,50,30,.3)]">
          <div className="flex items-start gap-2">
            <button type="button" onClick={() => setShowHelp((v) => !v)} className="flex-1 text-left font-semibold text-forest">
              Turn on location to see cats near you
              <span className="block text-[12px] font-normal text-moss">{showHelp ? "Hide the steps" : "Tap to see how"}</span>
            </button>
            <button type="button" aria-label="Close" onClick={() => setHideBanner(true)} className="-mr-1 -mt-1 flex size-9 items-center justify-center text-moss">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          {showHelp && (
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-[13px] leading-snug">
              <li>
                Open your iPhone&apos;s <b>Settings</b> app.
              </li>
              <li>
                Tap <b>Privacy &amp; Security</b>, then <b>Location Services</b>, and make sure it&apos;s on.
              </li>
              <li>
                Scroll down and tap <b>Safari Websites</b> (or your browser), then choose <b>While Using the App</b>.
              </li>
              <li>Come back here and pull down to refresh the page.</li>
              <li className="list-none -ml-5 pt-1 text-moss">
                If Safari asks &ldquo;Allow peter-paws.vercel.app to use your location?&rdquo;, tap <b>Allow</b>.
              </li>
            </ol>
          )}
        </div>
      )}

      <span className="absolute bottom-1 right-2 z-[1000] rounded bg-white/85 px-1.5 text-[9px] text-[#3C4043]">
        ©{" "}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="text-[#3C4043]">
          OpenStreetMap
        </a>{" "}
        contributors
      </span>
    </div>
  );
}
