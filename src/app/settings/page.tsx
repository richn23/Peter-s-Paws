"use client";

import Link from "next/link";
import { useState } from "react";
import { AppHeader } from "@/components/app-header";
import { WHATSAPP_GROUP_URL } from "@/lib/config";
import { clearLocalData, setPrefs, usePrefs, type NotifyKind } from "@/lib/prefs";
import { setUserName } from "@/lib/user-name";
import { useUserName } from "@/lib/use-user-name";

const NOTIFY: { kind: NotifyKind; label: string; hint: string }[] = [
  { kind: "hurt", label: "Hurt or unwell cats", hint: "Near you, or across The Gardens (choose below)" },
  { kind: "missing", label: "Missing cats", hint: "“Have you seen...?” posts" },
  { kind: "moments", label: "New moments", hint: "Photos and stories" },
  { kind: "memorials", label: "Memorials", hint: "Candles and memories" },
];

const box = "flex flex-col rounded-[18px] border border-[#E4E9DC] bg-white px-4 py-1.5 shadow-[0_2px_8px_rgba(31,77,51,.08)]";
const heading = "text-[13px] font-semibold text-moss";

export default function SettingsPage() {
  const saved = useUserName() ?? "";
  const prefs = usePrefs();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    setUserName(draft);
    setEditing(false);
  }

  return (
    <>
      <AppHeader title="Settings" />
      <div className="flex flex-col gap-3.5 px-4 pb-10 pt-4">
        {/* You */}
        <section className="flex flex-col gap-1.5">
          <h2 className={heading}>You</h2>
          <div className={box}>
            {editing ? (
              <form onSubmit={save} className="flex gap-2 py-2.5">
                <label htmlFor="name" className="sr-only">
                  Your name
                </label>
                <input
                  id="name"
                  autoFocus
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={40}
                  className="h-11 min-w-0 flex-1 rounded-[14px] border-[1.5px] border-leaf bg-cream px-3.5 text-base outline-none focus:ring-2 focus:ring-leaf/40"
                />
                <button type="submit" disabled={!draft.trim()} className="h-11 rounded-full bg-leaf px-4 font-semibold text-jasmine disabled:opacity-50">
                  Save
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-3 py-2.5">
                <span className="flex size-11 items-center justify-center rounded-full bg-sage text-lg font-bold text-forest">
                  {saved.slice(0, 1).toUpperCase()}
                </span>
                <span className="flex flex-1 flex-col">
                  <span className="text-base font-semibold">{saved}</span>
                  <span className="text-[12px] text-moss">Saved on this phone only</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setDraft(saved);
                    setEditing(true);
                  }}
                  className="px-1 py-3 text-[14px] font-semibold text-leaf"
                >
                  Change
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Tell me about */}
        <section className="flex flex-col gap-1.5">
          <h2 className={heading}>Show in the bell</h2>
          <div className={box}>
            {NOTIFY.map((n, i) => {
              const on = prefs.notify[n.kind];
              return (
                <label key={n.kind} className={`flex min-h-[52px] cursor-pointer items-center gap-3 py-1.5 ${i < NOTIFY.length - 1 ? "border-b border-[#EEF1E8]" : ""}`}>
                  <span className="flex flex-1 flex-col">
                    <span className="text-[15px]">{n.label}</span>
                    <span className="text-[12px] text-moss">{n.hint}</span>
                  </span>
                  <input
                    type="checkbox"
                    role="switch"
                    checked={on}
                    onChange={() => setPrefs({ notify: { ...prefs.notify, [n.kind]: !on } })}
                    className="peer sr-only"
                  />
                  <span aria-hidden="true" className={`relative h-7 w-12 shrink-0 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-leaf/50 ${on ? "bg-leaf" : "bg-[#C9D2C0]"}`}>
                    <span className={`absolute top-[3px] size-[22px] rounded-full bg-white shadow transition-all ${on ? "left-[23px]" : "left-[3px]"}`} />
                  </span>
                </label>
              );
            })}
          </div>
          <p className="px-1 text-[12px] text-moss">The app doesn&apos;t send phone notifications yet. Open the bell at the top to see what&apos;s new.</p>
        </section>

        {/* Hurt-cat alerts: how far */}
        <section className="flex flex-col gap-1.5">
          <h2 className={heading}>Hurt-cat alerts from</h2>
          <div className={box}>
            <div className="flex gap-2 py-3">
              {(
                [
                  ["near", "Near me"],
                  ["all", "Whole Gardens"],
                ] as const
              ).map(([value, label]) => {
                const on = prefs.hurtRange === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setPrefs({ hurtRange: value })}
                    className={`h-11 flex-1 rounded-full text-[15px] font-semibold ${on ? "bg-leaf text-jasmine" : "border border-[#D5DECB] bg-white text-ink"}`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <p className="pb-2.5 text-[12px] text-moss">
              {prefs.hurtRange === "near"
                ? "Only hurt cats within about 300 metres of where you are. If your location is off, you'll see them all."
                : "Every hurt cat in The Gardens."}
            </p>
          </div>
        </section>

        {/* Community */}
        <section className="flex flex-col gap-1.5">
          <h2 className={heading}>Community</h2>
          <div className={box}>
            <div className="flex min-h-[52px] items-center border-b border-[#EEF1E8]">
              <span className="flex flex-1 flex-col">
                <span className="text-[15px]">Community code</span>
                <span className="text-[12px] text-moss">Optional, coming later</span>
              </span>
            </div>
            {WHATSAPP_GROUP_URL && (
              <a href={WHATSAPP_GROUP_URL} target="_blank" rel="noopener noreferrer" className="flex min-h-[52px] items-center border-b border-[#EEF1E8] text-ink no-underline">
                <span className="flex flex-1 flex-col">
                  <span className="text-[15px]">WhatsApp backup group</span>
                  <span className="text-[12px] text-moss">Opens WhatsApp</span>
                </span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#55685A" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="m9 6 6 6-6 6" />
                </svg>
              </a>
            )}
            <Link href="/about" className="flex min-h-[52px] items-center text-[15px] text-ink no-underline">
              <span className="flex-1">About Peter&apos;s Paws</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#55685A" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="m9 6 6 6-6 6" />
              </svg>
            </Link>
          </div>
        </section>

        {confirmClear ? (
          <div className="flex flex-col items-center gap-2 rounded-[18px] border border-[#F0B8B0] bg-[#FCEBE8] p-4 text-center">
            <p className="text-[14px]">This removes your name and choices from this phone. Anything you&apos;ve shared stays in the app.</p>
            <div className="flex gap-2">
              <button type="button" onClick={clearLocalData} className="h-11 rounded-full bg-alert px-4 font-semibold text-white">
                Yes, clear it
              </button>
              <button type="button" onClick={() => setConfirmClear(false)} className="h-11 px-3 text-[14px] text-moss">
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmClear(true)} className="self-center p-3 text-[14px] font-semibold text-alert">
            Clear my name and data from this phone
          </button>
        )}
      </div>
    </>
  );
}
