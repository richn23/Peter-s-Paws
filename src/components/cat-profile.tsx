"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { CatFace } from "@/components/cat-face";
import { JasmineVine } from "@/components/garden-art";
import { LoadError, Loading } from "@/components/load-state";
import { addAkaName, coatInfo, displayName, formatDate, MAX_AKA, timeAgo, type Cat } from "@/lib/cats";
import { uploadPhoto } from "@/lib/photos";
import { setCatPhoto } from "@/lib/posts";
import { useCat, useOpenConcerns } from "@/lib/use-cats";
import { getUserName } from "@/lib/user-name";

export function CatProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: cat, error, loading, reload } = useCat(id);

  if (loading) return <Loading />;
  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!cat) return <LoadError message="We couldn't find this cat." />;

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
          <CatFace cat={cat} size={132} className="border-4 border-jasmine" />
          <span className="mt-1.5 text-sm italic text-mint">{cat.is_memorial ? "In loving memory of" : "Known as"}</span>
          <h1 className="font-script text-5xl font-bold leading-none text-jasmine">{name}</h1>
          {!cat.photo_url && <AddPhoto cat={cat} onChange={onChange} />}
          {cat.is_memorial && cat.died_on && (
            <span className="text-[13px] italic text-mint">Died {formatDate(cat.died_on)}</span>
          )}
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

        {cat.is_memorial && cat.memorial_note && (
          <p className="rounded-2xl border border-line bg-white px-4 py-3 text-[15px] leading-relaxed">{cat.memorial_note}</p>
        )}

        <AkaNames cat={cat} onChange={onChange} />

        {/* Quick facts */}
        <div className="grid grid-cols-3 gap-2">
          <Fact label="Home patch" value={cat.home_building ? `Building ${cat.home_building}` : "Not sure"} />
          <Fact
            label="Last seen"
            value={cat.is_memorial ? "—" : cat.last_seen_at ? timeAgo(cat.last_seen_at) : "Not yet"}
          />
          <Fact label="Personality" value={cat.personality || "Not sure"} />
        </div>

        {!cat.is_memorial && cat.last_seen_place && (
          <p className="flex items-center gap-2.5 text-[13px] text-moss">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2F6B3F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
              <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
              <circle cx="12" cy="9.5" r="2.5" />
            </svg>
            Last sighting: {cat.last_seen_place}
            {cat.last_seen_at && `, ${timeAgo(cat.last_seen_at)}`}
          </p>
        )}

        {cat.is_memorial ? (
          <Link
            href="/memory"
            className="flex h-[52px] items-center justify-center gap-2 rounded-full bg-leaf px-5 font-semibold text-jasmine no-underline"
          >
            Share a memory of {name}
          </Link>
        ) : (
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
        )}
        {!cat.is_memorial && (
          <Link
            href={`/add/moment?cat=${cat.id}`}
            className="-mt-1.5 flex h-11 items-center justify-center rounded-full border-[1.5px] border-leaf px-5 text-[15px] font-semibold text-leaf no-underline"
          >
            Share a moment with {name}
          </Link>
        )}

        {/* About the cat */}
        <section className="flex flex-col gap-2 rounded-2xl border border-line bg-white px-4 py-3">
          <h2 className="font-script text-2xl font-bold text-forest">About {name}</h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[14px]">
            <dt className="text-moss">Coat</dt>
            <dd>{coatInfo(cat.coat).label}{cat.pattern ? `, ${cat.pattern}` : ""}</dd>
            <dt className="text-moss">Marks</dt>
            <dd>{cat.marks || "Not sure"}</dd>
            <dt className="text-moss">Neutered</dt>
            <dd className="capitalize">{cat.neutered === "unknown" ? "Not sure" : cat.neutered}</dd>
          </dl>
        </section>

        <section className="flex flex-col gap-1 rounded-2xl border border-dashed border-line px-4 py-4 text-center">
          <h2 className="font-script text-2xl font-bold text-forest">{cat.is_memorial ? "Memories" : "Story"}</h2>
          <p className="text-[14px] text-moss">
            {cat.is_memorial
              ? "Memories and photos from neighbours will appear here."
              : "Moments, photos and sightings will appear here."}
          </p>
        </section>
      </div>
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

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-[14px] border border-[#E4E9DC] bg-white p-2.5">
      <span className="text-[11px] text-moss">{label}</span>
      <span className="text-[14px] font-semibold leading-tight">{value}</span>
    </div>
  );
}

function AkaNames({ cat, onChange }: { cat: Cat; onChange: () => void }) {
  const [adding, setAdding] = useState(false);
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const full = cat.aka.length >= MAX_AKA;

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
      <span className="text-[13px] font-semibold text-moss">Also known as</span>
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
            Add the name you use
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
            placeholder="The name you use"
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
