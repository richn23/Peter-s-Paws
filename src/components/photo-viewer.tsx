"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { savePhoto } from "@/lib/save-photo";

/** A photo you can tap to see full screen. Give it the whole set so people can swipe between them. */
export function TappablePhoto({
  urls,
  index = 0,
  alt = "",
  className,
  style,
  loading,
}: {
  urls: string[];
  index?: number;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  loading?: "lazy";
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <img
        src={urls[index]}
        alt={alt}
        loading={loading}
        className={`cursor-zoom-in ${className ?? ""}`}
        style={style}
        role="button"
        tabIndex={0}
        aria-label="Open photo full screen"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        onKeyDown={(e) => e.key === "Enter" && setOpen(true)}
      />
      {open && <PhotoViewer urls={urls} start={index} onClose={() => setOpen(false)} />}
    </>
  );
}

/** Full-screen photos: swipe between them, pinch (or double-tap) to zoom, and save. */
export function PhotoViewer({ urls, start, onClose }: { urls: string[]; start: number; onClose: () => void }) {
  const strip = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(start);
  const [zoomed, setZoomed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Start on the photo that was tapped, and stop the page behind from scrolling.
  useEffect(() => {
    const el = strip.current;
    if (el) el.scrollLeft = start * el.clientWidth;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = before;
      window.removeEventListener("keydown", onKey);
    };
  }, [start, onClose]);

  async function save() {
    setSaving(true);
    setError("");
    try {
      await savePhoto(urls[current]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[5000] flex flex-col bg-black" role="dialog" aria-modal="true" aria-label="Photo">
      <div className="flex items-center justify-between px-3 pb-2 pt-[calc(10px+env(safe-area-inset-top))] text-white">
        <button type="button" onClick={onClose} aria-label="Close" className="flex size-11 items-center justify-center rounded-full bg-white/15">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        {urls.length > 1 && (
          <span className="text-[14px]">
            {current + 1} of {urls.length}
          </span>
        )}
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="flex h-11 items-center gap-2 rounded-full bg-white/15 px-4 text-[15px] font-semibold disabled:opacity-60"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
          </svg>
          {saving ? "Saving…" : "Save"}
        </button>
      </div>

      <div
        ref={strip}
        onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className={`flex flex-1 snap-x snap-mandatory [scrollbar-width:none] ${zoomed ? "overflow-hidden" : "overflow-x-auto"}`}
      >
        {urls.map((url, i) => (
          // A new key when you swipe to or away from a photo resets its zoom.
          <ZoomableImage key={`${i}-${i === current}`} url={url} onZoom={setZoomed} />
        ))}
      </div>

      {error && <p className="px-4 pb-2 text-center text-[13px] text-[#FFD9D4]">{error}</p>}
      <p className="pb-[calc(10px+env(safe-area-inset-bottom))] text-center text-[12px] text-white/60">
        {urls.length > 1 ? "Swipe for more · pinch to zoom" : "Pinch or double-tap to zoom"}
      </p>
    </div>,
    document.body,
  );
}

type View = { scale: number; x: number; y: number };
const RESET: View = { scale: 1, x: 0, y: 0 };

function ZoomableImage({ url, onZoom }: { url: string; onZoom: (z: boolean) => void }) {
  const [view, setView] = useState<View>(RESET);
  const gesture = useRef<{ dist: number; scale: number; x: number; y: number; px: number; py: number } | null>(null);

  useEffect(() => {
    onZoom(view.scale > 1);
  }, [view.scale, onZoom]);

  function update(next: View) {
    const scale = Math.min(4, Math.max(1, next.scale));
    setView(scale === 1 ? RESET : { ...next, scale });
  }

  function onTouchStart(e: React.TouchEvent) {
    const [a, b] = [e.touches[0], e.touches[1]];
    if (b) {
      gesture.current = { dist: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), scale: view.scale, x: view.x, y: view.y, px: 0, py: 0 };
    } else if (view.scale > 1) {
      gesture.current = { dist: 0, scale: view.scale, x: view.x, y: view.y, px: a.clientX, py: a.clientY };
    }
  }

  function onTouchMove(e: React.TouchEvent) {
    const g = gesture.current;
    if (!g) return;
    const [a, b] = [e.touches[0], e.touches[1]];
    if (b && g.dist) {
      update({ scale: (g.scale * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)) / g.dist, x: g.x, y: g.y });
    } else if (!b && !g.dist) {
      update({ scale: g.scale, x: g.x + (a.clientX - g.px), y: g.y + (a.clientY - g.py) });
    }
  }

  function onTouchEnd(e: React.TouchEvent) {
    if (e.touches.length === 0) gesture.current = null;
    else if (e.touches.length === 1 && view.scale > 1) {
      const t = e.touches[0];
      gesture.current = { dist: 0, scale: view.scale, x: view.x, y: view.y, px: t.clientX, py: t.clientY };
    }
  }

  return (
    <div
      className="flex h-full w-full shrink-0 snap-center items-center justify-center overflow-hidden"
      style={{ touchAction: view.scale > 1 ? "none" : "pan-x" }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onDoubleClick={() => update(view.scale > 1 ? RESET : { scale: 2.5, x: 0, y: 0 })}
    >
      <img
        src={url}
        alt=""
        draggable={false}
        className="max-h-full max-w-full select-none object-contain"
        style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
      />
    </div>
  );
}
