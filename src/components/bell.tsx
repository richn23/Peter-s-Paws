"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { displayName, timeAgo } from "@/lib/cats";
import { isOpen, type FeedData } from "@/lib/feed";
import { useMyLocation } from "@/lib/location";
import { metresBetween, NEAR_ME_METRES, placeInSentence } from "@/lib/places";
import { setPrefs, usePrefs, type Prefs } from "@/lib/prefs";
import { useFeed } from "@/lib/use-cats";
import { useUserName } from "@/lib/use-user-name";

type Note = { key: string; href: string; title: string; detail: string; at: string; colour: string; urgent: boolean };

const RED = "#B3261E";
const AMBER = "#E0A21B";
const GREEN = "#2F6B3F";
const TERRACOTTA = "#C8693A";

/** Turns recent activity into notifications, following the choices in Settings. */
function buildNotes(data: FeedData, prefs: Prefs, me: string, here: [number, number] | null): Note[] {
  const notes: Note[] = [];
  const notMine = (by: string | null) => !me || by !== me;
  // "Near me" only filters when we know where both you and the cat are.
  const followed = (lat: number | null, lng: number | null) =>
    prefs.hurtRange === "all" || !here || lat == null || lng == null || metresBetween(here, [lat, lng]) <= NEAR_ME_METRES;

  for (const item of data.items) {
    if (item.kind === "concern") {
      const c = item.concern;
      const name = item.cat ? displayName(item.cat) : "An unknown cat";
      if (!isOpen(c) || !notMine(c.created_by)) continue;
      if (c.kind === "hurt" && prefs.notify.hurt && followed(c.lat, c.lng)) {
        notes.push({
          key: `c${c.id}`,
          href: `/concerns/${c.id}`,
          title: `${name} is hurt${c.place ? ` ${placeInSentence(c.place)}` : ""}`,
          detail: `${c.what ?? "Needs help"} · ${timeAgo(c.created_at)}`,
          at: c.created_at,
          colour: RED,
          urgent: true,
        });
      }
      if (c.kind === "missing" && prefs.notify.missing) {
        notes.push({
          key: `c${c.id}`,
          href: `/concerns/${c.id}`,
          title: `Have you seen ${name}?`,
          detail: `${c.details ? `${c.details.slice(0, 40)} · ` : ""}${timeAgo(c.created_at)}`,
          at: c.created_at,
          colour: AMBER,
          urgent: true,
        });
      }
    }
    if (item.kind === "moment" && prefs.notify.moments && notMine(item.moment.created_by)) {
      const m = item.moment;
      const names = item.cats.map(displayName).join(" and ");
      notes.push({
        key: `m${m.id}`,
        href: "/feed",
        title: `New moment${names ? `: ${names}` : ""}`,
        detail: `By ${m.created_by || "a neighbour"}${m.place ? ` at ${m.place.replace(/^Near /, "")}` : ""} · ${timeAgo(m.created_at)}`,
        at: m.created_at,
        colour: GREEN,
        urgent: false,
      });
    }
    if (item.kind === "memory" && prefs.notify.memorials && item.memory.source === "app" && notMine(item.memory.created_by) && item.cat) {
      notes.push({
        key: `r${item.memory.id}`,
        href: `/cats/${item.cat.id}`,
        title: `${item.memory.text ? "A new memory" : "A new photo"} of ${displayName(item.cat)}`,
        detail: `From ${item.memory.created_by || "a neighbour"} · ${timeAgo(item.memory.created_at)}`,
        at: item.memory.created_at,
        colour: TERRACOTTA,
        urgent: false,
      });
    }
  }

  // Outcomes: "Found", "Resolved", "Someone is checking"
  for (const u of data.updates) {
    const kind = u.concern?.kind;
    if (!u.concern || !notMine(u.created_by)) continue;
    if ((kind === "hurt" && !prefs.notify.hurt) || (kind === "missing" && !prefs.notify.missing)) continue;
    const name = u.cat ? displayName(u.cat) : "The cat";
    const what = u.status === "found" ? "was found" : u.status === "resolved" ? "is resolved" : u.status === "checking" ? ": someone is checking" : "was reopened";
    notes.push({
      key: `u${u.id}`,
      href: `/concerns/${u.concern.id}`,
      title: `${name} ${what}`.replace(" :", ":"),
      detail: `${u.created_by || "A neighbour"} · ${timeAgo(u.created_at)}`,
      at: u.created_at,
      colour: GREEN,
      urgent: false,
    });
  }

  // Candles, grouped per cat
  if (prefs.notify.memorials) {
    const since = prefs.readAt ?? "";
    const groups = new Map<string, { count: number; at: string; name: string }>();
    for (const c of data.candles) {
      if (!c.cat || c.created_at <= since || !notMine(c.created_by)) continue;
      const g = groups.get(c.cat_id) ?? { count: 0, at: c.created_at, name: displayName(c.cat) };
      g.count++;
      groups.set(c.cat_id, g);
    }
    for (const [catId, g] of groups) {
      notes.push({
        key: `k${catId}${g.at}`,
        href: `/cats/${catId}`,
        title: `${g.count} new ${g.count === 1 ? "candle" : "candles"} for ${g.name}`,
        detail: `In memory · ${timeAgo(g.at)}`,
        at: g.at,
        colour: TERRACOTTA,
        urgent: false,
      });
    }
  }

  // Open concerns first, then newest first
  return notes.sort((a, b) => Number(b.urgent) - Number(a.urgent) || b.at.localeCompare(a.at)).slice(0, 12);
}

export function Bell() {
  const { data } = useFeed();
  const prefs = usePrefs();
  const me = useUserName() ?? "";
  const [open, setOpen] = useState(false);

  const here = useMyLocation(prefs.hurtRange === "near").pos;
  const notes = useMemo(() => (data ? buildNotes(data, prefs, me, here) : []), [data, prefs, me, here]);
  const isUnread = (n: Note) => !prefs.readAt || n.at > prefs.readAt;
  const unread = notes.filter(isUnread).length;

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label={unread ? `Notifications, ${unread} new` : "Notifications"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="relative flex size-11 items-center justify-center rounded-full bg-jasmine/15 text-jasmine"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9a6 6 0 0 1 12 0c0 6 2 8 2 8H4s2-2 2-8" />
          <path d="M10 20a2 2 0 0 0 4 0" />
        </svg>
        {unread > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-forest bg-[#D93A2B] px-0.5 text-[10px] font-bold leading-none text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-0 z-[2000] mx-auto max-w-md">
          <button type="button" aria-label="Close notifications" onClick={() => setOpen(false)} className="absolute inset-0 bg-[rgba(12,30,18,.38)]" />
          <div
            role="dialog"
            aria-label="Notifications"
            className="absolute right-3 top-[calc(64px+env(safe-area-inset-top))] flex max-h-[70dvh] w-[min(330px,calc(100%-24px))] flex-col rounded-[22px] bg-jasmine p-2.5 text-ink shadow-[0_12px_32px_rgba(12,30,18,.35)]"
          >
            <span className="absolute -top-2 right-[22px] size-4 rotate-45 bg-jasmine" />
            <div className="relative flex items-baseline justify-between px-3 pb-1.5 pt-1">
              <span className="font-script text-[26px] font-bold text-forest">Notifications</span>
              {unread > 0 && (
                <button type="button" onClick={() => setPrefs({ readAt: new Date().toISOString() })} className="py-2.5 text-[13px] font-semibold text-leaf">
                  Mark all read
                </button>
              )}
            </div>

            <div className="relative flex flex-col overflow-y-auto">
              {!data && <p className="px-3 py-4 text-[14px] text-moss">Loading…</p>}
              {data && notes.length === 0 && (
                <p className="px-3 py-4 text-[14px] text-moss">Nothing new. Hurt and missing cats, new moments and candles will show up here.</p>
              )}
              {notes.map((n) => (
                <Link
                  key={n.key}
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className={`flex gap-3 rounded-[14px] p-3 text-ink no-underline ${n.urgent && isUnread(n) ? "bg-[#FCEBE8]" : ""}`}
                  style={n.colour === AMBER && isUnread(n) ? { background: "#FCEFD0" } : undefined}
                >
                  <span
                    className="mt-1.5 size-2.5 shrink-0 rounded-full"
                    style={{ background: isUnread(n) ? n.colour : "transparent", border: isUnread(n) ? undefined : `1.5px solid ${n.colour}` }}
                  />
                  <span className="flex flex-col gap-0.5">
                    <span className={`text-[15px] ${isUnread(n) ? "font-semibold" : ""}`}>{n.title}</span>
                    <span className="text-[13px] text-moss">{n.detail}</span>
                  </span>
                </Link>
              ))}
            </div>

            <Link
              href="/feed"
              onClick={() => setOpen(false)}
              className="relative mt-1 border-t border-[#E4E9DC] p-3 text-center text-[14px] font-semibold text-leaf no-underline"
            >
              See everything in the Feed
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
