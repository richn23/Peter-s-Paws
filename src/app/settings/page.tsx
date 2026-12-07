"use client";

import Link from "next/link";
import { useState } from "react";
import { AppHeader } from "@/components/app-header";
import { setUserName } from "@/lib/user-name";
import { useUserName } from "@/lib/use-user-name";

export default function SettingsPage() {
  const saved = useUserName() ?? "";
  const [draft, setDraft] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const value = draft ?? saved;

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    setUserName(value);
    setDraft(null);
    setDone(true);
  }

  return (
    <>
      <AppHeader title="Settings" subtitle="Your name and notifications" />
      <form
        onSubmit={save}
        className="mx-4 mt-6 flex flex-col gap-3 rounded-[18px] border border-line bg-white p-5 shadow-[0_2px_8px_rgba(31,77,51,.08)]"
      >
        <label htmlFor="name" className="font-script text-2xl font-bold text-forest">
          Your name
        </label>
        <input
          id="name"
          value={value}
          onChange={(e) => {
            setDraft(e.target.value);
            setDone(false);
          }}
          maxLength={40}
          className="h-12 rounded-[14px] border-[1.5px] border-leaf bg-cream px-4 text-base text-ink outline-none focus:ring-2 focus:ring-leaf/40"
        />
        <span className="text-[13px] text-moss">Saved only on this phone.</span>
        <button
          type="submit"
          disabled={!value.trim()}
          className="h-12 rounded-full bg-leaf font-semibold text-jasmine disabled:opacity-50"
        >
          {done ? "Saved" : "Save name"}
        </button>
      </form>
      <p className="mx-4 mt-4 text-[14px] text-moss">Notification choices will come later.</p>
      <p className="mt-6 text-center">
        <Link href="/about" className="font-semibold text-leaf">
          About Peter Paws
        </Link>
      </p>
    </>
  );
}
