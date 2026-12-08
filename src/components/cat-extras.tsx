"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { LoadError } from "@/components/load-state";
import { PlaceLink } from "@/components/place-link";
import {
  addComment,
  CHOICES,
  deleteComment,
  editCat,
  fetchCatEdits,
  fetchCatSightings,
  fetchComments,
  FIELD_LABELS,
  myCommentHash,
  undoCatEdit,
  type CatEdit,
  type EditableField,
} from "@/lib/cat-details";
import { COATS, sentenceCase, coatInfo, coatList, coatSwatch, formatDateTime as when, timeAgo, type Cat } from "@/lib/cats";
import { BUILDINGS } from "@/lib/places";
import { useLoad } from "@/lib/use-cats";
import { getUserName } from "@/lib/user-name";

const SightingsMap = dynamic(() => import("@/components/sightings-map"), {
  ssr: false,
  loading: () => <div className="h-[220px] rounded-2xl bg-sage" />,
});

const sectionTitle = "font-script text-2xl font-bold text-forest";
const BUILDING_IDS = BUILDINGS.map((b) => b.id).sort((a, b) => Number(a) - Number(b));
const COAT_CHOICES = COATS.filter((c) => c.value !== "unknown");

// ---------- About: every detail has a pencil ----------

const FIELDS: EditableField[] = ["home_building", "coat", "sex", "neutered", "ear_tip", "personality", "marks", "notes"];

/** How a detail reads on the page, or null for "Not sure" / empty. */
function shown(cat: Cat, field: EditableField): string | null {
  const v = (cat[field] as string | null)?.trim() || null;
  if (!v || v === "unknown") return null;
  if (field === "home_building") return `Building ${v}`;
  if (field === "coat") return coatInfo(v).label;
  if (field === "personality") return sentenceCase(v);
  return CHOICES[field]?.find((c) => c.value === v)?.label ?? v;
}

/** "Edited by Sam, 2h ago" text and history for the details. */
export function AboutCat({ cat, name, onChange }: { cat: Cat; name: string; onChange: () => void }) {
  const load = useCallback(() => fetchCatEdits(cat.id), [cat.id]);
  const { data: edits, reload } = useLoad(load);
  const [editing, setEditing] = useState<EditableField | null>(null);
  const [error, setError] = useState("");
  const [showHistory, setShowHistory] = useState(false);

  const refresh = useCallback(() => {
    onChange();
    reload();
  }, [onChange, reload]);

  async function undo(edit: CatEdit) {
    setError("");
    try {
      await undoCatEdit(edit.id, getUserName());
      refresh();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <section id="about" className="flex scroll-mt-4 flex-col gap-1 rounded-2xl border border-line bg-white px-4 py-3">
      <h2 className={sectionTitle}>About {name}</h2>
      <p className="-mt-0.5 mb-1 text-[12px] text-moss">Anyone can fix or add a detail. Tap the pencil.</p>

      {FIELDS.map((field) => {
        const last = edits?.find((e) => e.field === field);
        return (
          <div key={field} className="flex flex-col border-t border-[#EEF1E8] py-2 first-of-type:border-t-0">
            {editing === field ? (
              <FieldEditor
                cat={cat}
                field={field}
                onDone={(saved) => {
                  setEditing(null);
                  if (saved) refresh();
                }}
              />
            ) : (
              <button type="button" onClick={() => setEditing(field)} className="flex min-h-9 items-center gap-3 text-left">
                <span className="w-[92px] shrink-0 text-[13px] text-moss">{FIELD_LABELS[field]}</span>
                <span className={`flex-1 text-[15px] ${shown(cat, field) ? "text-ink" : "font-semibold text-leaf"}`}>
                  {field === "coat" && shown(cat, field) && (
                    <span className="mr-1.5 inline-flex -space-x-1 align-[-3px]">
                      {coatList(cat.coat).map((c) => (
                        <span key={c} className="inline-block size-4 rounded-full border border-black/20" style={{ background: coatSwatch(c) }} />
                      ))}
                    </span>
                  )}
                  {shown(cat, field) ?? "Tap to add"}
                </span>
                <Pencil />
              </button>
            )}
            {last && editing !== field && (
              <span className="pl-[104px] text-[11px] text-moss">
                {last.undone ? "Put back" : "Edited"} by {last.edited_by || "a neighbour"}, {timeAgo(last.created_at)}
                {!last.undone && (
                  <>
                    {" · "}
                    <button type="button" onClick={() => undo(last)} className="font-semibold text-leaf underline">
                      Undo
                    </button>
                  </>
                )}
              </span>
            )}
          </div>
        );
      })}

      {error && (
        <p role="alert" className="text-[13px] text-alert">
          {error}
        </p>
      )}

      {edits && edits.length > 0 && (
        <div className="border-t border-[#EEF1E8] pt-2">
          <button type="button" onClick={() => setShowHistory(!showHistory)} className="py-1 text-[13px] font-semibold text-leaf">
            {showHistory ? "Hide changes" : `See all changes (${edits.length})`}
          </button>
          {showHistory && (
            <ul className="flex flex-col gap-2 pt-1">
              {edits.map((e) => (
                <li key={e.id} className="text-[12px] leading-snug text-moss">
                  <b className="text-ink">{e.edited_by || "A neighbour"}</b> changed {FIELD_LABELS[e.field]?.toLowerCase() ?? e.field} from “
                  {describe(e.field, e.old_value)}” to “{describe(e.field, e.new_value)}”, {timeAgo(e.created_at)}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

function describe(field: EditableField, value: string | null) {
  if (!value || value === "unknown") return "not sure";
  if (field === "home_building") return `Building ${value}`;
  if (field === "coat") return coatInfo(value).label;
  return CHOICES[field]?.find((c) => c.value === value)?.label ?? value;
}

function Pencil() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2F6B3F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="Edit" className="shrink-0">
      <path d="M4 20h4L19 9l-4-4L4 16z" />
      <path d="m13.5 6.5 4 4" />
    </svg>
  );
}

const chip = (on: boolean) =>
  `flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-medium ${on ? "bg-leaf text-jasmine" : "border border-[#D5DECB] bg-white text-ink"}`;

function FieldEditor({ cat, field, onDone }: { cat: Cat; field: EditableField; onDone: (saved: boolean) => void }) {
  const current = (cat[field] as string | null) ?? "";
  const [value, setValue] = useState(current === "unknown" ? "" : current);
  const [coats, setCoats] = useState(coatList(cat.coat).filter((c) => c !== "unknown"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(v: string) {
    setBusy(true);
    setError("");
    try {
      await editCat(cat.id, field, v, getUserName());
      onDone(true);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const choices = CHOICES[field];
  const long = field === "notes" || field === "marks" || field === "personality";

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] font-semibold text-moss">{FIELD_LABELS[field]}</span>

      {choices ? (
        <div className="flex flex-wrap gap-2">
          {choices.map((c) => (
            <button key={c.value} type="button" disabled={busy} onClick={() => save(c.value)} className={chip((current || "unknown") === c.value)}>
              {c.label}
            </button>
          ))}
        </div>
      ) : field === "coat" ? (
        <div className="flex flex-wrap gap-2">
          {COAT_CHOICES.map((c) => {
            const on = coats.includes(c.value);
            return (
              <button
                key={c.value}
                type="button"
                aria-pressed={on}
                onClick={() => setCoats(on ? coats.filter((x) => x !== c.value) : [...coats, c.value])}
                className={chip(on)}
              >
                <span className="size-5 rounded-full border border-black/20" style={{ background: coatSwatch(c.value) }} />
                {c.label}
              </button>
            );
          })}
        </div>
      ) : field === "home_building" ? (
        <select
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="h-11 rounded-[14px] border-[1.5px] border-leaf bg-white px-3 text-[15px]"
          aria-label="Home building"
        >
          <option value="">Not sure</option>
          {BUILDING_IDS.map((id) => (
            <option key={id} value={id}>
              Building {id}
            </option>
          ))}
        </select>
      ) : (
        <textarea
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          rows={long ? 3 : 1}
          maxLength={1000}
          className="rounded-[14px] border-[1.5px] border-leaf bg-white px-3.5 py-2.5 text-[15px] outline-none focus:ring-2 focus:ring-leaf/40"
        />
      )}

      <div className="flex gap-2">
        {!choices && (
          <button
            type="button"
            disabled={busy}
            onClick={() => save(field === "coat" ? coats.join(",") : value)}
            className="h-10 rounded-full bg-leaf px-5 text-[14px] font-semibold text-jasmine disabled:opacity-50"
          >
            {busy ? "Saving…" : "Save"}
          </button>
        )}
        <button type="button" onClick={() => onDone(false)} className="h-10 px-3 text-[14px] text-moss">
          Cancel
        </button>
      </div>
      {error && (
        <p role="alert" className="text-[13px] text-alert">
          {error}
        </p>
      )}
    </div>
  );
}

// ---------- Where the cat has been seen ----------

export function WhereSeen({ catId, name }: { catId: string; name: string }) {
  const load = useCallback(() => fetchCatSightings(catId), [catId]);
  const { data, error, reload } = useLoad(load);
  const [showAll, setShowAll] = useState(false);

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!data) return null;

  const list = showAll ? data : data.slice(0, 5);
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className={sectionTitle}>Where {name} has been seen</h2>
      {data.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line px-4 py-4 text-center text-[14px] text-moss">
          No sightings yet. Seen {name}? Tap &ldquo;I just saw {name}&rdquo; above.
        </p>
      ) : (
        <>
          <SightingsMap sightings={data} />
          <p className="text-[12px] text-moss">The orange pin is the latest. Tap a pin for the date, time and who saw them.</p>
          <ul className="flex flex-col rounded-2xl border border-line bg-white px-4">
            {list.map((s, i) => (
              <li key={s.id} className="flex flex-col border-t border-[#EEF1E8] py-2.5 first:border-t-0">
                <span className="text-[14px] font-semibold">
                  {i === 0 && <span className="mr-1.5 rounded-full bg-[#F7E3D8] px-2 py-0.5 text-[11px] font-bold text-terracotta">Latest</span>}
                  {when(s.seen_at)}
                </span>
                <span className="text-[13px] text-moss">
                  {s.place && (
                    <>
                      <PlaceLink place={s.place} lat={s.lat} lng={s.lng} />
                      {" · "}
                    </>
                  )}
                  seen by {s.created_by || "a neighbour"}
                </span>
              </li>
            ))}
          </ul>
          {data.length > 5 && (
            <button type="button" onClick={() => setShowAll(!showAll)} className="self-start py-1 text-[13px] font-semibold text-leaf">
              {showAll ? "Show fewer" : `Show all ${data.length} sightings`}
            </button>
          )}
        </>
      )}
    </section>
  );
}

// ---------- Comments ----------

export function CatComments({ catId, name }: { catId: string; name: string }) {
  const load = useCallback(() => fetchComments(catId), [catId]);
  const { data, error, reload } = useLoad(load);
  const [mine, setMine] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => {
    myCommentHash().then(setMine);
  }, [data]);

  async function post(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    setProblem("");
    try {
      await addComment(catId, text, getUserName());
      setText("");
      reload();
    } catch (err) {
      setProblem((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    setProblem("");
    try {
      await deleteComment(id);
      setConfirmId(null);
      reload();
    } catch (err) {
      setProblem((err as Error).message);
    }
  }

  return (
    <section className="flex flex-col gap-2.5">
      <h2 className={sectionTitle}>Comments</h2>
      <form onSubmit={post} className="flex flex-col gap-2">
        <label htmlFor="comment" className="sr-only">
          Write a comment about {name}
        </label>
        <textarea
          id="comment"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          maxLength={1000}
          placeholder={`Say something about ${name}…`}
          className="rounded-[14px] border-[1.5px] border-[#D5DECB] bg-white px-3.5 py-2.5 text-[15px] outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/40"
        />
        <button
          type="submit"
          disabled={busy || !text.trim()}
          className="h-11 self-end rounded-full bg-leaf px-5 text-[15px] font-semibold text-jasmine disabled:opacity-50"
        >
          {busy ? "Posting…" : "Post"}
        </button>
      </form>
      {problem && (
        <p role="alert" className="text-[13px] text-alert">
          {problem}
        </p>
      )}
      {error && <LoadError message={error} onRetry={reload} />}
      {data && data.length === 0 && <p className="text-[14px] text-moss">No comments yet. Be the first.</p>}
      {data?.map((c) => (
        <div key={c.id} className="flex flex-col gap-1 rounded-2xl border border-line bg-white px-4 py-3">
          <span className="flex items-center gap-2 text-[12px] text-moss">
            <b className="text-[14px] text-ink">{c.created_by || "A neighbour"}</b>
            {timeAgo(c.created_at)}
            {mine && c.owner_hash === mine && (
              <span className="ml-auto">
                {confirmId === c.id ? (
                  <>
                    <button type="button" onClick={() => remove(c.id)} className="font-semibold text-alert">
                      Delete
                    </button>
                    {" · "}
                    <button type="button" onClick={() => setConfirmId(null)} className="text-moss">
                      Keep
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => setConfirmId(c.id)} className="font-semibold text-moss underline">
                    Delete
                  </button>
                )}
              </span>
            )}
          </span>
          <p className="whitespace-pre-wrap text-[15px] leading-snug">{c.text}</p>
        </div>
      ))}
    </section>
  );
}
