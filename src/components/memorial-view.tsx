"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { CatFace } from "@/components/cat-face";
import { Jasmine, JasmineVine } from "@/components/garden-art";
import { LoadError } from "@/components/load-state";
import { displayName, formatDate, timeAgo, type Cat } from "@/lib/cats";
import { MEMORIAL_CONTENT, SPOTTY_ID } from "@/lib/memorial-content";
import { addMemory, fetchMemorial, lightCandle, litCandleFor } from "@/lib/memories";
import { uploadPhoto } from "@/lib/photos";
import { setCatPhoto, shareToWhatsApp } from "@/lib/posts";
import { useLoad } from "@/lib/use-cats";

const noop = () => () => {};

export function MemorialView({ cat, onChange }: { cat: Cat; onChange: () => void }) {
  const router = useRouter();
  const name = displayName(cat);
  const content = MEMORIAL_CONTENT[cat.id];
  const load = useCallback(() => fetchMemorial(cat.id), [cat.id]);
  const { data, error, reload } = useLoad(load);
  const memories = (data?.memories ?? []).filter((m) => m.text);
  const photos = [cat.photo_url, ...(data?.memories ?? []).map((m) => m.photo_url)].filter((u): u is string => Boolean(u));

  const formRef = useRef<HTMLDivElement>(null);
  const [writing, setWriting] = useState(false);
  function openForm() {
    setWriting(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  }

  function share() {
    const text = `Remembering ${name} in The Gardens. Peter Paws: ${window.location.href}`;
    if (navigator.share) navigator.share({ title: `In memory of ${name}`, text, url: window.location.href }).catch(() => {});
    else shareToWhatsApp(text);
  }

  const facts = content?.facts ?? (cat.died_on ? [{ value: formatDate(cat.died_on), label: "said goodbye" }] : []);

  return (
    <>
      {/* Photo across the top */}
      <div className="relative h-[380px] overflow-hidden bg-forest">
        {cat.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cat.photo_url} alt={name} className="absolute inset-0 size-full object-cover" style={{ objectPosition: "30% 40%" }} />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 pb-24">
            <JasmineVine className="pointer-events-none absolute -right-5 top-16 h-[150px] w-[200px] opacity-70" />
            <CatFace cat={cat} size={130} className="border-4 border-jasmine" />
            <AddPhotoButton cat={cat} hasPhoto={false} onDone={onChange} label={cat.id === SPOTTY_ID ? "Add his photo" : "Add a photo"} dark />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-[150px] bg-gradient-to-t from-[rgba(18,46,30,.92)] to-transparent" />

        <button
          type="button"
          aria-label="Back"
          onClick={() => (window.history.length > 1 ? router.back() : router.push("/memory"))}
          className="absolute left-3 top-[calc(12px+env(safe-area-inset-top))] flex size-11 items-center justify-center rounded-full bg-[rgba(18,46,30,.45)] text-jasmine"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <button
          type="button"
          aria-label={`Share ${name}'s memorial`}
          onClick={share}
          className="absolute right-3 top-[calc(12px+env(safe-area-inset-top))] flex size-11 items-center justify-center rounded-full bg-[rgba(18,46,30,.45)] text-jasmine"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 12v8h16v-8M12 3v13M7 8l5-5 5 5" />
          </svg>
        </button>

        <div className="absolute bottom-[18px] left-5 flex flex-col text-jasmine">
          <span className="text-[14px] italic text-[#DDEBD5]">In loving memory · known as</span>
          <h1 className="font-script text-[60px] font-bold leading-none">{name}</h1>
          {cat.aka.length > 0 && (
            <span className="font-script text-[26px] font-bold text-[#E9F2E2]">aka {cat.aka.join(", ")}</span>
          )}
        </div>
        <Jasmine size={30} outline="#E6DDBF" className="absolute bottom-[26px] right-[22px]" />
        <Jasmine size={20} outline="#E6DDBF" className="absolute bottom-[60px] right-14 opacity-85" />
      </div>

      <div className="flex flex-col gap-5 px-4 pb-10 pt-[18px]">
        {facts.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col gap-0.5 rounded-[14px] border border-[#E4E9DC] bg-white p-2.5 text-center">
                <span className="font-script text-2xl font-bold leading-tight text-forest">{f.value}</span>
                <span className="text-[12px] text-moss">{f.label}</span>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <div className="flex gap-2.5">
            <CandleButton catId={cat.id} onLit={reload} />
            <button
              type="button"
              onClick={openForm}
              className="flex h-[52px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-[1.5px] border-leaf bg-white px-2 text-[15px] font-semibold text-leaf"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
              </svg>
              Add a memory
            </button>
          </div>
          {data && data.candles > 0 && (
            <p className="text-center text-[13px] text-moss">
              {data.candles} {data.candles === 1 ? "candle" : "candles"} lit for {name}
            </p>
          )}
        </div>

        {/* His story */}
        {content?.story ? (
          <section className="flex flex-col gap-2.5">
            <h2 className="font-script text-[30px] font-bold text-forest">His story</h2>
            {content.story.map((line) => (
              <p key={line} className="flex items-start gap-3 text-[15px] leading-normal">
                <Jasmine size={20} outline="#B9C9A8" className="mt-px shrink-0" />
                {line}
              </p>
            ))}
          </section>
        ) : (
          cat.memorial_note && <p className="text-[15px] leading-relaxed">{cat.memorial_note}</p>
        )}

        {content?.friend && (
          <div className="flex items-center gap-3.5 rounded-[18px] bg-sage p-3.5">
            <div className="flex items-center">
              <CatFace cat={cat} size={52} className="border-[3px] border-jasmine" />
              <span className="-ml-2.5 flex size-[34px] items-center justify-center rounded-full bg-jasmine text-terracotta">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
                </svg>
              </span>
            </div>
            <span className="text-[14px] leading-snug text-forest">
              <span className="font-script text-xl font-bold">{content.friend.title}</span>
              <br />
              {content.friend.text}
            </span>
          </div>
        )}

        {/* Memories */}
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-script text-[30px] font-bold text-forest">Memories</h2>
            {data && <span className="text-[13px] text-moss">{memories.length} shared</span>}
          </div>
          {error && <LoadError message={error} onRetry={reload} />}
          {memories.map((m) => (
            <figure key={m.id} className="flex flex-col gap-2.5 rounded-[18px] border border-[#E4E9DC] bg-white px-[18px] pb-3.5 pt-[18px] shadow-[0_2px_8px_rgba(31,77,51,.08)]">
              <span aria-hidden="true" className="h-[18px] font-script text-[40px] font-bold leading-[.6] text-[#9FBF8F]">
                &ldquo;
              </span>
              <blockquote className="whitespace-pre-line text-[15px] italic leading-relaxed">{m.text}</blockquote>
              <figcaption className="border-t border-[#EEF1E8] pt-2 text-[12px] text-moss">
                {m.source === "whatsapp" ? "Shared in the Gardens WhatsApp group" : `${m.created_by || "A neighbour"} · ${timeAgo(m.created_at)}`}
              </figcaption>
            </figure>
          ))}

          <div ref={formRef}>
            {writing ? (
              <MemoryForm
                cat={cat}
                onCancel={() => setWriting(false)}
                onSaved={() => {
                  setWriting(false);
                  reload();
                  onChange();
                }}
              />
            ) : (
              <button
                type="button"
                onClick={openForm}
                className="flex h-14 w-full items-center justify-center gap-2 rounded-[18px] border-2 border-dashed border-[#8FA690] font-semibold text-leaf"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Add your memory of {name}
              </button>
            )}
          </div>
        </section>

        {/* Photos */}
        <section className="flex flex-col gap-2.5">
          <h2 className="font-script text-[30px] font-bold text-forest">Photos</h2>
          <div className="grid grid-cols-3 gap-2">
            {photos.map((url) => (
              <a key={url} href={url} target="_blank" rel="noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`${name}`} loading="lazy" className="h-[110px] w-full rounded-[14px] object-cover" />
              </a>
            ))}
            <AddPhotoButton
              cat={cat}
              hasPhoto={Boolean(cat.photo_url)}
              onDone={() => {
                reload();
                onChange();
              }}
              label="Add a photo"
            />
          </div>
        </section>

        {cat.id === SPOTTY_ID && <p className="text-center text-[14px] italic text-moss">Peter Paws is named in his memory.</p>}
      </div>
    </>
  );
}

function CandleButton({ catId, onLit }: { catId: string; onLit: () => void }) {
  const alreadyLit = useSyncExternalStore(noop, () => litCandleFor(catId), () => false);
  const [lit, setLit] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const done = lit || alreadyLit;

  async function light() {
    setBusy(true);
    setError("");
    try {
      await lightCandle(catId);
      setLit(true);
      onLit();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={light}
      disabled={busy || lit}
      title={error || undefined}
      className="flex h-[52px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-leaf px-2 text-[15px] font-semibold text-jasmine disabled:opacity-70"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3c2 2.5 3 4 3 5.5a3 3 0 0 1-6 0C9 7 10 5.5 12 3z" />
        <path d="M9.5 12h5v9h-5z" />
      </svg>
      {error ? "Try again" : busy ? "Lighting…" : done ? "Candle lit" : "Light a candle"}
    </button>
  );
}

function MemoryForm({ cat, onCancel, onSaved }: { cat: Cat; onCancel: () => void; onSaved: () => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    setError("");
    try {
      await addMemory(cat.id, text, null);
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-2.5 rounded-[18px] border-[1.5px] border-leaf bg-white p-4">
      <label htmlFor="memory" className="font-script text-2xl font-bold text-forest">
        Your memory of {displayName(cat)}
      </label>
      <textarea
        id="memory"
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={3000}
        rows={5}
        placeholder="A moment you remember, or what they meant to you…"
        className="rounded-[14px] border border-[#D5DECB] bg-cream p-3 text-[15px] leading-relaxed outline-none focus:ring-2 focus:ring-leaf/40"
      />
      {error && (
        <p role="alert" className="text-[13px] text-alert">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="submit" disabled={busy || !text.trim()} className="h-11 flex-1 rounded-full bg-leaf font-semibold text-jasmine disabled:opacity-50">
          {busy ? "Saving…" : "Share memory"}
        </button>
        <button type="button" onClick={onCancel} className="h-11 px-3 text-[14px] text-moss">
          Cancel
        </button>
      </div>
    </form>
  );
}

/** Adds a photo to the memorial. The first one also becomes the main photo. */
function AddPhotoButton({
  cat,
  hasPhoto,
  onDone,
  label,
  dark = false,
}: {
  cat: Cat;
  hasPhoto: boolean;
  onDone: () => void;
  label: string;
  dark?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const url = await uploadPhoto(file);
      if (hasPhoto) await addMemory(cat.id, "", url);
      else await setCatPhoto(cat.id, url);
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const style = dark
    ? "h-10 rounded-full bg-jasmine/15 px-4 text-[14px] font-semibold text-jasmine"
    : "h-[110px] flex-col rounded-[14px] border-2 border-dashed border-[#8FA690] text-[13px] text-moss";

  return (
    <label className={`relative flex cursor-pointer items-center justify-center gap-1.5 ${style}`}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
        <circle cx="12" cy="13" r="3.5" />
      </svg>
      {busy ? "Uploading…" : error ? "Try again" : label}
      <input type="file" accept="image/*" className="sr-only" onChange={pick} disabled={busy} aria-label={`${label} of ${displayName(cat)}`} />
    </label>
  );
}
