"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  CatPicker,
  ErrorNote,
  Field,
  FormShell,
  PhotoPicker,
  SubmitButton,
  WhenPicker,
  whenToDate,
  type When,
} from "@/components/forms/form-parts";
import { LiveLocation, useLiveSpot } from "@/components/forms/live-location";
import { Saved } from "@/components/forms/saved";
import { useLivingCats } from "@/components/forms/use-form-cats";
import { Chips } from "@/components/forms/form-parts";
import { LoadError } from "@/components/load-state";
import { displayName } from "@/lib/cats";
import { uploadPhoto } from "@/lib/photos";
import { describePlace, placeInSentence } from "@/lib/places";
import { saveSighting, type Condition } from "@/lib/posts";

export function SightingForm() {
  const params = useSearchParams();
  const { cats, error: loadError, reload } = useLivingCats();

  const [catId, setCatId] = useState<string | null>(params.get("cat"));
  const [unknown, setUnknown] = useState(false);
  const [spot, setPos] = useLiveSpot();
  const pos = spot.pos;
  const [when, setWhen] = useState<When>("now");
  const [custom, setCustom] = useState("");
  const [condition, setCondition] = useState<Condition>("fine");
  const [photos, setPhotos] = useState<File[]>([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const cat = cats.find((c) => c.id === catId) ?? null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!catId && !unknown) {
      setError("Please pick the cat, or choose “I don't know this cat”.");
      return;
    }
    if (when === "custom" && !custom) {
      setError("Please pick the date and time.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const photoUrl = photos[0] ? await uploadPhoto(photos[0]) : null;
      await saveSighting({
        catId: unknown ? null : catId,
        pos,
        place: describePlace(pos),
        seenAt: whenToDate(when, custom),
        condition,
        note,
        photoUrl,
      });
      setSaved(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (saved) {
    const name = cat ? displayName(cat) : "the cat";
    return (
      <Saved
        title="Sighting saved"
        actions={[
          ...(condition === "hurt"
            ? [{ href: `/add/concern?kind=hurt${cat ? `&cat=${cat.id}` : ""}`, label: "Report that they are hurt", primary: true }]
            : []),
          { href: "/", label: "See it on the map", primary: condition !== "hurt" },
          ...(cat ? [{ href: `/cats/${cat.id}`, label: `Back to ${name}` }] : []),
        ]}
      >
        {cat
          ? `Thank you. If this is ${name}'s most recent sighting, their pin has moved to ${placeInSentence(describePlace(pos))}.`
          : "Thank you. Neighbours can see this sighting even though nobody knows the cat yet."}
      </Saved>
    );
  }

  return (
    <FormShell
      title="Register a sighting"
      onSubmit={submit}
      submit={
        <SubmitButton busy={busy}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12l5 5 9-10" />
          </svg>
          Save sighting
        </SubmitButton>
      }
    >
      {loadError && <LoadError message={loadError} onRetry={reload} />}

      <Field label="Which cat?">
        <CatPicker
          cats={cats}
          selected={catId && !unknown ? [catId] : []}
          onToggle={(id) => {
            setCatId(id);
            setUnknown(false);
          }}
          noneLabel="I don't know this cat"
          noneSelected={unknown}
          onNone={() => {
            setUnknown(true);
            setCatId(null);
          }}
        />
      </Field>

      <Field label="Where?">
        <LiveLocation spot={spot} onMove={setPos} />
      </Field>

      <Field label="When?">
        <WhenPicker when={when} custom={custom} onWhen={setWhen} onCustom={setCustom} />
      </Field>

      <Field label="How did they look?">
        <Chips
          value={condition}
          onChange={setCondition}
          options={[
            { value: "fine", label: "Fine" },
            { value: "hungry", label: "Hungry" },
            { value: "hurt", label: <><span className="size-2 rounded-full bg-alert" />Hurt</> },
            { value: "not sure", label: "Not sure" },
          ]}
        />
      </Field>

      <div className="flex gap-2.5">
        <PhotoPicker files={photos} onChange={setPhotos} />
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={500}
          placeholder="Add a note (optional)"
          aria-label="Note"
          className="h-14 min-w-0 flex-1 rounded-2xl border border-[#D5DECB] bg-white px-4 text-[15px] outline-none focus:ring-2 focus:ring-leaf/40"
        />
      </div>
      <p className="text-[12px] text-moss">Please don&apos;t photograph faces, number plates or front doors.</p>

      <ErrorNote message={error} />
    </FormShell>
  );
}
