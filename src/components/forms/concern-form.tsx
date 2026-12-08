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
import { saveConcern, type ConcernKind } from "@/lib/posts";

const KINDS: { value: ConcernKind; title: string; text: string; colour: string; bg: string; icon: React.ReactNode }[] = [
  {
    value: "hurt",
    title: "Hurt or unwell",
    text: "Puts a red pin and banner on the map",
    colour: "#B3261E",
    bg: "#FCEBE8",
    icon: (
      <>
        <path d="M12 3 2 20h20z" />
        <path d="M12 10v4M12 17h.01" />
      </>
    ),
  },
  {
    value: "missing",
    title: "Have you seen...?",
    text: "A cat is missing",
    colour: "#8A5A00",
    bg: "#FCEFD0",
    icon: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
  },
  {
    value: "help",
    title: "Need help",
    text: "Food, vet costs, adoption or a fundraiser",
    colour: "#2F6B3F",
    bg: "#E3EDD6",
    icon: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  },
];

const HURT_WHAT = ["Limping", "Wound", "Not eating", "Trapped", "Other"] as const;
const HELP_WHAT = ["Food", "Vet costs", "Adoption", "Fundraiser", "Other"] as const;

export function ConcernForm() {
  const params = useSearchParams();
  const { cats, error: loadError, reload } = useLivingCats();
  const startKind = params.get("kind") as ConcernKind | null;

  const [kind, setKind] = useState<ConcernKind>(startKind && ["hurt", "missing", "help"].includes(startKind) ? startKind : "hurt");
  const [catId, setCatId] = useState<string | null>(params.get("cat"));
  const [unknown, setUnknown] = useState(false);
  const [what, setWhat] = useState<string | null>(null);
  const [details, setDetails] = useState("");
  const [link, setLink] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [spot, setPos] = useLiveSpot();
  const pos = spot.pos;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [savedId, setSavedId] = useState<string | null>(null);

  const cat = cats.find((c) => c.id === catId) ?? null;
  const k = KINDS.find((x) => x.value === kind)!;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (kind === "missing" && !catId) {
      setError("Please pick the cat who is missing. If they aren't in the app yet, register them first.");
      return;
    }
    if (kind === "hurt" && !catId && !unknown) {
      setError("Please pick the cat, or choose “Unknown cat”.");
      return;
    }
    if (kind === "help" && !what) {
      setError("Please choose what kind of help is needed.");
      return;
    }
    const cleanLink = link.trim();
    if (cleanLink && !/^https?:\/\//i.test(cleanLink)) {
      setError("The link should start with https://");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const photoUrl = photos[0] ? await uploadPhoto(photos[0]) : null;
      const id = await saveConcern({
        kind,
        catId: unknown ? null : catId,
        what,
        details,
        pos: kind === "help" ? null : pos,
        place: kind === "help" ? null : describePlace(pos),
        link: kind === "help" ? cleanLink : "",
        photoUrl,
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
        title={kind === "hurt" ? "Alert sent" : kind === "missing" ? "Neighbours asked" : "Request posted"}
        actions={[
          { href: `/concerns/${savedId}`, label: "See it, and any updates", primary: true },
          { href: "/", label: "Back to the map" },
        ]}
      >
        {kind === "hurt" && "Neighbours will see a red pin and banner on the map. "}
        {kind === "missing" && "Neighbours will see an amber pin on the map. "}
        The app can&apos;t promise that someone will respond, so if it&apos;s urgent please post in the WhatsApp group
        too. You&apos;ll find a button for that on the next page.
      </Saved>
    );
  }

  return (
    <FormShell
      title="Report a concern"
      onSubmit={submit}
      submit={
        <SubmitButton busy={busy} tone={kind === "hurt" ? "red" : "green"}>
          {kind === "hurt" ? "Send alert to neighbours" : kind === "missing" ? "Ask neighbours" : "Post request"}
        </SubmitButton>
      }
    >
      {loadError && <LoadError message={loadError} onRetry={reload} />}

      <Field label="What kind of concern?">
        <div className="flex flex-col gap-2">
          {KINDS.map((x) => {
            const on = x.value === kind;
            return (
              <button
                key={x.value}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setKind(x.value);
                  setWhat(null);
                }}
                className="flex items-center gap-3 rounded-[18px] px-3.5 py-3 text-left"
                style={{ background: on ? x.bg : "#FFFFFF", border: on ? `2px solid ${x.colour}` : "1px solid #D5DECB" }}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white" style={{ color: x.colour }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {x.icon}
                  </svg>
                </span>
                <span className="flex flex-1 flex-col">
                  <span className="text-base font-semibold">{x.title}</span>
                  <span className="text-[13px] text-moss">{x.text}</span>
                </span>
                <span
                  className="size-[22px] shrink-0 rounded-full"
                  style={{ border: on ? `7px solid ${x.colour}` : "2px solid #B9C4B0" }}
                />
              </button>
            );
          })}
        </div>
      </Field>

      <Field label={kind === "help" ? "Which cat? (optional)" : "Which cat?"}>
        <CatPicker
          cats={cats}
          selected={catId && !unknown ? [catId] : []}
          ringColour={k.colour}
          onToggle={(id) => {
            setCatId(catId === id && kind === "help" ? null : id);
            setUnknown(false);
          }}
          noneLabel={kind === "hurt" ? "Unknown cat" : undefined}
          noneSelected={unknown}
          onNone={
            kind === "hurt"
              ? () => {
                  setUnknown(true);
                  setCatId(null);
                }
              : undefined
          }
        />
      </Field>

      {kind === "hurt" && (
        <Field label="What is wrong?">
          <Chips tone="red" value={what} onChange={setWhat} options={HURT_WHAT.map((w) => ({ value: w, label: w }))} />
        </Field>
      )}
      {kind === "help" && (
        <Field label="What is needed?">
          <Chips value={what} onChange={setWhat} options={HELP_WHAT.map((w) => ({ value: w, label: w }))} />
        </Field>
      )}

      <Field label={kind === "missing" ? "Anything that would help? (optional)" : "Tell neighbours more (optional)"}>
        <TextArea
          label="Details"
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          maxLength={1000}
          placeholder={
            kind === "missing"
              ? `Missing since Sunday${cat ? `. ${displayName(cat)} usually sleeps…` : "…"}`
              : kind === "hurt"
                ? "Hiding under the car by the bins…"
                : "What's needed and how people can help…"
          }
        />
      </Field>

      {kind === "help" ? (
        <Field label="Link to a fundraiser or adoption page (optional)" hint="Payments never happen in the app. People follow your link instead.">
          <input
            type="url"
            inputMode="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://"
            className="h-12 rounded-[14px] border border-[#D5DECB] bg-white px-4 text-[15px] outline-none focus:ring-2 focus:ring-leaf/40"
          />
        </Field>
      ) : (
        <Field label={kind === "missing" ? "Where were they last seen?" : "Where?"}>
          <LiveLocation spot={spot} onMove={setPos} />
        </Field>
      )}

      <Field label="Photo (optional)">
        <PhotoPicker files={photos} onChange={setPhotos} />
      </Field>

      <ErrorNote message={error} />
    </FormShell>
  );
}
