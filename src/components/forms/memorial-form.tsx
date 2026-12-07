"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { CatPicker, ErrorNote, Field, FormShell, PhotoPicker, SubmitButton, TextArea } from "@/components/forms/form-parts";
import { Saved } from "@/components/forms/saved";
import { useLivingCats } from "@/components/forms/use-form-cats";
import { LoadError } from "@/components/load-state";
import { COATS, coatSwatch, displayName } from "@/lib/cats";
import { addMemorial } from "@/lib/memories";
import { uploadPhoto } from "@/lib/photos";
import { BUILDINGS } from "@/lib/places";

const chip = (on: boolean) =>
  `flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-semibold ${
    on ? "bg-leaf text-jasmine" : "border border-[#D5DECB] bg-white text-ink"
  }`;

const input =
  "h-12 rounded-[14px] border border-[#D5DECB] bg-white px-4 text-[15px] outline-none focus:ring-2 focus:ring-leaf/40";

export function MemorialForm() {
  const params = useSearchParams();
  const { cats, error: loadError, reload } = useLivingCats();

  // A cat already in the app, or a new one
  const [catId, setCatId] = useState<string | null>(params.get("cat"));
  const [isNew, setIsNew] = useState(false);
  const [name, setName] = useState("");
  const [coats, setCoats] = useState<string[]>([]);
  const [building, setBuilding] = useState<string | null>(null);
  const [photos, setPhotos] = useState<File[]>([]);
  const [diedOn, setDiedOn] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [savedId, setSavedId] = useState<string | null>(null);

  const cat = cats.find((c) => c.id === catId) ?? null;
  const shownName = cat ? displayName(cat) : name.trim();
  const today = new Date().toISOString().slice(0, 10);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!catId && !isNew) {
      setError("Please choose the cat, or “Not in the app”.");
      return;
    }
    if (isNew && !name.trim()) {
      setError("Please give the cat's name.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const photoUrl = photos[0] ? await uploadPhoto(photos[0]) : null;
      const id = await addMemorial({
        catId: isNew ? null : catId,
        name,
        coat: coats.join(","),
        homeBuilding: building,
        photoUrl,
        diedOn: diedOn || null,
        note,
      });
      setSavedId(id);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (savedId) {
    return (
      <Saved
        title="Memorial added"
        actions={[
          { href: `/cats/${savedId}`, label: `Open ${shownName || "their"} memorial`, primary: true },
          { href: "/memory", label: "Back to Memory" },
        ]}
      >
        Thank you. Neighbours can now light a candle and share their memories of {shownName || "them"}.
      </Saved>
    );
  }

  return (
    <FormShell
      title="Add a memorial"
      closeHref="/memory"
      onSubmit={submit}
      submit={<SubmitButton busy={busy}>Add memorial</SubmitButton>}
    >
      {loadError && <LoadError message={loadError} onRetry={reload} />}

      <p className="text-[15px] leading-relaxed">
        For a cat from The Gardens who has died. Their memorial appears on the Memory page, where neighbours can light a candle and
        share memories.
      </p>

      <Field label="Which cat?" hint="If they're already in the app, their pin leaves the map.">
        <CatPicker
          cats={cats}
          selected={catId && !isNew ? [catId] : []}
          onToggle={(id) => {
            setCatId(id);
            setIsNew(false);
          }}
          noneLabel="Not in the app"
          noneSelected={isNew}
          onNone={() => {
            setIsNew(true);
            setCatId(null);
          }}
        />
      </Field>

      {isNew && (
        <>
          <Field label="Their name">
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Pepper" className={`${input} font-script text-[24px] text-forest`} />
          </Field>

          <Field label="Colour (optional)">
            <div className="flex flex-wrap gap-2">
              {COATS.map((c) => {
                const on = coats.includes(c.value);
                return (
                  <button
                    key={c.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setCoats((list) => (on ? list.filter((x) => x !== c.value) : [...list, c.value]))}
                    className={chip(on)}
                  >
                    <span className="size-5 rounded-full border border-black/20" style={{ background: coatSwatch(c.value) }} />
                    {c.label}
                  </button>
                );
              })}
            </div>
          </Field>

          <Field label="Where did they live? (optional)">
            <div className="flex flex-wrap gap-2">
              {BUILDINGS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={building === b.id}
                  onClick={() => setBuilding(building === b.id ? null : b.id)}
                  className={chip(building === b.id)}
                >
                  {b.id}
                </button>
              ))}
            </div>
          </Field>
        </>
      )}

      {(isNew || (cat && !cat.photo_url)) && (
        <Field label="A photo (optional)">
          <PhotoPicker files={photos} onChange={setPhotos} />
        </Field>
      )}

      <Field label="When did they die? (optional)">
        <input type="date" value={diedOn} max={today} onChange={(e) => setDiedOn(e.target.value)} className={input} />
      </Field>

      <Field label="A few words about them (optional)">
        <TextArea
          label="About them"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={2000}
          placeholder="Who they were, and what they meant to The Gardens…"
        />
      </Field>

      <ErrorNote message={error} />
    </FormShell>
  );
}
