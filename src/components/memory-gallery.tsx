"use client";

import Link from "next/link";
import { useMemo } from "react";
import { AppHeader } from "@/components/app-header";
import { CatFace } from "@/components/cat-face";
import { Jasmine } from "@/components/garden-art";
import { LoadError, Loading } from "@/components/load-state";
import { displayName, formatDate } from "@/lib/cats";
import { SPOTTY_ID } from "@/lib/memorial-content";
import { fetchMemorialCounts } from "@/lib/memories";
import { useCats, useLoad } from "@/lib/use-cats";

export function MemoryGallery() {
  const { data: cats, error, loading, reload } = useCats();
  const { data: counts } = useLoad(fetchMemorialCounts);

  // Spotty first, then the most recently lost.
  const memorials = useMemo(
    () =>
      (cats ?? [])
        .filter((c) => c.is_memorial)
        .sort((a, b) => (a.id === SPOTTY_ID ? -1 : b.id === SPOTTY_ID ? 1 : (b.died_on ?? "").localeCompare(a.died_on ?? ""))),
    [cats],
  );
  const [first, ...others] = memorials;

  return (
    <>
      <AppHeader title="In memory of" subtitle="Cats we have loved and lost in The Gardens" />

      <div className="flex flex-col gap-3 px-4 pb-10 pt-[18px]">
        {loading && <Loading />}
        {error && <LoadError message={error} onRetry={reload} />}

        {first && (
          <Link
            href={`/cats/${first.id}`}
            className="relative overflow-hidden rounded-[22px] border border-[#E4E9DC] bg-jasmine text-ink no-underline shadow-[0_4px_14px_rgba(31,77,51,.1)]"
          >
            <div className="relative h-[150px] overflow-hidden bg-sage">
              {first.photo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={first.photo_url} alt="" className="size-full object-cover" style={{ objectPosition: "30% 40%" }} />
              ) : (
                <div className="flex size-full items-center justify-center">
                  <CatFace cat={first} size={96} className="border-4 border-jasmine" />
                </div>
              )}
              <Jasmine size={24} outline="#B9C9A8" className="absolute left-5 top-4" />
              <Jasmine size={26} outline="#B9C9A8" className="absolute right-6 top-5" />
            </div>
            <div className="flex flex-col gap-1.5 p-4">
              <h2 className="font-script text-[34px] font-bold leading-none text-forest">
                {displayName(first)}
              </h2>
              <span className="text-[13px] italic text-moss">
                {first.id === SPOTTY_ID ? "aka Peter · " : ""}
                {first.died_on ? `died ${formatDate(first.died_on)}` : ""}
              </span>
              {first.id === SPOTTY_ID && (
                <p className="text-[14px] leading-snug">The cat this app is named for. Share a memory or a photo of him.</p>
              )}
              {counts && (
                <Counts
                  counts={{
                    ...(counts[first.id] ?? { memories: 0, candles: 0, photos: 0 }),
                    photos: (counts[first.id]?.photos ?? 0) + (first.photo_url ? 1 : 0),
                  }}
                />
              )}
              <span className="mt-1.5 flex h-11 items-center justify-center rounded-full bg-leaf font-semibold text-jasmine">
                Light a candle or add a memory
              </span>
            </div>
          </Link>
        )}

        {others.length > 0 && (
          <>
            <h2 className="mt-2 font-script text-[26px] font-bold text-forest">Also remembered</h2>
            <div className="grid grid-cols-2 gap-2.5">
              {others.map((c) => (
                <Link
                  key={c.id}
                  href={`/cats/${c.id}`}
                  className="flex flex-col items-center gap-1 rounded-[18px] border border-[#E4E9DC] bg-white p-3 text-ink no-underline"
                >
                  <CatFace cat={c} size={72} />
                  <span className="font-script text-[22px] font-bold text-forest">{displayName(c)}</span>
                  <span className="text-[12px] text-moss">
                    {c.home_building ? `Building ${c.home_building}` : "The Gardens"}
                    {c.died_on ? ` · ${c.died_on.slice(0, 4)}` : ""}
                  </span>
                </Link>
              ))}
            </div>
          </>
        )}

        {cats && (
          <Link
            href="/memory/add"
            className="mt-2 flex h-14 items-center justify-center gap-2 rounded-[18px] border-2 border-dashed border-[#8FA690] font-semibold text-leaf no-underline"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add a memorial
          </Link>
        )}
      </div>
    </>
  );
}

function Counts({ counts }: { counts?: { memories: number; candles: number; photos: number } }) {
  if (!counts) return null;
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  return (
    <span className="text-[13px] text-moss">
      {plural(counts.memories, "memory", "memories")} · {plural(counts.candles, "candle", "candles")} ·{" "}
      {plural(counts.photos, "photo", "photos")}
    </span>
  );
}
