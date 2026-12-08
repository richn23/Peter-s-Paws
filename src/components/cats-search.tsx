"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { AppHeader } from "@/components/app-header";
import { CatFace } from "@/components/cat-face";
import { LoadError, Loading } from "@/components/load-state";
import { COATS, coatList, coatSwatch, displayName, matchesSearch, timeAgo, type Cat } from "@/lib/cats";
import { useMyLocation } from "@/lib/location";
import { BUILDINGS, metresBetween, NEAR_ME_METRES, nearestBuilding } from "@/lib/places";
import { useCats } from "@/lib/use-cats";

const NEAR_ME = "near-me";
const BUILDING_IDS = BUILDINGS.map((b) => b.id).sort((a, b) => Number(a) - Number(b));
const COAT_CHOICES = COATS.filter((c) => c.value !== "unknown");

/** The building a cat is usually around: where it was last seen, or its home building. */
function catBuilding(cat: Cat) {
  return (cat.lat != null && cat.lng != null ? nearestBuilding([cat.lat, cat.lng]) : null) ?? cat.home_building;
}

export function CatsSearch() {
  const { data: cats, error, loading, reload } = useCats();
  // Text typed in the map's search box comes along.
  const [query, setQuery] = useState(useSearchParams().get("q") ?? "");
  const [coats, setCoats] = useState<string[]>([]);
  const [building, setBuilding] = useState("");
  const here = useMyLocation(building === NEAR_ME);

  const results = useMemo(
    () =>
      (cats ?? []).filter((c) => {
        if (!matchesSearch(c, query)) return false;
        const theirs = coatList(c.coat);
        if (!coats.every((x) => theirs.includes(x))) return false;
        if (building === NEAR_ME) {
          if (!here.pos) return true; // Still finding you (or location is off): show everyone.
          return c.lat != null && c.lng != null && metresBetween(here.pos, [c.lat, c.lng]) <= NEAR_ME_METRES;
        }
        return !building || catBuilding(c) === building;
      }),
    [cats, query, coats, building, here.pos],
  );

  const filtering = Boolean(query || coats.length || building);
  const total = cats?.length ?? 0;

  function clearAll() {
    setQuery("");
    setCoats([]);
    setBuilding("");
  }

  return (
    <>
      <AppHeader
        title="Cats"
        subtitle={cats ? `${total} ${total === 1 ? "cat" : "cats"} known in The Gardens` : "Every cat in The Gardens"}
      >
        <label className="flex h-12 items-center gap-2.5 rounded-full bg-jasmine px-4 text-moss">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name or nickname"
            aria-label="Search cats"
            className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-moss"
          />
        </label>
      </AppHeader>

      <div className="flex flex-col gap-2.5 pt-3.5">
        <div className="flex gap-2 px-4">
          <label className={`relative flex h-11 flex-1 items-center rounded-full border px-4 ${building ? "border-leaf bg-leaf text-jasmine" : "border-[#D5DECB] bg-white text-ink"}`}>
            <span className="sr-only">Building</span>
            <span className="pointer-events-none flex-1 truncate text-[14px] font-medium">
              {building === NEAR_ME ? "Near me" : building ? `Building ${building}` : "Building"}
            </span>
            <Chevron />
            <select
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
              aria-label="Building"
              className="absolute inset-0 cursor-pointer opacity-0"
            >
              <option value="">Any building</option>
              <option value={NEAR_ME}>Near me</option>
              {BUILDING_IDS.map((id) => (
                <option key={id} value={id}>
                  Building {id}
                </option>
              ))}
            </select>
          </label>
          <ColourPicker value={coats} onChange={setCoats} />
        </div>

        {building === NEAR_ME && here.status !== "live" && (
          <p className="px-5 text-[12px] text-moss">
            {here.status === "asking" ? "Finding where you are…" : "Location is off, so this shows every cat."}
          </p>
        )}

        {filtering && (
          <div className="flex items-center justify-between px-4">
            <span className="text-[13px] text-moss" role="status">
              {results.length === 1 ? "1 cat found" : `${results.length} cats found`}
            </span>
            <button type="button" onClick={clearAll} className="py-2 text-[13px] font-semibold text-leaf">
              Clear filters
            </button>
          </div>
        )}

        {loading && <Loading label="Finding the cats…" />}
        {error && <LoadError message={error} onRetry={reload} />}

        {cats && results.length === 0 && (
          <p className="px-6 py-8 text-center text-[15px] text-moss">
            No cats match that. Try another name, or clear the filters.
          </p>
        )}

        <ul className="grid grid-cols-2 gap-3 px-4 pb-6 pt-1">
          {results.map((cat) => (
            <li key={cat.id}>
              <CatCard cat={cat} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function Chevron() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/** A "Colour" button that opens a list where you can tick more than one colour. */
function ColourPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const label =
    value.length === 0
      ? "Colour"
      : value.length === 1
        ? (COATS.find((c) => c.value === value[0])?.label ?? "Colour")
        : `${value.length} colours`;

  return (
    <div className="relative flex-1">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className={`flex h-11 w-full items-center gap-1.5 rounded-full border px-4 text-[14px] font-medium ${
          value.length ? "border-leaf bg-leaf text-jasmine" : "border-[#D5DECB] bg-white text-ink"
        }`}
      >
        <span className="flex-1 truncate text-left">{label}</span>
        <Chevron />
      </button>
      {open && (
        <>
          <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="fixed inset-0 z-[1500] cursor-default" />
          <div className="absolute right-0 top-12 z-[1600] flex max-h-[62vh] w-60 flex-col overflow-y-auto rounded-2xl border border-[#E4E9DC] bg-white p-2 shadow-[0_8px_24px_rgba(31,77,51,.18)]">
            {COAT_CHOICES.map((c) => {
              const on = value.includes(c.value);
              return (
                <label key={c.value} className="flex h-11 cursor-pointer items-center gap-3 rounded-xl px-2 text-[15px] hover:bg-sage">
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => onChange(on ? value.filter((v) => v !== c.value) : [...value, c.value])}
                    className="size-5 accent-[#2F6B3F]"
                  />
                  <span className="size-5 rounded-full border border-black/20" style={{ background: coatSwatch(c.value) }} />
                  {c.label}
                </label>
              );
            })}
            <div className="mt-1 flex gap-2 border-t border-line pt-2">
              <button type="button" onClick={() => onChange([])} className="h-10 flex-1 rounded-full text-[14px] font-semibold text-leaf">
                Clear
              </button>
              <button type="button" onClick={() => setOpen(false)} className="h-10 flex-1 rounded-full bg-leaf text-[14px] font-semibold text-jasmine">
                Done
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function CatCard({ cat }: { cat: Cat }) {
  const badge = cat.is_memorial
    ? { text: "In memory", cls: "text-forest bg-sage" }
    : cat.status === "injured"
      ? { text: "Hurt", cls: "text-alert bg-[#FCEBE8]" }
      : cat.status === "missing"
        ? { text: "Missing", cls: "text-[#8A5A00] bg-[#FCEFD0]" }
        : null;

  const b = catBuilding(cat);
  const where = b ? `Bldg ${b}` : null;
  const when = cat.is_memorial ? null : cat.last_seen_at ? timeAgo(cat.last_seen_at) : null;

  return (
    <Link
      href={`/cats/${cat.id}`}
      className="relative flex h-full flex-col items-center gap-1 rounded-[18px] border border-[#E4E9DC] bg-white p-3.5 text-center text-ink no-underline shadow-[0_2px_8px_rgba(31,77,51,.06)]"
    >
      {badge && (
        <span className={`absolute right-2.5 top-2.5 rounded-full px-2 py-0.5 text-[11px] font-bold ${badge.cls}`}>
          {badge.text}
        </span>
      )}
      <CatFace cat={cat} size={72} ring />
      <span className="mt-1 font-script text-[26px] font-bold leading-tight text-forest">{displayName(cat)}</span>
      {cat.aka.length > 0 && (
        <span className="text-[12px] italic leading-snug text-moss">aka {cat.aka.join(", ")}</span>
      )}
      {(where || when) && (
        <span className="text-[12px] text-moss">{[where, when].filter(Boolean).join(" · ")}</span>
      )}
    </Link>
  );
}
