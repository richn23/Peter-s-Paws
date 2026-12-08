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
  WhenPicker,
  whenToDate,
  type When,
} from "@/components/forms/form-parts";
import { LiveLocation, spotFromParam, useLiveSpot } from "@/components/forms/live-location";
import { Saved } from "@/components/forms/saved";
import { useLivingCats } from "@/components/forms/use-form-cats";
import { LoadError } from "@/components/load-state";
import { COATS, coatSwatch, displayName } from "@/lib/cats";
import { uploadPhoto } from "@/lib/photos";
import { describePlace, nearestBuilding, placeInSentence } from "@/lib/places";
import { registerCat, saveConcern, saveSighting, type Condition } from "@/lib/posts";

const HURT_WHAT = ["Limping", "Wound", "Not eating", "Trapped", "Other"] as const;
const COAT_CHOICES = COATS.filter((c) => c.value !== "unknown");

/** "I've seen a cat": any cat, known or new. "A cat is hurt" opens this with Hurt already chosen. */
export function SightingForm() {
  const params = useSearchParams();
  const hurtFirst = params.get("hurt") === "1";
  const { cats, error: loadError, reload } = useLivingCats();

  const [catId, setCatId] = useState<string | null>(params.get("cat"));
  const [unknown, setUnknown] = useState(false);
  const [coats, setCoats] = useState<string[]>([]);
  // A long press on the home map opens this with that spot already chosen.
  const [spot, setPos] = useLiveSpot(spotFromParam(params.get("at")));
  const pos = spot.pos;
  const [when, setWhen] = useState<When>("now");
  const [custom, setCustom] = useState("");
  const [condition, setCondition] = useState<Condition>(hurtFirst ? "hurt" : "fine");
  const [alert, setAlert] = useState(true);
  const [what, setWhat] = useState<string | null>(null);
  const [photos, setPhotos] = useState<File[]>([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<{ catId: string | null; concernId: string | null } | null>(null);

  const cat = cats.find((c) => c.id === catId) ?? null;
  const hurt = condition === "hurt";
  const alerting = hurt && alert;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!catId && !unknown) {
      setError("Please pick the cat, or choose “A cat I don't know”.");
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
      const place = describePlace(pos);
      const seenAt = whenToDate(when, custom);
      let id = unknown ? null : catId;

      if (unknown) {
        // A new cat: make a profile anyone can name later, with this sighting.
        id = await registerCat({
          name: "",
          aka: [],
          coat: coats.length ? coats.join(",") : "unknown",
          homeBuilding: nearestBuilding(pos),
          personality: null,
          earTipped: false,
          marks: "",
          photoUrl,
          pos,
          place,
          seenAt,
          condition,
          note,
        });
      } else {
        await saveSighting({ catId: id, pos, place, seenAt, condition, note, photoUrl });
      }

      // Hurt and "Alert neighbours" on: the red pin and banner.
      const concernId = alerting
        ? await saveConcern({ kind: "hurt", catId: id, what, details: note, pos, place, link: "", photoUrl })
        : null;
      setSaved({ catId: id, concernId });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (saved) {
    const name = cat ? displayName(cat) : "the cat";
    const place = placeInSentence(describePlace(pos));
    return (
      <Saved
        title={saved.concernId ? "Neighbours alerted" : "Thank you"}
        actions={[
          ...(saved.concernId ? [{ href: `/concerns/${saved.concernId}`, label: "See the alert, and any updates", primary: true }] : []),
          ...(saved.catId
            ? [{ href: `/cats/${saved.catId}`, label: unknown ? "See their new profile" : `Back to ${name}`, primary: !saved.concernId }]
            : []),
          { href: "/", label: "See it on the map" },
        ]}
      >
        {saved.concernId && "Neighbours will see a red pin and banner on the map. If it's urgent, please post in the WhatsApp group too. "}
        {unknown
          ? `This cat now has a profile ${place}. Anyone can give them a name.`
          : `If this is ${name}'s most recent sighting, their pin has moved ${place}.`}
      </Saved>
    );
  }

  return (
    <FormShell
      title={hurtFirst ? "A cat is hurt" : "I've seen a cat"}
      onSubmit={submit}
      submit={
        <SubmitButton busy={busy} tone={alerting ? "red" : "green"}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12l5 5 9-10" />
          </svg>
          {alerting ? "Save and alert neighbours" : "Save"}
        </SubmitButton>
      }
    >
      {loadError && <LoadError message={loadError} onRetry={reload} />}

      <Field label="Which cat?">
        <CatPicker
          cats={cats}
          selected={catId && !unknown ? [catId] : []}
          ringColour={hurt ? "#B3261E" : undefined}
          onToggle={(id) => {
            setCatId(id);
            setUnknown(false);
          }}
          noneLabel="A cat I don't know"
          noneSelected={unknown}
          onNone={() => {
            setUnknown(true);
            setCatId(null);
          }}
        />
      </Field>

      {unknown && (
        <div className="-mt-1 flex flex-col gap-4 rounded-2xl bg-sage/60 p-3.5">
          <p className="text-[14px] leading-snug text-forest">
            We&apos;ll make a profile for this cat, so neighbours can recognise them. A photo and colours help a lot.
          </p>
          <Field label="A photo of the cat (optional)">
            <PhotoPicker files={photos} onChange={setPhotos} big label="Add a photo" />
          </Field>
          <Field label="Colours (pick all you can see)">
            <div className="flex flex-wrap gap-2">
              {COAT_CHOICES.map((c) => {
                const on = coats.includes(c.value);
                return (
                  <button
                    key={c.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setCoats(on ? coats.filter((x) => x !== c.value) : [...coats, c.value])}
                    className={`flex h-9 items-center gap-1.5 rounded-full px-3 text-[14px] font-medium ${
                      on ? "bg-leaf text-jasmine" : "border border-[#D5DECB] bg-white text-ink"
                    }`}
                  >
                    <span className="size-[18px] rounded-full border border-black/20" style={{ background: coatSwatch(c.value) }} />
                    {c.label}
                  </button>
                );
              })}
            </div>
          </Field>
        </div>
      )}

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
          tone={hurt ? "red" : "green"}
          options={[
            { value: "fine", label: "Fine" },
            { value: "hungry", label: "Hungry" },
            { value: "hurt", label: <><span className={`size-2 rounded-full ${hurt ? "bg-white" : "bg-alert"}`} />Hurt</> },
            { value: "not sure", label: "Not sure" },
          ]}
        />
      </Field>

      {hurt && (
        <div className="-mt-1 flex flex-col gap-3 rounded-2xl border border-[#F0B8B0] bg-[#FCEBE8] p-3.5">
          <label className="flex items-center gap-3">
            <span className="flex flex-1 flex-col">
              <span className="text-[15px] font-bold text-alert">Alert neighbours?</span>
              <span className="text-[13px] text-ink">Puts a red pin and banner on the map, so someone can help.</span>
            </span>
            <input type="checkbox" checked={alert} onChange={(e) => setAlert(e.target.checked)} className="peer sr-only" />
            <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${alert ? "bg-alert" : "bg-[#C9CFC4]"}`} aria-hidden="true">
              <span className={`absolute top-[3px] size-[22px] rounded-full bg-white shadow transition-all ${alert ? "left-[23px]" : "left-[3px]"}`} />
            </span>
          </label>
          {alert && (
            <Field label="What is wrong?">
              <Chips tone="red" value={what} onChange={setWhat} options={HURT_WHAT.map((w) => ({ value: w, label: w }))} />
            </Field>
          )}
        </div>
      )}

      <div className="flex gap-2.5">
        {!unknown && <PhotoPicker files={photos} onChange={setPhotos} />}
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={500}
          placeholder={hurt ? "Where exactly, and what you saw (optional)" : "Add a note (optional)"}
          aria-label="Note"
          className="h-14 min-w-0 flex-1 rounded-2xl border border-[#D5DECB] bg-white px-4 text-[15px] outline-none focus:ring-2 focus:ring-leaf/40"
        />
      </div>
      <p className="text-[12px] text-moss">Please don&apos;t photograph people&apos;s faces, car number plates or front doors.</p>

      <ErrorNote message={error} />
    </FormShell>
  );
}
