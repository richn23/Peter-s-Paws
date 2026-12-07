"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CatFace } from "@/components/cat-face";
import { ErrorNote, Field, FormShell, PhotoPicker, SubmitButton } from "@/components/forms/form-parts";
import { LocationPicker } from "@/components/forms/location-picker";
import { Saved } from "@/components/forms/saved";
import { useLivingCats, useStartingSpot } from "@/components/forms/use-form-cats";
import { LoadError } from "@/components/load-state";
import { COATS, MAX_AKA, displayName, type Cat } from "@/lib/cats";
import { uploadPhoto } from "@/lib/photos";
import { BUILDINGS, buildingPosition, describePlace } from "@/lib/places";
import { registerCat } from "@/lib/posts";

const GOOD_TO_KNOW = ["Friendly", "Shy", "Ear-tipped (neutered)", "Needs medicine"] as const;
const ELSEWHERE = "elsewhere";

const chip = (on: boolean) =>
  `flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-semibold ${
    on ? "bg-leaf text-jasmine" : "border border-[#D5DECB] bg-white text-ink"
  }`;

export function RegisterCatForm() {
  const router = useRouter();
  const { cats, error: loadError, reload } = useLivingCats();

  const [photos, setPhotos] = useState<File[]>([]);
  const [name, setName] = useState("");
  const [aka, setAka] = useState<string[]>([]);
  const [akaDraft, setAkaDraft] = useState("");
  const [coat, setCoat] = useState<string | null>(null);
  const [area, setArea] = useState<string | null>(null);
  const [pos, setPos] = useStartingSpot(false);
  const [good, setGood] = useState<string[]>([]);
  const [marks, setMarks] = useState("");
  const [similar, setSimilar] = useState<Cat[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [savedId, setSavedId] = useState<string | null>(null);

  function addAka() {
    const n = akaDraft.trim();
    if (!n) return;
    if (aka.length >= MAX_AKA) {
      setError(`Up to ${MAX_AKA} other names, please.`);
      return;
    }
    if (!aka.some((a) => a.toLowerCase() === n.toLowerCase())) setAka([...aka, n]);
    setAkaDraft("");
  }

  function check(): string {
    if (photos.length === 0) return "Please add a photo of the cat's face.";
    if (!coat) return "Please choose the cat's colour.";
    if (!area) return "Please say where they hang out.";
    return "";
  }

  async function save() {
    setBusy(true);
    setError("");
    try {
      const photoUrl = await uploadPhoto(photos[0]);
      const spot = area === ELSEWHERE ? pos : (buildingPosition(area!) ?? pos);
      const personality = good.filter((g) => !g.startsWith("Ear-tipped")).join(", ");
      const id = await registerCat({
        name,
        aka: akaDraft.trim() && aka.length < MAX_AKA ? [...aka, akaDraft.trim()] : aka,
        coat: coat!,
        homeBuilding: area === ELSEWHERE ? null : area,
        personality: personality || null,
        neutered: good.some((g) => g.startsWith("Ear-tipped")) ? "ear-tipped" : "unknown",
        marks,
        photoUrl,
        pos: spot,
        place: area === ELSEWHERE ? describePlace(pos) : `Near Building ${area}`,
      });
      setSavedId(id);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const problem = check();
    if (problem) {
      setError(problem);
      return;
    }
    // Before saving, check whether this cat might already be in the app.
    if (similar === null) {
      const matches = cats.filter((c) => c.coat === coat && (area === ELSEWHERE || !c.home_building || c.home_building === area));
      if (matches.length > 0) {
        setError("");
        setSimilar(matches.slice(0, 4));
        return;
      }
    }
    save();
  }

  if (savedId) {
    return (
      <Saved
        title="Cat registered"
        actions={[
          { href: `/cats/${savedId}`, label: name.trim() ? `See ${name.trim()}'s profile` : "See their profile", primary: true },
          { href: "/", label: "See them on the map" },
        ]}
      >
        Thank you. Neighbours can now find {name.trim() || "this cat"} on the map and add sightings.
      </Saved>
    );
  }

  if (similar && similar.length > 0) {
    return (
      <FormShell
        title="Is this the same cat?"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        submit={<SubmitButton busy={busy}>Different cat, save it</SubmitButton>}
      >
        <p className="text-[15px] leading-relaxed">
          These cats look a bit like the one you&apos;re adding. If one of them is the same cat, tap it instead of adding a new one.
        </p>
        <ul className="flex flex-col gap-2">
          {similar.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => router.push(`/cats/${c.id}`)}
                className="flex w-full items-center gap-3 rounded-[18px] border border-line bg-white p-3 text-left"
              >
                <CatFace cat={c} size={52} />
                <span className="flex flex-1 flex-col">
                  <span className="font-script text-[22px] font-bold text-forest">{displayName(c)}</span>
                  <span className="text-[13px] text-moss">
                    {c.home_building ? `Building ${c.home_building}` : "The Gardens"}
                    {c.aka.length ? ` · aka ${c.aka.slice(0, 2).join(", ")}` : ""}
                  </span>
                </span>
                <span className="rounded-full bg-sage px-3 py-1.5 text-[13px] font-semibold text-leaf">Same cat</span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setSimilar(null)} className="text-[14px] font-semibold text-leaf underline">
          Not sure, go back and check
        </button>
        <ErrorNote message={error} />
      </FormShell>
    );
  }

  return (
    <FormShell
      title="Register a new cat"
      onSubmit={submit}
      submit={<SubmitButton busy={busy}>Save cat</SubmitButton>}
    >
      {loadError && <LoadError message={loadError} onRetry={reload} />}

      <PhotoPicker files={photos} onChange={setPhotos} big label="Add a photo" />
      <p className="-mt-3 text-[12px] text-moss">Add a clear photo of the face, so neighbours can recognise them.</p>

      <Field label="Known as (optional)" hint="Leave it blank if nobody knows yet.">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          placeholder="Marmalade"
          className="h-12 rounded-[14px] border border-[#D5DECB] bg-white px-4 font-script text-[24px] text-forest outline-none focus:ring-2 focus:ring-leaf/40"
        />
      </Field>

      <Field label="Other names people use (optional)">
        {aka.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {aka.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAka(aka.filter((x) => x !== a))}
                aria-label={`Remove ${a}`}
                className="flex h-9 items-center gap-1.5 rounded-full bg-sage px-3 text-[14px] text-forest"
              >
                {a} <span aria-hidden="true">×</span>
              </button>
            ))}
          </div>
        )}
        {aka.length < MAX_AKA && (
          <div className="flex gap-2">
            <input
              value={akaDraft}
              onChange={(e) => setAkaDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addAka();
                }
              }}
              maxLength={40}
              placeholder="Another name"
              aria-label="Another name"
              className="h-11 min-w-0 flex-1 rounded-[14px] border border-[#D5DECB] bg-white px-3 text-[15px] outline-none focus:ring-2 focus:ring-leaf/40"
            />
            <button type="button" onClick={addAka} className="h-11 rounded-full border-[1.5px] border-leaf px-4 font-semibold text-leaf">
              Add
            </button>
          </div>
        )}
      </Field>

      <Field label="Colour">
        <div className="flex flex-wrap gap-2">
          {COATS.map((c) => (
            <button key={c.value} type="button" aria-pressed={coat === c.value} onClick={() => setCoat(c.value)} className={chip(coat === c.value)}>
              <span className="size-4 rounded-full border border-black/15" style={{ background: c.colour }} />
              {c.label}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Where do they hang out?">
        <div className="flex flex-wrap gap-2">
          {BUILDINGS.map((b) => (
            <button key={b.id} type="button" aria-pressed={area === b.id} onClick={() => setArea(b.id)} className={chip(area === b.id)}>
              {b.id}
            </button>
          ))}
          <button type="button" aria-pressed={area === ELSEWHERE} onClick={() => setArea(ELSEWHERE)} className={chip(area === ELSEWHERE)}>
            Somewhere else
          </button>
        </div>
        {area === ELSEWHERE && <LocationPicker pos={pos} onChange={setPos} />}
      </Field>

      <Field label="Good to know (optional)">
        <div className="flex flex-wrap gap-2">
          {GOOD_TO_KNOW.map((g) => {
            const on = good.includes(g);
            return (
              <button
                key={g}
                type="button"
                aria-pressed={on}
                onClick={() => setGood(on ? good.filter((x) => x !== g) : [...good, g])}
                className={chip(on)}
              >
                {g}
              </button>
            );
          })}
        </div>
      </Field>

      <Field label="Markings (optional)">
        <input
          value={marks}
          onChange={(e) => setMarks(e.target.value)}
          maxLength={200}
          placeholder="White socks, a nick in the left ear…"
          className="h-12 rounded-[14px] border border-[#D5DECB] bg-white px-4 text-[15px] outline-none focus:ring-2 focus:ring-leaf/40"
        />
      </Field>

      <ErrorNote message={error} />
    </FormShell>
  );
}
