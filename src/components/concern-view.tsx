"use client";

import Link from "next/link";
import { use, useCallback, useState } from "react";
import { AppHeader } from "@/components/app-header";
import { CatFace } from "@/components/cat-face";
import { PlaceLink } from "@/components/place-link";
import { TappablePhoto } from "@/components/photo-viewer";
import { LoadError, Loading } from "@/components/load-state";
import { displayName, fetchCat, timeAgo, type Cat } from "@/lib/cats";
import { fetchConcern, shareToWhatsApp, updateConcern, type Concern, type ConcernStatus, type ConcernUpdate } from "@/lib/posts";
import { useLoad } from "@/lib/use-cats";

const KIND_TITLE = { hurt: "Hurt or unwell", missing: "Have you seen...?", help: "Need help" } as const;

const STATUS_LABEL: Record<ConcernStatus, string> = {
  open: "Open",
  checking: "Someone is checking",
  resolved: "Resolved",
  found: "Found",
};

export function ConcernView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const load = useCallback(async () => {
    const res = await fetchConcern(id);
    if (!res) return null;
    const cat = res.concern.cat_id ? await fetchCat(res.concern.cat_id) : null;
    return { ...res, cat };
  }, [id]);
  const { data, error, loading, reload } = useLoad(load);

  if (loading) return <Loading />;
  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!data) return <LoadError message="We couldn't find this concern." />;

  return <View concern={data.concern} updates={data.updates} cat={data.cat} onChange={reload} />;
}

function View({
  concern,
  updates,
  cat,
  onChange,
}: {
  concern: Concern;
  updates: ConcernUpdate[];
  cat: Cat | null;
  onChange: () => void;
}) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const isOpen = concern.status === "open" || concern.status === "checking";
  const name = cat ? displayName(cat) : "An unknown cat";
  const doneStatus: ConcernStatus = concern.kind === "missing" ? "found" : "resolved";

  async function change(status: ConcernStatus) {
    setBusy(true);
    setError("");
    try {
      await updateConcern(concern.id, status, note);
      setNote("");
      onChange();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const colour = concern.kind === "hurt" ? "#B3261E" : concern.kind === "missing" ? "#8A5A00" : "#2F6B3F";
  const headline =
    concern.kind === "missing"
      ? `Have you seen ${cat ? displayName(cat) : "this cat"}?`
      : concern.kind === "hurt"
        ? `${name}${concern.what ? `, ${concern.what.toLowerCase()}` : " needs help"}`
        : `${concern.what ?? "Help"}${cat ? ` for ${displayName(cat)}` : ""}`;

  const shareText = `Peter's Paws: ${headline}${concern.place ? ` (${concern.place})` : ""}. ${concern.details ?? ""} ${
    typeof window !== "undefined" ? window.location.href : ""
  }`.trim();

  return (
    <>
      <AppHeader title={KIND_TITLE[concern.kind]} subtitle={STATUS_LABEL[concern.status]} />

      <div className="flex flex-col gap-4 px-4 pb-8 pt-4">
        <section className="flex flex-col gap-3 rounded-[18px] bg-white p-4 shadow-[0_2px_8px_rgba(31,77,51,.08)]" style={{ border: `2px solid ${colour}` }}>
          <div className="flex items-center gap-3">
            {cat ? (
              <Link href={`/cats/${cat.id}`} aria-label={`${displayName(cat)}'s profile`}>
                <CatFace cat={cat} size={56} />
              </Link>
            ) : null}
            <div className="flex flex-col">
              <h2 className="font-script text-[26px] font-bold leading-tight" style={{ color: colour }}>
                {headline}
              </h2>
              <span className="text-[13px] text-moss">
                {concern.created_by ? `${concern.created_by} · ` : ""}
                {timeAgo(concern.created_at)}
                {concern.place ? (
                  <>
                    {" · "}
                    <PlaceLink place={concern.place} lat={concern.lat} lng={concern.lng} />
                  </>
                ) : (
                  ""
                )}
              </span>
            </div>
          </div>
          {concern.details && <p className="text-[15px] leading-relaxed">{concern.details}</p>}
          {concern.photo_url && (
            <TappablePhoto urls={[concern.photo_url]} className="max-h-72 w-full rounded-2xl object-cover" />
          )}
          {concern.link && (
            <a
              href={concern.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center justify-center rounded-full border-[1.5px] border-leaf font-semibold text-leaf no-underline"
            >
              Open the fundraiser or adoption page
            </a>
          )}
          {cat && (
            <Link href={`/cats/${cat.id}`} className="text-[14px] font-semibold text-leaf">
              See {displayName(cat)}&apos;s profile
            </Link>
          )}
        </section>

        {/* Anyone can update or close it */}
        <section className="flex flex-col gap-2.5 rounded-[18px] border border-line bg-white p-4">
          <h2 className="font-script text-2xl font-bold text-forest">{isOpen ? "Can you help?" : "This is closed"}</h2>
          <label className="flex flex-col gap-1 text-[13px] text-moss">
            Add a note (optional)
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={500}
              placeholder={isOpen ? "On my way down now" : "Why reopen it?"}
              className="h-11 rounded-[14px] border border-[#D5DECB] bg-white px-3 text-[15px] text-ink outline-none focus:ring-2 focus:ring-leaf/40"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            {concern.status === "open" && (
              <button type="button" disabled={busy} onClick={() => change("checking")} className="h-11 rounded-full border-[1.5px] border-leaf px-4 font-semibold text-leaf disabled:opacity-50">
                I&apos;m checking this
              </button>
            )}
            {isOpen && (
              <button type="button" disabled={busy} onClick={() => change(doneStatus)} className="h-11 rounded-full bg-leaf px-4 font-semibold text-jasmine disabled:opacity-50">
                {concern.kind === "missing" ? "Found" : "Resolved"}
              </button>
            )}
            {!isOpen && (
              <button type="button" disabled={busy} onClick={() => change("open")} className="h-11 rounded-full border-[1.5px] border-leaf px-4 font-semibold text-leaf disabled:opacity-50">
                Reopen
              </button>
            )}
          </div>
          {error && (
            <p role="alert" className="text-[13px] text-alert">
              {error}
            </p>
          )}
        </section>

        {isOpen && (
          <section className="flex flex-col gap-2 rounded-[18px] bg-sage p-4 text-[14px] leading-relaxed text-forest">
            <p>The app can&apos;t promise that someone will respond. If it&apos;s urgent, post it in the WhatsApp group too.</p>
            <button
              type="button"
              onClick={() => shareToWhatsApp(shareText)}
              className="h-11 rounded-full bg-[#1F7A4D] px-4 font-semibold text-white"
            >
              Post in WhatsApp
            </button>
          </section>
        )}

        {/* Who did what, and when */}
        <section className="flex flex-col gap-2">
          <h2 className="text-[13px] font-semibold text-moss">Updates</h2>
          <ol className="flex flex-col gap-2">
            <li className="text-[14px]">
              <b>Reported</b> by {concern.created_by || "a neighbour"} · {timeAgo(concern.created_at)}
            </li>
            {updates.map((u) => (
              <li key={u.id} className="text-[14px]">
                <b>{STATUS_LABEL[u.status]}</b> · {u.created_by || "a neighbour"} · {timeAgo(u.created_at)}
                {u.note && <span className="block text-moss">&ldquo;{u.note}&rdquo;</span>}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
