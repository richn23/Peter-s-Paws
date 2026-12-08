// The phone's location, kept in one place so it can be swapped for the
// native version when the app goes to the app stores.
//
// One shared "watch" follows the person while any screen needs it, so every
// screen sees the same blue dot. The phone asks for permission the first time.

import { useEffect, useSyncExternalStore } from "react";

export type MyLocation = {
  pos: [number, number] | null;
  /** "asking" while waiting for the phone, "live" once we have a position, "off" if refused or unavailable. */
  status: "asking" | "live" | "off";
};

let state: MyLocation = { pos: null, status: "asking" };
let watchId: number | null = null;
let users = 0;
const listeners = new Set<() => void>();

function set(next: MyLocation) {
  state = next;
  listeners.forEach((fn) => fn());
}

function start() {
  if (watchId !== null) return;
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    set({ pos: null, status: "off" });
    return;
  }
  watchId = navigator.geolocation.watchPosition(
    (p) => set({ pos: [p.coords.latitude, p.coords.longitude], status: "live" }),
    (err) => {
      // A timeout while we already have a position isn't a refusal.
      if (err.code === err.PERMISSION_DENIED || state.pos === null) set({ pos: state.pos, status: "off" });
    },
    { enableHighAccuracy: true, maximumAge: 10_000, timeout: 20_000 },
  );
}

function stop() {
  if (watchId !== null && typeof navigator !== "undefined") navigator.geolocation.clearWatch(watchId);
  watchId = null;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Follows the person's location while the screen is open. Pass false to not ask yet. */
export function useMyLocation(enabled = true): MyLocation {
  useEffect(() => {
    if (!enabled) return;
    users++;
    start();
    return () => {
      users--;
      if (users === 0) stop();
    };
  }, [enabled]);
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  );
}

