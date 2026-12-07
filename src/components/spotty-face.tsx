"use client";

import { CatFace } from "@/components/cat-face";
import { SPOTTY_ID } from "@/lib/memorial-content";
import { useCat } from "@/lib/use-cats";

/** Spotty's photo once someone has added it, otherwise his drawn face. */
export function SpottyFace({ size, className }: { size: number; className?: string }) {
  const { data } = useCat(SPOTTY_ID);
  return (
    <CatFace
      cat={data ?? { coat: "white", pattern: "with brown tabby patches", photo_url: null, status: "ok" }}
      size={size}
      className={className}
    />
  );
}
