import Link from "next/link";
import { Jasmine } from "@/components/garden-art";

const arrow = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8FA690" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m9 6 6 6-6 6" />
  </svg>
);

const options = [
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
    title: "Report a concern",
    text: "Hurt, missing (“Have you seen?”) or needs help",
    icon: (
      <>
        <path d="M12 3 2 20h20z" />
        <path d="M12 10v4M12 17h.01" />
      </>
    ),
  },
  {
    href: "/add/cat",
    title: "Register a new cat",
    text: "Add a cat that is not on the map yet",
    icon: (
      <>
        <path d="M5 4l4 4h6l4-4v9a7 7 0 0 1-14 0z" />
        <path d="M9.5 13h.01M14.5 13h.01" />
      </>
    ),
  },
];

export default function AddPage() {
  return (
    <main className="flex flex-1 flex-col justify-end bg-forest/40">
      <section className="flex flex-col gap-3.5 rounded-t-[28px] bg-jasmine px-[18px] pb-6 pt-2.5 shadow-[0_-8px_30px_rgba(12,30,18,.3)]">
        <span className="h-[5px] w-10 self-center rounded-full bg-[#CBD5C2]" />
        <h1 className="font-script text-[32px] font-bold text-forest">What would you like to add?</h1>

        <Link
          href="/add/sighting"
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
            <span className="font-script text-[28px] font-bold leading-none">Register a sighting</span>
            <span className="text-[14px] text-[#DDEBD5]">I have just seen a cat. Three quick taps.</span>
          </span>
        </Link>

        <ul className="flex flex-col">
          {options.map((o) => (
            <li key={o.href}>
              <Link href={o.href} className="flex items-center gap-3.5 border-b border-[#EEF1E8] px-1 py-3 text-ink no-underline">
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
        <Link href="/" className="self-center px-6 py-3 text-[15px] font-semibold text-moss no-underline">
          Cancel
        </Link>
      </section>
    </main>
  );
}
