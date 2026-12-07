"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { getCurrentPosition } from "@/lib/location";
import { describePlace } from "@/lib/places";

const LocationMap = dynamic(() => import("@/components/forms/location-map"), {
  ssr: false,
  loading: () => <div className="h-[170px] rounded-2xl bg-sage" />,
});

/** "Where?" Drag the map so the pin sits on the spot, or use the phone's location. */
export function LocationPicker({
  pos,
  onChange,
}: {
  pos: [number, number];
  onChange: (p: [number, number]) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function useMine() {
    setBusy(true);
    setError("");
    try {
      onChange(await getCurrentPosition());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <LocationMap pos={pos} onMove={onChange} />
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[14px]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2F6B3F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
            <circle cx="12" cy="9.5" r="2.5" />
          </svg>
          {describePlace(pos)}
        </span>
        <button
          type="button"
          onClick={useMine}
          disabled={busy}
          className="flex items-center gap-1 py-2.5 text-[13px] font-semibold text-leaf"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          </svg>
          {busy ? "Finding you…" : "Use my location"}
        </button>
      </div>
      <p className="text-[12px] text-moss">Move the map so the pin sits where the cat was.</p>
      {error && <p className="text-[13px] text-alert">{error}</p>}
    </div>
  );
}
