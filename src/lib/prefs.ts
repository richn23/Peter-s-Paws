// Choices kept only on this phone: which notifications to show in the bell,
// how far away hurt-cat alerts reach, and when you last read your notifications.

import { useSyncExternalStore } from "react";

export type NotifyKind = "hurt" | "missing" | "moments" | "memorials";

export type Prefs = {
  notify: Record<NotifyKind, boolean>;
  /** Hurt-cat alerts from near where you are, or from the whole of The Gardens. */
  hurtRange: "near" | "all";
  /** When you last opened the bell or tapped "Mark all read" (ISO time). */
  readAt: string | null;
};

const KEY = "peterpaws.prefs";
const DEFAULTS: Prefs = {
  notify: { hurt: true, missing: true, moments: true, memorials: true },
  hurtRange: "all",
  readAt: null,
};

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cached: Prefs = DEFAULTS;

export function getPrefs(): Prefs {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    // Storage blocked: use the defaults.
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      const saved = raw ? (JSON.parse(raw) as Partial<Prefs>) : {};
      cached = { ...DEFAULTS, ...saved, notify: { ...DEFAULTS.notify, ...saved.notify } };
    } catch {
      cached = DEFAULTS;
    }
  }
  return cached;
}

export function setPrefs(change: Partial<Prefs>) {
  const next = { ...getPrefs(), ...change };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage blocked: the change lasts for this visit only.
    cachedRaw = JSON.stringify(next);
    cached = next;
  }
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function usePrefs(): Prefs {
  return useSyncExternalStore(subscribe, getPrefs, () => DEFAULTS);
}

/** "Clear my name and data from this phone" */
export function clearLocalData() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith("peterpaws."))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    // Nothing to clear.
  }
  // A full reload, so every screen forgets the old name.
  window.location.replace(window.location.origin);
}
