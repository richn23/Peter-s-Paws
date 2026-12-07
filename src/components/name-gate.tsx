"use client";

import { useState } from "react";
import { Jasmine, JasmineVine, PawLogo } from "@/components/garden-art";
import { setUserName } from "@/lib/user-name";
import { useUserName } from "@/lib/use-user-name";

// Shows the welcome screen until the person has told us their name.
export function NameGate({ children }: { children: React.ReactNode }) {
  const name = useUserName();

  return (
    <>
      {children}
      {/* Covers the app while loading, and until a name is saved */}
      {name === null && <div className="fixed inset-0 z-50 bg-forest" />}
      {name === "" && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <Welcome />
        </div>
      )}
    </>
  );
}

function Welcome() {
  const [value, setValue] = useState("");

  function start(e: React.FormEvent) {
    e.preventDefault();
    if (value.trim()) setUserName(value);
  }

  return (
    <main className="relative min-h-dvh overflow-hidden bg-forest text-jasmine">
      <JasmineVine className="pointer-events-none absolute -right-8 top-10 h-[150px] w-[240px] opacity-90" />
      <JasmineVine className="pointer-events-none absolute -left-10 bottom-[210px] h-[160px] w-[200px] rotate-180 opacity-50" />

      <div className="relative mx-auto flex min-h-dvh max-w-md flex-col gap-[22px] px-7 pb-[calc(48px+env(safe-area-inset-bottom))] pt-[calc(110px+env(safe-area-inset-top))]">
        <PawLogo size={72} />

        <div className="flex flex-col gap-1.5">
          <h1 className="font-script text-[56px] font-bold leading-none">Peter Paws</h1>
          <p className="text-lg italic text-mint">Looking out for the cats of The Gardens, together.</p>
        </div>

        <form
          onSubmit={start}
          className="mt-[18px] flex flex-col gap-3.5 rounded-3xl bg-jasmine p-[22px] text-ink shadow-[0_10px_30px_rgba(0,0,0,.25)]"
        >
          <label htmlFor="name" className="font-script text-[28px] font-bold leading-tight text-forest">
            What should neighbours call you?
          </label>
          <input
            id="name"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="given-name"
            maxLength={40}
            placeholder="Your name"
            className="h-[52px] rounded-[14px] border-[1.5px] border-leaf bg-cream px-4 text-[17px] font-medium text-ink outline-none placeholder:text-moss/70 focus:ring-2 focus:ring-leaf/40"
          />
          <span className="text-[13px] leading-relaxed text-moss">
            Your name is saved only on this phone. No sign-up, no email, no password.
          </span>
          <button
            type="submit"
            disabled={!value.trim()}
            className="flex h-[52px] items-center justify-center gap-2 rounded-full bg-leaf px-5 text-base font-semibold text-jasmine disabled:opacity-50"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m9 6 6 6-6 6" />
            </svg>
            Start exploring
          </button>
        </form>

        <div className="mt-auto flex items-center justify-center gap-2.5 text-sm italic text-mint">
          <Jasmine size={22} />
          In memory of Peter, known as Spotty
        </div>
      </div>
    </main>
  );
}
