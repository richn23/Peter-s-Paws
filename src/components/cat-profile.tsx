"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { CatFace } from "@/components/cat-face";
import { AboutCat, CatComments, WhereSeen } from "@/components/cat-extras";
import { JasmineVine } from "@/components/garden-art";
import { LoadError, Loading } from "@/components/load-state";
import { FeedCard } from "@/components/feed-view";
import { MemorialView } from "@/components/memorial-view";
import { PhotoViewer } from "@/components/photo-viewer";
import { PlaceLink } from "@/components/place-link";
import { addAkaName, displayName, sentenceCase, MAX_AKA, timeAgo, type Cat } from "@/lib/cats";
import { uploadPhoto } from "@/lib/photos";
import { setCatPhoto } from "@/lib/posts";
import { useCat, useFeed, useOpenConcerns } from "@/lib/use-cats";
import { getUserName } from "@/lib/user-name";

export function CatProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: cat, error, loading, reload } = useCat(id);

  if (loading) return <Loading />;
  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!cat) return <LoadError message="We couldn't find this cat." />;
  if (cat.is_memorial) return <MemorialView cat={cat} onChange={reload} />;

  return <Profile cat={cat} onChange={reload} />;
}

function Profile({ cat, onChange }: { cat: Cat; onChange: () => void }) {
  const router = useRouter();
  const name = displayName(cat);
  const { data: concerns } = useOpenConcerns();
  const concernId = concerns?.find((c) => c.cat_id === cat.id && c.kind !== "help")?.id;
  const concernHref = concernId ? `/concerns/${concernId}` : null;

  return (
    <>
      {/* Top: face and name */}
      <div className="relative overflow-hidden rounded-b-[30px] bg-forest pb-7 pt-[calc(12px+env(safe-area-inset-top))]">
        <JasmineVine className="pointer-events-none absolute -right-5 top-14 h-[150px] w-[200px] opacity-70" />
        <span className="absolute -bottom-20 -left-16 size-64 rounded-full bg-[#2A5E40]" />

        <div className="relative flex px-3">
          <button
            type="button"
            aria-label="Back"
            onClick={() => (window.history.length > 1 ? router.back() : router.push("/cats"))}
            className="flex size-11 items-center justify-center rounded-full bg-jasmine/15 text-jasmine"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
        </div>

        <div className="relative flex flex-col items-center gap-1.5">
          <ProfilePhoto cat={cat} />
          <span className="mt-1.5 text-sm italic text-mint">Known as</span>
          <h1 className="font-script text-5xl font-bold leading-none text-jasmine">{name}</h1>
          {!cat.photo_url && <AddPhoto cat={cat} onChange={onChange} />}
        </div>
      </div>

      <div className="flex flex-col gap-3.5 px-4 pb-8 pt-3">
        {/* Open concern or missing notice */}
        {cat.status === "injured" && cat.concern && (
          <Notice href={concernHref} className="rounded-2xl bg-alert px-4 py-3 text-white no-underline">
            <b className="font-script text-xl">Injured</b>
            <p className="text-[14px]">{cat.concern}</p>
            {concernHref && <p className="mt-1 text-[13px] font-semibold underline">See updates, or say you&apos;re checking</p>}
          </Notice>
        )}
        {cat.status === "missing" && (
          <Notice href={concernHref} className="rounded-2xl border border-[#EBC977] bg-[#FCEFD0] px-4 py-3 text-[#6B4600] no-underline">
            <b className="font-script text-xl text-[#7A4A00]">Have you seen {name}?</b>
            {cat.concern && <p className="text-[14px]">{cat.concern}</p>}
            {concernHref && <p className="mt-1 text-[13px] font-semibold underline">See updates, or mark them found</p>}
          </Notice>
        )}

        <AkaNames cat={cat} onChange={onChange} />

        {/* Quick facts */}
        <div className="grid grid-cols-3 gap-2">
          <Fact label="Home patch" value={cat.home_building ? `Building ${cat.home_building}` : null} />
          <Fact
            label="Last seen"
            value={cat.last_seen_at ? timeAgo(cat.last_seen_at) : "Not yet"}
          />
          <Fact label="Personality" value={cat.personality ? sentenceCase(cat.personality) : null} />
        </div>

        {cat.last_seen_place && (
          <p className="flex items-center gap-2.5 text-[13px] text-moss">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2F6B3F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
              <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
              <circle cx="12" cy="9.5" r="2.5" />
            </svg>
            <span>
              Last sighting: <PlaceLink place={cat.last_seen_place} lat={cat.lat} lng={cat.lng} />
              {cat.last_seen_at && `, ${timeAgo(cat.last_seen_at)}`}
            </span>
          </p>
        )}

        <Link
            href={`/add/sighting?cat=${cat.id}`}
            className="flex h-[52px] items-center justify-center gap-2 rounded-full bg-leaf px-5 font-semibold text-jasmine no-underline"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            I just saw {name}
          </Link>
        <Link
            href={`/add/moment?cat=${cat.id}`}
            className="-mt-1.5 flex h-11 items-center justify-center rounded-full border-[1.5px] border-leaf px-5 text-[15px] font-semibold text-leaf no-underline"
          >
            Share a moment with {name}
          </Link>

        <WhereSeen catId={cat.id} name={name} />

        <AboutCat cat={cat} name={name} onChange={onChange} />

        <CatStory catId={cat.id} name={name} />

        <CatComments catId={cat.id} name={name} />
      </div>
    </>
  );
}

/** Sightings, moments and concerns about this cat, newest first. */
function CatStory({ catId, name }: { catId: string; name: string }) {
  const { data } = useFeed();
  const items = (data?.items ?? []).filter((i) =>
    i.kind === "moment" ? i.moment.cat_ids.includes(catId) : i.kind !== "memory" && i.cat?.id === catId,
  );
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-script text-2xl font-bold text-forest">{name}&apos;s story</h2>
      {data && items.length === 0 && (
        <p className="rounded-2xl border border-dashed border-line px-4 py-4 text-center text-[14px] text-moss">
          Moments, photos and sightings of {name} will appear here.
        </p>
      )}
      {items.slice(0, 20).map((item) => (
        <FeedCard key={`${item.kind}-${item.id}`} item={item} />
      ))}
    </section>
  );
}

/** The big face at the top. With a photo, tapping it opens it full screen. */
function ProfilePhoto({ cat }: { cat: Cat }) {
  const [open, setOpen] = useState(false);
  const face = <CatFace cat={cat} size={132} className="border-4 border-jasmine" />;
  if (!cat.photo_url) return face;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Open photo full screen" className="rounded-full">
        {face}
      </button>
      {open && <PhotoViewer urls={[cat.photo_url]} start={0} onClose={() => setOpen(false)} />}
    </>
  );
}

/** The injured or missing notice opens the concern page when there is one. */
function Notice({ href, className, children }: { href: string | null; className: string; children: React.ReactNode }) {
  return href ? (
    <Link href={href} role="alert" className={`block ${className}`}>
      {children}
    </Link>
  ) : (
    <div role="alert" className={className}>
      {children}
    </div>
  );
}

/** Lets anyone add the first photo of a cat who doesn't have one yet. */
function AddPhoto({ cat, onChange }: { cat: Cat; onChange: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      await setCatPhoto(cat.id, await uploadPhoto(file));
      onChange();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <label className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-jasmine/15 px-3.5 text-[13px] font-semibold text-jasmine">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
          <circle cx="12" cy="13" r="3.5" />
        </svg>
        {busy ? "Uploading…" : "Add a photo"}
        <input type="file" accept="image/*" className="sr-only" onChange={pick} disabled={busy} />
      </label>
      {error && <span className="text-[12px] text-[#FFD9D4]">{error}</span>}
    </div>
  );
}

/** A quick fact. An empty one says "Tap to add" and jumps to the details. */
function Fact({ label, value }: { label: string; value: string | null }) {
  const inner = (
    <>
      <span className="text-[11px] text-moss">{label}</span>
      <span className={`text-[14px] font-semibold leading-tight ${value ? "" : "text-leaf"}`}>{value ?? "Tap to add"}</span>
    </>
  );
  return value ? (
    <div className="flex flex-col gap-0.5 rounded-[14px] border border-[#E4E9DC] bg-white p-2.5">{inner}</div>
  ) : (
    <a href="#about" className="flex flex-col gap-0.5 rounded-[14px] border border-dashed border-leaf/50 bg-white p-2.5 text-ink no-underline">
      {inner}
    </a>
  );
}

function AkaNames({ cat, onChange }: { cat: Cat; onChange: () => void }) {
  const [adding, setAdding] = useState(false);
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const full = cat.aka.length >= MAX_AKA;
  // A cat with no name yet: the first name someone gives becomes its "Known as" name.
  const unnamed = !cat.name?.trim();

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    setSaving(true);
    setError("");
    try {
      await addAkaName(cat.id, value, getUserName());
      setValue("");
      setAdding(false);
      onChange();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] font-semibold text-moss">
        {unnamed ? "Nobody has named them yet. Do you know their name?" : "Also known as"}
      </span>
      <div className="flex flex-wrap gap-2">
        {cat.aka.map((n) => (
          <span key={n} className="flex items-baseline gap-1.5 rounded-full border border-[#D5DECB] bg-white px-3.5 py-1.5">
            <span className="text-[12px] italic text-moss">aka</span>
            <span className="font-script text-xl font-bold text-forest">{n}</span>
          </span>
        ))}
        {!full && !adding && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex h-10 items-center gap-1 rounded-full border-[1.5px] border-dashed border-leaf px-3.5 text-[13px] font-semibold text-leaf"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {unnamed ? "Give them a name" : "Add the name you use"}
          </button>
        )}
      </div>

      {adding && (
        <form onSubmit={save} className="flex gap-2">
          <label htmlFor="aka" className="sr-only">
            The name you use for {displayName(cat)}
          </label>
          <input
            id="aka"
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            maxLength={40}
            placeholder={unnamed ? "Their name" : "The name you use"}
            className="h-11 min-w-0 flex-1 rounded-[14px] border-[1.5px] border-leaf bg-white px-3.5 text-[15px] outline-none focus:ring-2 focus:ring-leaf/40"
          />
          <button
            type="submit"
            disabled={saving || !value.trim()}
            className="h-11 rounded-full bg-leaf px-4 font-semibold text-jasmine disabled:opacity-50"
          >
            {saving ? "Saving…" : "Add"}
          </button>
          <button type="button" onClick={() => setAdding(false)} className="h-11 px-2 text-[14px] text-moss">
            Cancel
          </button>
        </form>
      )}
      {error && (
        <p role="alert" className="text-[13px] text-alert">
          {error}
        </p>
      )}
    </div>
  );
}
