"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  CatPicker,
  Chips,
  ErrorNote,
  Field,
  FormShell,
  PhotoPicker,
  SubmitButton,
  TextArea,
} from "@/components/forms/form-parts";
import { LiveLocation, useLiveSpot } from "@/components/forms/live-location";
import { Saved } from "@/components/forms/saved";
import { useLivingCats } from "@/components/forms/use-form-cats";
import { LoadError } from "@/components/load-state";
import { displayName } from "@/lib/cats";
import { uploadPhoto } from "@/lib/photos";
import { describePlace } from "@/lib/places";
import { saveMoment, saveSighting } from "@/lib/posts";

export function MomentForm() {
  const params = useSearchParams();
  const { cats, error: loadError, reload } = useLivingCats();

  const [catIds, setCatIds] = useState<string[]>(params.get("cat") ? [params.get("cat")!] : []);
  const [someoneElse, setSomeoneElse] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);
  const [caption, setCaption] = useState("");
  const [sawThem, setSawThem] = useState<"yes" | "no" | null>(null);
  const [spot, setPos] = useLiveSpot();
  const pos = spot.pos;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const firstName = cats.find((c) => c.id === catIds[0]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (photos.length === 0 && !caption.trim()) {
      setError("Please add a photo or say what happened.");
      return;
    }
    if (catIds.length === 0 && !someoneElse) {
      setError("Please pick who is in it, or choose “A cat I don't know”.");
      return;
    }
    if (catIds.length > 0 && !sawThem) {
      setError("Please tell us if you saw them when you took this.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const photoUrls: string[] = [];
      for (const p of photos) photoUrls.push(await uploadPhoto(p));
      const place = sawThem === "yes" ? describePlace(pos) : null;
      await saveMoment({ catIds, photoUrls, caption, pos: sawThem === "yes" ? pos : null, place });
      // Only a confirmed sighting moves a pin.
      if (sawThem === "yes") {
        for (const id of catIds) {
          await saveSighting({
            catId: id,
            pos,
            place: place!,
            seenAt: new Date(),
            condition: null,
            note: "",
            photoUrl: photoUrls[0] ?? null,
          });
        }
      }
      setSaved(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (saved) {
    return (
      <Saved
        title="Moment shared"
        actions={[
          ...(firstName ? [{ href: `/cats/${firstName.id}`, label: `See ${displayName(firstName)}'s profile`, primary: true }] : []),
          { href: "/", label: "Back to the map", primary: !firstName },
        ]}
      >
        {sawThem === "yes"
          ? "Thank you. We also saved it as a sighting, so the pin moves to where you saw them."
          : "Thank you. It's saved as a story, so the pin stays where it was."}
      </Saved>
    );
  }

  return (
    <FormShell
      title="Share a moment"
      onSubmit={submit}
      submit={
        <SubmitButton busy={busy}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3v12M7 8l5-5 5 5" />
            <path d="M5 14v6h14v-6" />
          </svg>
          Share moment
        </SubmitButton>
      }
    >
      {loadError && <LoadError message={loadError} onRetry={reload} />}

      <PhotoPicker files={photos} onChange={setPhotos} max={4} big label="Add photos" />
      <p className="-mt-3 text-[12px] text-moss">Please don&apos;t photograph people&apos;s faces, car number plates or front doors.</p>

      <Field label="Who is in it?">
        <CatPicker
          cats={cats}
          selected={catIds}
          onToggle={(id) => setCatIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]))}
          noneLabel="A cat I don't know"
          noneSelected={someoneElse}
          onNone={() => setSomeoneElse((v) => !v)}
        />
      </Field>

      <Field label="What happened?">
        <TextArea
          label="Caption"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          maxLength={1000}
          placeholder="Ginger and Shadow sharing the sunny step at 104…"
        />
      </Field>

      {catIds.length > 0 && (
        <Field label="Did you see them when you took this?">
          <Chips
            value={sawThem}
            onChange={setSawThem}
            options={[
              { value: "yes", label: "Yes, just now" },
              { value: "no", label: "No, it's an older photo" },
            ]}
          />
        </Field>
      )}

      {sawThem === "yes" && (
        <Field label="Where were they?">
          <LiveLocation spot={spot} onMove={setPos} />
        </Field>
      )}

      <ErrorNote message={error} />
    </FormShell>
  );
}
