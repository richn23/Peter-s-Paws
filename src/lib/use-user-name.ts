"use client";

import { useSyncExternalStore } from "react";
import { getUserName, subscribeUserName } from "@/lib/user-name";

/** Returns the saved name, "" if none yet, or null while the page is still loading. */
export function useUserName(): string | null {
  return useSyncExternalStore(subscribeUserName, getUserName, () => null);
}
