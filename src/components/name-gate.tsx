"use client";

import { useState } from "react";
import { Jasmine, JasmineVine, PawLogo } from "@/components/garden-art";
import { setPrefs } from "@/lib/prefs";
import { setUserName } from "@/lib/user-name";
import { useUserName } from "@/lib/use-user-name";

// Shows the welcome screen until the person has told us their name.
export function NameGate({ children }: { children: React.ReactNode }) {
  const name = useUserName();
  const [tour, setTour] = useState(false);

  return (
    <>
      {children}
      {tour && name && <WelcomeTour onDone={() => setTour(false)} />}
      {/* Covers the app while loading, and until a name is saved */}
      {name === null && <div className="fixed inset-0 z-50 bg-forest" />}
      {name === "" && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <Welcome onStart={() => setTour(true)} />
        </div>
      )}
    </>
  );
}

function Welcome({ onStart }: { onStart: () => void }) {
  const [value, setValue] = useState("");

  function start(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    // Older news isn't "new" for someone who has only just joined.
    setPrefs({ readAt: new Date().toISOString() });
    setUserName(value);
    onStart();
  }

  return (
    <main className="relative min-h-dvh overflow-hidden bg-forest text-jasmine">
      <JasmineVine className="pointer-events-none absolute -right-8 top-10 h-[150px] w-[240px] opacity-90" />
      <JasmineVine className="pointer-events-none absolute -left-10 bottom-[210px] h-[160px] w-[200px] rotate-180 opacity-50" />

      <div className="relative mx-auto flex min-h-dvh max-w-md flex-col gap-[22px] px-7 pb-[calc(48px+env(safe-area-inset-bottom))] pt-[calc(110px+env(safe-area-inset-top))]">
        <PawLogo size={72} />

        <div className="flex flex-col gap-1.5">
          <h1 className="font-script text-[56px] font-bold leading-none">Peter&apos;s Paws</h1>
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
          In memory of Spotty, aka Peter
        </div>
      </div>
    </main>
  );
}

const TOUR = [
  {
    title: "Spot a cat?",
    text: "Tap the + button and choose “I've seen a cat”, or press and hold on the map where you saw them.",
    icon: (
      <>
        <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
  },
  {
    title: "Every cat has a story",
    text: "Tap a cat on the map to see their profile, where they've been seen, and what neighbours say.",
    icon: (
      <>
        <path d="M5 4l4 4h6l4-4v9a7 7 0 0 1-14 0z" />
        <path d="M9.5 13h.01M14.5 13h.01" />
      </>
    ),
  },
  {
    title: "A cat is hurt?",
    text: "Red pins and the bell alert neighbours, so someone nearby can help quickly.",
    icon: (
      <>
        <path d="M12 3 2 20h20z" />
        <path d="M12 10v4M12 17h.01" />
      </>
    ),
  },
];

/** Three short cards shown once, straight after someone joins. Swipe or tap Next; Skip closes. */
function WelcomeTour({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const [startX, setStartX] = useState<number | null>(null);
  const card = TOUR[i];
  const last = i === TOUR.length - 1;

  return (
    <div className="fixed inset-0 z-[4000] flex items-end justify-center bg-forest/60 sm:items-center" role="dialog" aria-modal="true" aria-label="Welcome">
      <div
        className="mx-auto flex w-full max-w-md flex-col gap-4 rounded-t-[28px] bg-jasmine px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-7 text-ink sm:rounded-[28px]"
        onTouchStart={(e) => setStartX(e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (startX === null) return;
          const dx = e.changedTouches[0].clientX - startX;
          if (dx < -50 && !last) setI(i + 1);
          if (dx > 50 && i > 0) setI(i - 1);
          setStartX(null);
        }}
      >
        <span className="flex size-16 items-center justify-center self-center rounded-full bg-sage text-leaf">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {card.icon}
          </svg>
        </span>
        <h2 className="text-center font-script text-[34px] font-bold leading-tight text-forest">{card.title}</h2>
        <p className="min-h-[72px] text-center text-[16px] leading-relaxed">{card.text}</p>
        <div className="flex justify-center gap-2" aria-hidden="true">
          {TOUR.map((_, n) => (
            <span key={n} className={`h-2 rounded-full transition-all ${n === i ? "w-6 bg-leaf" : "w-2 bg-[#CBD5C2]"}`} />
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button type="button" onClick={onDone} className="h-12 px-4 text-[15px] font-semibold text-moss">
            Skip
          </button>
          <button
            type="button"
            onClick={() => (last ? onDone() : setI(i + 1))}
            className="h-12 flex-1 rounded-full bg-leaf text-[16px] font-semibold text-jasmine"
          >
            {last ? "Start exploring" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
