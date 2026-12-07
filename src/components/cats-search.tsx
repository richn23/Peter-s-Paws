"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AppHeader } from "@/components/app-header";
import { CatFace } from "@/components/cat-face";
import { LoadError, Loading } from "@/components/load-state";
import { coatInfo, coatList, coatSwatch, displayName, matchesSearch, timeAgo, type Cat } from "@/lib/cats";
import { useCats } from "@/lib/use-cats";

const COAT_FILTERS = ["ginger", "black", "white", "grey", "tabby", "cream"];
const BUILDINGS = ["104", "105", "106", "107", "108", "109", "110"];

export function CatsSearch() {
  const { data: cats, error, loading, reload } = useCats();
  const [query, setQuery] = useState("");
  const [coat, setCoat] = useState<string | null>(null);
  const [building, setBuilding] = useState<string | null>(null);

  const results = useMemo(
    () =>
      (cats ?? []).filter(
        (c) =>
          matchesSearch(c, query) &&
          (!coat || coatList(c.coat).includes(coat)) &&
          (!building || c.home_building === building),
      ),
    [cats, query, coat, building],
  );

  const filtering = Boolean(query || coat || building);
  const living = (cats ?? []).filter((c) => !c.is_memorial).length;

  function clearAll() {
    setQuery("");
    setCoat(null);
    setBuilding(null);
  }

  return (
    <>
      <AppHeader title="Cats" subtitle={cats ? `${living} cats known in The Gardens` : "Every cat in The Gardens"}>
        <label className="flex h-12 items-center gap-2.5 rounded-full bg-jasmine px-4 text-moss">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name, colour or building"
            aria-label="Search cats"
            className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-moss"
          />
        </label>
      </AppHeader>

      <div className="flex flex-col gap-2.5 pt-3.5">
        <div className="flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          <Chip on={!coat} onClick={() => setCoat(null)}>
            All
          </Chip>
          {COAT_FILTERS.map((value) => (
            <Chip key={value} on={coat === value} onClick={() => setCoat(coat === value ? null : value)}>
              <span
                className="size-[18px] rounded-full border border-[#C9CFC4]"
                style={{ background: coatSwatch(value) }}
              />
              {coatInfo(value).label}
            </Chip>
          ))}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          <span className="shrink-0 text-[13px] font-semibold text-moss">Building</span>
          {BUILDINGS.map((b) => (
            <Chip key={b} on={building === b} onClick={() => setBuilding(building === b ? null : b)}>
              {b}
            </Chip>
          ))}
        </div>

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

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[14px] font-medium ${
        on ? "border-leaf bg-leaf text-jasmine" : "border-[#D5DECB] bg-white text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function CatCard({ cat }: { cat: Cat }) {
  const badge = cat.is_memorial
    ? { text: "In memory", cls: "text-forest bg-sage" }
    : cat.status === "injured"
      ? { text: "Hurt", cls: "text-alert bg-[#FCEBE8]" }
      : cat.status === "missing"
        ? { text: "Missing", cls: "text-[#8A5A00] bg-[#FCEFD0]" }
        : null;

  const where = cat.home_building ? `Bldg ${cat.home_building}` : null;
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
