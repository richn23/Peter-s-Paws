"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Jasmine } from "@/components/garden-art";

// The + menu: a sheet that slides up over whatever screen you're on.
// Tapping outside, swiping it down or tapping Cancel leaves you where you were.

let open = false;
const listeners = new Set<() => void>();
function setOpen(v: boolean) {
  open = v;
  listeners.forEach((fn) => fn());
}
export const openAddSheet = () => setOpen(true);
const closeAddSheet = () => setOpen(false);

function useOpen() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => open,
    () => false,
  );
}

const arrow = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8FA690" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m9 6 6 6-6 6" />
  </svg>
);

const others = [
  {
    href: "/add/moment",
    title: "Share a moment",
    text: "A photo or story of a cat you love",
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="M3 16l5-5 4 4 3-3 6 6" />
      </>
    ),
  },
  {
    href: "/add/concern",
    title: "Missing cat or asking for help",
    text: "“Have you seen...?”, or food, vet costs, adoption",
    icon: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
  },
];

export function AddSheet() {
  const isOpen = useOpen();
  const [drag, setDrag] = useState(0);
  const startY = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeAddSheet();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[3000]" role="dialog" aria-modal="true" aria-label="What would you like to add?">
      <button type="button" aria-label="Close" onClick={closeAddSheet} className="absolute inset-0 cursor-default bg-forest/45" />
      <section
        className="absolute inset-x-0 bottom-0 mx-auto flex max-w-md flex-col gap-3 rounded-t-[28px] bg-jasmine px-[18px] pb-[calc(16px+env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-8px_30px_rgba(12,30,18,.3)] animate-[sheet-up_.22s_ease-out]"
        style={{ transform: drag ? `translateY(${drag}px)` : undefined }}
        onTouchStart={(e) => (startY.current = e.touches[0].clientY)}
        onTouchMove={(e) => {
          if (startY.current !== null) setDrag(Math.max(0, e.touches[0].clientY - startY.current));
        }}
        onTouchEnd={() => {
          if (drag > 90) closeAddSheet();
          setDrag(0);
          startY.current = null;
        }}
      >
        <span className="h-[5px] w-10 self-center rounded-full bg-[#CBD5C2]" />
        <h2 className="font-script text-[30px] font-bold leading-tight text-forest">What would you like to add?</h2>

        <Link
          href="/add/sighting"
          onClick={closeAddSheet}
          className="relative flex items-center gap-3.5 overflow-hidden rounded-[22px] bg-leaf p-[18px] text-jasmine no-underline shadow-[0_6px_16px_rgba(31,77,51,.35)]"
        >
          <Jasmine size={26} className="absolute right-3 top-2 opacity-90" />
          <Jasmine size={16} className="absolute right-11 top-10 opacity-70" />
          <span className="flex size-[52px] shrink-0 items-center justify-center rounded-full bg-jasmine text-leaf">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="font-script text-[28px] font-bold leading-none">I&apos;ve seen a cat</span>
            <span className="text-[14px] text-[#DDEBD5]">Any cat, known or new. A few quick taps.</span>
          </span>
        </Link>

        <Link
          href="/add/sighting?hurt=1"
          onClick={closeAddSheet}
          className="flex items-center gap-3.5 rounded-[18px] bg-alert px-[18px] py-3.5 text-white no-underline shadow-[0_4px_12px_rgba(179,38,30,.3)]"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-alert">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3 2 20h20z" />
              <path d="M12 10v4M12 17h.01" />
            </svg>
          </span>
          <span className="flex flex-col">
            <span className="text-[17px] font-bold">A cat is hurt</span>
            <span className="text-[13px] text-[#FFE1DC]">Alert neighbours with a red pin</span>
          </span>
        </Link>

        <ul className="flex flex-col">
          {others.map((o) => (
            <li key={o.href}>
              <Link href={o.href} onClick={closeAddSheet} className="flex items-center gap-3.5 border-b border-[#EEF1E8] px-1 py-3 text-ink no-underline">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-sage text-forest">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {o.icon}
                  </svg>
                </span>
                <span className="flex flex-1 flex-col gap-0.5">
                  <span className="text-base font-semibold">{o.title}</span>
                  <span className="text-[13px] text-moss">{o.text}</span>
                </span>
                {arrow}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between">
          <Link href="/add/cat" onClick={closeAddSheet} className="px-1 py-3 text-[13px] font-semibold text-leaf">
            Add a cat with full details
          </Link>
          <button type="button" onClick={closeAddSheet} className="px-4 py-3 text-[15px] font-semibold text-moss">
            Cancel
          </button>
        </div>
      </section>
    </div>
  );
}
