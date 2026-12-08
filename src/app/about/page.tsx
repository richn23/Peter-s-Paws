import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { SpottyFace } from "@/components/spotty-face";
import { WHATSAPP_GROUP_URL } from "@/lib/config";
import { SPOTTY_ID } from "@/lib/memorial-content";

const FOR = [
  "Getting help fast when a cat is hurt or unwell",
  "Finding missing cats: “Have you seen...?”",
  "Sharing everyday moments of the cats we love",
  "Remembering the cats we have lost",
];

const HOW = [
  "No sign-up. Just tell us your name, saved on your phone",
  "Everyone can help. There are no official carers",
  "Only a confirmed sighting moves a cat’s pin on the map",
  "The WhatsApp groups stay as the backup",
];

function Tick() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2F6B3F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 shrink-0">
      <path d="M5 12l5 5 9-10" />
    </svg>
  );
}

export default function AboutPage() {
  return (
    <>
      <AppHeader title="About" />
      <div className="flex flex-col gap-[18px] px-5 pb-10 pt-5">
        <Link href={`/cats/${SPOTTY_ID}`} className="flex items-center gap-3.5 text-ink no-underline">
          <SpottyFace size={72} className="border-[3px] border-leaf" />
          <span className="flex flex-col">
            <span className="font-script text-[30px] font-bold leading-tight text-forest">Why Peter&apos;s Paws?</span>
            <span className="text-[13px] italic text-moss">Named for Spotty, aka Peter</span>
          </span>
        </Link>
        <p className="text-[15px] leading-relaxed">
          Spotty, also called Peter, was one of the neighbourhood cats of The Gardens. He died on 6 December 2026. This app carries his name so that every
          cat here is noticed, helped and remembered.
        </p>
        <Link href={`/cats/${SPOTTY_ID}`} className="-mt-2 text-[14px] font-semibold text-leaf">
          Read Spotty&apos;s story and light a candle
        </Link>

        <section className="flex flex-col gap-1.5">
          <h2 className="font-script text-[26px] font-bold text-forest">What it is for</h2>
          {FOR.map((t) => (
            <p key={t} className="flex gap-2.5 text-[15px] leading-snug">
              <Tick />
              {t}
            </p>
          ))}
        </section>

        <section className="flex flex-col gap-1.5">
          <h2 className="font-script text-[26px] font-bold text-forest">How it works</h2>
          {HOW.map((t) => (
            <p key={t} className="flex gap-2.5 text-[15px] leading-snug">
              <Tick />
              {t}
            </p>
          ))}
        </section>

        {WHATSAPP_GROUP_URL && (
          <a
            href={WHATSAPP_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center rounded-full bg-[#1F7A4D] font-semibold text-white no-underline"
          >
            Join the Gardens WhatsApp group
          </a>
        )}

        <Link href="/settings" className="flex h-12 items-center justify-center rounded-full border-[1.5px] border-leaf font-semibold text-leaf no-underline">
          Settings
        </Link>

        <span className="border-t border-line pt-3 text-[12px] text-moss">
          Map data ©{" "}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="text-moss">
            OpenStreetMap
          </a>{" "}
          contributors
        </span>
      </div>
    </>
  );
}
