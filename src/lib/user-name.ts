// The person's name is kept only on their phone (browser storage).
// No account, no email, no password.

const KEY = "peterpaws.name";
const listeners = new Set<() => void>();

export function getUserName(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function setUserName(name: string) {
  try {
    localStorage.setItem(KEY, name.trim());
  } catch {
    // Storage can be blocked (e.g. private browsing). The app still works for this visit.
  }
  listeners.forEach((fn) => fn());
}

export function subscribeUserName(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
