"use client";

import Link from "next/link";
import { useState } from "react";
import { openAddSheet } from "@/components/add-sheet";
import { AppHeader } from "@/components/app-header";
import { CatFace } from "@/components/cat-face";
import { PlaceLink } from "@/components/place-link";
import { TappablePhoto } from "@/components/photo-viewer";
import { LoadError, Loading } from "@/components/load-state";
import { displayName, timeAgo, type Cat } from "@/lib/cats";
import { isOpen, type FeedItem } from "@/lib/feed";
import { placeInSentence } from "@/lib/places";
import type { Concern } from "@/lib/posts";
import { useFeed } from "@/lib/use-cats";

type Filter = "all" | "moments" | "sightings" | "help";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "moments", label: "Moments" },
  { value: "sightings", label: "Sightings" },
  { value: "help", label: "Help" },
];

function matches(item: FeedItem, filter: Filter) {
  if (filter === "all") return true;
  if (filter === "moments") return item.kind === "moment" || item.kind === "memory";
  if (filter === "sightings") return item.kind === "sighting";
  return item.kind === "concern";
}

const card = "flex flex-col gap-2.5 rounded-[18px] border border-[#E4E9DC] bg-white p-3.5 shadow-[0_2px_8px_rgba(31,77,51,.08)]";

function Tag({ children, tone = "green" }: { children: React.ReactNode; tone?: "green" | "sand" | "red" | "amber" }) {
  const colours = {
    green: "bg-sage text-leaf",
    sand: "bg-[#EFE6D6] text-forest",
    red: "bg-[#FCEBE8] text-alert",
    amber: "bg-[#FCEFD0] text-[#8A5A00]",
  };
  return <span className={`rounded-[10px] px-2.5 py-0.5 text-[11px] font-bold ${colours[tone]}`}>{children}</span>;
}

function CatName({ cat }: { cat: Cat }) {
  return (
    <Link href={`/cats/${cat.id}`} className="font-script text-[20px] font-bold text-forest no-underline">
      {displayName(cat)}
    </Link>
  );
}

function Photos({ urls }: { urls: string[] }) {
  if (urls.length === 0) return null;
  return (
    <div className={`grid gap-1.5 ${urls.length > 1 ? "grid-cols-2" : ""}`}>
      {urls.map((url, i) => (
        <TappablePhoto key={url} urls={urls} index={i} loading="lazy" className={`w-full rounded-[14px] object-cover ${urls.length > 1 ? "h-36" : "max-h-80"}`} />
      ))}
    </div>
  );
}

/** Open concerns and "Have you seen...?" stay pinned at the top. */
function PinnedConcern({ concern, cat }: { concern: Concern; cat: Cat | null }) {
  const missing = concern.kind === "missing";
  const help = concern.kind === "help";
  const name = cat ? displayName(cat) : "an unknown cat";
  const title = missing
    ? `Have you seen ${name}?`
    : help
      ? `${concern.what ?? "Help"} needed${cat ? ` for ${name}` : ""}`
      : `${cat ? name : "A cat"} is hurt${concern.place ? ` ${placeInSentence(concern.place)}` : ""}`;
  const colours = missing
    ? "bg-[#FCEFD0] border-[#EBC977] text-[#6B4600]"
    : help
      ? "bg-sage border-[#C9D9BC] text-forest"
      : "bg-[#FCEBE8] border-[#F0B8B0] text-alert";

  return (
    <Link href={`/concerns/${concern.id}`} className={`flex items-center gap-3 rounded-[18px] border px-3.5 py-3 no-underline ${colours}`}>
      {cat ? <CatFace cat={cat} size={44} ring /> : <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-xl">!</span>}
      <span className="flex flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-bold text-ink">{title}</span>
        <span className="text-[13px]">
          {concern.details ? `${concern.details.slice(0, 70)}${concern.details.length > 70 ? "…" : ""} · ` : ""}
          {concern.status === "checking" ? "someone is checking · " : ""}
          {timeAgo(concern.created_at)}
        </span>
      </span>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="m9 6 6 6-6 6" />
      </svg>
    </Link>
  );
}

export function FeedCard({ item }: { item: FeedItem }) {
  switch (item.kind) {
    case "sighting": {
      const s = item.sighting;
      return (
        <div className={card}>
          <div className="flex items-center gap-3">
            {item.cat ? <CatFace cat={item.cat} size={44} /> : <span className="size-11 shrink-0 rounded-full bg-sage" />}
            <div className="flex flex-1 flex-col gap-0.5">
              <span className="text-[15px]">
                {item.cat ? <CatName cat={item.cat} /> : <b>An unknown cat</b>} was seen{" "}
                {s.place ? <PlaceLink place={s.place} lat={s.lat} lng={s.lng} inSentence /> : ""}
              </span>
              <span className="text-[12px] text-moss">
                {s.created_by ? `by ${s.created_by} · ` : ""}
                {timeAgo(s.seen_at)}
                {s.condition && s.condition !== "not sure" ? ` · looked ${s.condition}` : ""}
              </span>
            </div>
            <Tag tone={s.condition === "hurt" ? "red" : "sand"}>Sighting</Tag>
          </div>
          {s.note && <p className="text-[15px] leading-snug">{s.note}</p>}
          {s.photo_url && <Photos urls={[s.photo_url]} />}
        </div>
      );
    }
    case "moment": {
      const m = item.moment;
      return (
        <div className={card}>
          <div className="flex items-center gap-2.5">
            {item.cats[0] ? <CatFace cat={item.cats[0]} size={40} /> : <span className="size-10 shrink-0 rounded-full bg-sage" />}
            <div className="flex flex-1 flex-col">
              <span className="text-[15px] font-semibold">{m.created_by || "A neighbour"}</span>
              <span className="text-[12px] text-moss">
                {timeAgo(m.created_at)}
                {m.place ? (
                  <>
                    {" · "}
                    <PlaceLink place={m.place} lat={m.lat} lng={m.lng} />
                  </>
                ) : (
                  ""
                )}
              </span>
            </div>
            <Tag>Moment</Tag>
          </div>
          {(item.cats.length > 0 || m.caption) && (
            <p className="text-[15px] leading-snug">
              {item.cats.map((c, i) => (
                <span key={c.id}>
                  {i > 0 && (i === item.cats.length - 1 ? " and " : ", ")}
                  <CatName cat={c} />
                </span>
              ))}
              {item.cats.length > 0 && m.caption ? " · " : ""}
              {m.caption}
            </p>
          )}
          <Photos urls={m.photo_urls} />
        </div>
      );
    }
    case "memory": {
      const mem = item.memory;
      return (
        <div className={card}>
          <div className="flex items-center gap-2.5">
            {item.cat ? <CatFace cat={item.cat} size={40} /> : <span className="size-10 shrink-0 rounded-full bg-sage" />}
            <div className="flex flex-1 flex-col">
              <span className="text-[15px]">
                {mem.text ? "A memory of " : "A photo of "}
                {item.cat ? <CatName cat={item.cat} /> : "a cat"}
              </span>
              <span className="text-[12px] text-moss">
                {mem.source === "whatsapp" ? "From the WhatsApp group" : `By ${mem.created_by || "a neighbour"}`} · {timeAgo(mem.created_at)}
              </span>
            </div>
            <Tag>In memory</Tag>
          </div>
          {mem.text && (
            <p className="text-[15px] italic leading-snug">
              {mem.text.slice(0, 220)}
              {mem.text.length > 220 && (
                <>
                  {"… "}
                  {item.cat && (
                    <Link href={`/cats/${item.cat.id}`} className="not-italic font-semibold text-leaf">
                      Read more
                    </Link>
                  )}
                </>
              )}
            </p>
          )}
          {mem.photo_url && <Photos urls={[mem.photo_url]} />}
        </div>
      );
    }
    case "concern": {
      const c = item.concern;
      const label = c.kind === "hurt" ? "Hurt" : c.kind === "missing" ? "Missing" : "Need help";
      const outcome = c.status === "found" ? "Found" : c.status === "resolved" ? "Resolved" : null;
      return (
        <Link href={`/concerns/${c.id}`} className={`${card} text-ink no-underline`}>
          <div className="flex items-center gap-3">
            {item.cat ? <CatFace cat={item.cat} size={44} /> : <span className="size-11 shrink-0 rounded-full bg-sage" />}
            <div className="flex flex-1 flex-col gap-0.5">
              <span className="text-[15px]">
                <b>{item.cat ? displayName(item.cat) : "An unknown cat"}</b>
                {c.what ? ` · ${c.what.toLowerCase()}` : ""}
              </span>
              <span className="text-[12px] text-moss">
                {c.created_by ? `by ${c.created_by} · ` : ""}
                {timeAgo(c.created_at)}
                {outcome ? ` · ${outcome.toLowerCase()}` : ""}
              </span>
            </div>
            <Tag tone={outcome ? "green" : c.kind === "hurt" ? "red" : c.kind === "missing" ? "amber" : "green"}>{outcome ?? label}</Tag>
          </div>
        </Link>
      );
    }
  }
}

export function FeedView() {
  const { data, error, loading, reload } = useFeed();
  const [filter, setFilter] = useState<Filter>("all");

  const pinned = (data?.items ?? []).filter(
    (i): i is Extract<FeedItem, { kind: "concern" }> => i.kind === "concern" && isOpen(i.concern),
  );
  const pinnedIds = new Set(pinned.map((p) => p.id));
  const rest = (data?.items ?? []).filter((i) => !pinnedIds.has(i.id) && matches(i, filter));
  const showPinned = filter === "all" || filter === "help";

  return (
    <>
      <AppHeader title="Feed" subtitle="What is happening in The Gardens">
        <div className="flex gap-2 overflow-x-auto">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={`h-9 shrink-0 rounded-full px-3.5 text-[14px] font-medium ${
                filter === f.value ? "bg-jasmine text-forest" : "bg-jasmine/15 text-jasmine"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </AppHeader>

      <div className="flex flex-col gap-3.5 px-3.5 pb-8 pt-4">
        {loading && <Loading />}
        {error && <LoadError message={error} onRetry={reload} />}

        {showPinned && pinned.map((p) => <PinnedConcern key={p.id} concern={p.concern} cat={p.cat} />)}
        {rest.map((item) => (
          <FeedCard key={`${item.kind}-${item.id}`} item={item} />
        ))}

        {data && rest.length === 0 && (!showPinned || pinned.length === 0) && (
          <div className="flex flex-col items-center gap-3 rounded-[18px] border border-line bg-white px-5 py-8 text-center">
            <p className="font-script text-2xl font-bold text-forest">Nothing here yet</p>
            <p className="text-[14px] text-moss">When neighbours share sightings and moments, they&apos;ll appear here, newest first.</p>
            <button type="button" onClick={openAddSheet} className="flex h-11 items-center rounded-full bg-leaf px-5 font-semibold text-jasmine">
              Share something
            </button>
          </div>
        )}
      </div>
    </>
  );
}
