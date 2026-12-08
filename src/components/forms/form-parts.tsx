"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { CatFace } from "@/components/cat-face";
import { JasmineVine } from "@/components/garden-art";
import { displayName, matchesSearch, type Cat } from "@/lib/cats";
import { useMyLocation } from "@/lib/location";
import { metresBetween } from "@/lib/places";

// ---------- Page frame: green header with a close button, and a save button at the bottom ----------

export function FormShell({
  title,
  onSubmit,
  submit,
  children,
  closeHref = "/",
}: {
  /** Where X goes if there is no screen to go back to. */
  closeHref?: string;
  title: string;
  onSubmit: (e: React.FormEvent) => void;
  submit: React.ReactNode;
  children: React.ReactNode;
}) {
  const router = useRouter();
  // X goes back to wherever the person started.
  const close = () => (window.history.length > 1 ? router.back() : router.push(closeHref));
  return (
    <form onSubmit={onSubmit} className="flex flex-col">
      <header className="relative overflow-hidden rounded-b-[26px] bg-forest px-4 pb-4 pt-[calc(14px+env(safe-area-inset-top))] shadow-[0_4px_14px_rgba(20,50,30,.3)]">
        <JasmineVine className="pointer-events-none absolute -right-3.5 top-0 opacity-55" />
        <div className="relative flex items-center gap-1.5">
          <button type="button" onClick={close} aria-label="Close" className="-ml-2.5 flex size-11 items-center justify-center text-jasmine">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <h1 className="font-script text-[30px] font-bold leading-none text-jasmine">{title}</h1>
        </div>
      </header>
      <div className="flex flex-col gap-5 px-4 pb-28 pt-4">{children}</div>
      <div className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-md border-t border-line bg-jasmine px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3">
        {submit}
      </div>
    </form>
  );
}

export function SubmitButton({
  busy,
  disabled,
  children,
  tone = "green",
}: {
  busy: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  tone?: "green" | "red";
}) {
  return (
    <button
      type="submit"
      disabled={busy || disabled}
      className={`flex h-[52px] w-full items-center justify-center gap-2 rounded-full px-5 text-base font-semibold text-jasmine disabled:opacity-50 ${
        tone === "red" ? "bg-alert" : "bg-leaf"
      }`}
    >
      {busy ? "Saving…" : children}
    </button>
  );
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-2 text-[13px] font-semibold text-moss">{label}</legend>
      {children}
      {hint && <p className="text-[12px] text-moss">{hint}</p>}
    </fieldset>
  );
}

export function ErrorNote({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl bg-[#FCEBE8] px-3 py-2 text-[14px] text-alert">
      {message}
    </p>
  );
}

// ---------- Choice buttons ----------

export function Chips<T extends string>({
  options,
  value,
  onChange,
  tone = "green",
}: {
  options: { value: T; label: React.ReactNode }[];
  value: T | null;
  onChange: (v: T) => void;
  tone?: "green" | "red";
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[14px] font-medium ${
              on
                ? tone === "red"
                  ? "border-alert bg-alert text-jasmine"
                  : "border-leaf bg-leaf text-jasmine"
                : "border-[#D5DECB] bg-white text-ink"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

// ---------- Cat picker: a search box and a row of faces, nearest first ----------

export function CatPicker({
  cats,
  selected,
  onToggle,
  noneLabel,
  noneSelected,
  onNone,
  ringColour = "#2F6B3F",
  sortByNear = true,
}: {
  cats: Cat[];
  selected: string[];
  onToggle: (id: string) => void;
  /** e.g. "A cat I don't know" */
  noneLabel?: string;
  noneSelected?: boolean;
  onNone?: () => void;
  ringColour?: string;
  /** Put the cats nearest to you first (otherwise most recently seen first). */
  sortByNear?: boolean;
}) {
  const here = useMyLocation(sortByNear).pos;
  const [query, setQuery] = useState("");

  const shown = useMemo(() => {
    const distance = (c: Cat) => (here && c.lat != null && c.lng != null ? metresBetween(here, [c.lat, c.lng]) : Infinity);
    const list = cats.filter((c) => selected.includes(c.id) || matchesSearch(c, query));
    if (sortByNear && here) list.sort((a, b) => distance(a) - distance(b));
    // Chosen cats stay at the front so they don't vanish while searching.
    return [...list.filter((c) => selected.includes(c.id)), ...list.filter((c) => !selected.includes(c.id))];
  }, [cats, query, here, selected, sortByNear]);

  return (
    <div className="flex flex-col gap-2.5">
      {cats.length > 6 && (
        <label className="flex h-11 items-center gap-2 rounded-full border border-[#D5DECB] bg-white px-4 text-moss">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or colour"
            aria-label="Search cats"
            className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-moss"
          />
        </label>
      )}
      {sortByNear && here && cats.length > 1 && !query && <span className="-mb-1 text-[12px] text-moss">Nearest to you first</span>}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 pt-1 [scrollbar-width:none]">
        {shown.map((cat) => {
          const on = selected.includes(cat.id);
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(cat.id)}
              className="relative flex w-[72px] shrink-0 flex-col items-center gap-1"
            >
              <span className="rounded-full" style={{ boxShadow: `0 0 0 3px ${on ? ringColour : "#FFFFFF"}` }}>
                <CatFace cat={cat} size={56} />
              </span>
              {on && (
                <span
                  className="absolute right-1 top-10 flex size-5 items-center justify-center rounded-full border-2 border-cream text-white"
                  style={{ background: ringColour }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12l5 5 9-10" />
                  </svg>
                </span>
              )}
              <span className="line-clamp-2 w-full text-center font-script text-[16px] font-bold leading-tight text-forest">{displayName(cat)}</span>
            </button>
          );
        })}
        {shown.length === 0 && <p className="py-3 text-[14px] text-moss">No cats match that.</p>}
      </div>
      {noneLabel && onNone && (
        <button
          type="button"
          aria-pressed={noneSelected}
          onClick={onNone}
          className={`flex h-12 items-center gap-2.5 rounded-full border-2 border-dashed px-4 text-[15px] font-semibold ${
            noneSelected ? "border-leaf bg-sage text-forest" : "border-[#8FA690] text-moss"
          }`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          {noneLabel}
        </button>
      )}
    </div>
  );
}

// ---------- Photo picker ----------

export function PhotoPicker({
  files,
  onChange,
  max = 1,
  big = false,
  label = "Add a photo",
}: {
  files: File[];
  onChange: (files: File[]) => void;
  max?: number;
  big?: boolean;
  label?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const previews = useMemo(() => files.map((f) => ({ f, url: URL.createObjectURL(f) })), [files]);

  return (
    <div className="flex flex-wrap gap-2.5">
      {previews.map(({ f, url }) => (
        <span key={url} className={`relative overflow-hidden rounded-2xl ${big ? "h-40 w-40" : "size-14"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="" className="size-full object-cover" onLoad={() => URL.revokeObjectURL(url)} />
          <button
            type="button"
            aria-label="Remove photo"
            onClick={() => onChange(files.filter((x) => x !== f))}
            className="absolute right-1 top-1 flex size-7 items-center justify-center rounded-full bg-ink/70 text-white"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </span>
      ))}
      {files.length < max && (
        <button
          type="button"
          onClick={() => input.current?.click()}
          className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-[#8FA690] bg-[#EEF3E6] text-forest ${
            big ? "h-40 w-full" : "size-14"
          }`}
          aria-label={label}
        >
          <svg width={big ? 30 : 22} height={big ? 30 : 22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
          {big && <span className="font-script text-2xl font-bold">{label}</span>}
          {big && max > 1 && <span className="text-[13px] text-moss">Up to {max}</span>}
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple={max > 1}
        className="hidden"
        onChange={(e) => {
          const picked = Array.from(e.target.files ?? []);
          onChange([...files, ...picked].slice(0, max));
          e.target.value = "";
        }}
      />
    </div>
  );
}

// ---------- When ----------

export type When = "now" | "30" | "earlier" | "custom";

export function whenToDate(when: When, custom: string): Date {
  if (when === "30") return new Date(Date.now() - 30 * 60_000);
  if (when === "earlier") return new Date(Date.now() - 3 * 60 * 60_000);
  // A time in the future (picked by mistake) counts as now.
  if (when === "custom" && custom) return new Date(Math.min(new Date(custom).getTime(), Date.now()));
  return new Date();
}

export function WhenPicker({
  when,
  custom,
  onWhen,
  onCustom,
}: {
  when: When;
  custom: string;
  onWhen: (w: When) => void;
  onCustom: (v: string) => void;
}) {
  return (
    <>
      <Chips
        value={when}
        onChange={onWhen}
        options={[
          { value: "now", label: "Just now" },
          { value: "30", label: "30 min ago" },
          { value: "earlier", label: "Earlier today" },
          { value: "custom", label: "Pick a time" },
        ]}
      />
      {when === "custom" && (
        <label className="flex flex-col gap-1 text-[13px] text-moss">
          Date and time
          <input
            type="datetime-local"
            value={custom}
            onChange={(e) => onCustom(e.target.value)}
            className="h-11 rounded-[14px] border border-[#D5DECB] bg-white px-3 text-[15px] text-ink"
          />
        </label>
      )}
    </>
  );
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  const { label, ...rest } = props;
  return (
    <textarea
      aria-label={label}
      {...rest}
      className="min-h-[92px] rounded-2xl border border-[#D5DECB] bg-white px-4 py-3 text-[15px] leading-relaxed text-ink outline-none focus:ring-2 focus:ring-leaf/40"
    />
  );
}
