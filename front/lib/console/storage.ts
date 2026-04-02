import type { ConsoleSession, StatusData } from "@/lib/console/types";

const USER_KEY = "user";
const STATUS_KEY = "status";

function isBrowser() {
  return typeof window !== "undefined";
}

export function readStoredSession(): ConsoleSession | null {
  if (!isBrowser()) {
    return null;
  }

  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as ConsoleSession;
  } catch {
    return null;
  }
}

export function writeStoredSession(session: ConsoleSession | null) {
  if (!isBrowser()) {
    return;
  }

  if (!session) {
    window.localStorage.removeItem(USER_KEY);
    return;
  }

  window.localStorage.setItem(USER_KEY, JSON.stringify(session));
}

export function readStoredStatus(): StatusData | null {
  if (!isBrowser()) {
    return null;
  }

  const raw = window.localStorage.getItem(STATUS_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as StatusData;
  } catch {
    return null;
  }
}

export function writeStoredStatus(status: StatusData | null) {
  if (!isBrowser()) {
    return;
  }

  if (!status) {
    window.localStorage.removeItem(STATUS_KEY);
    return;
  }

  window.localStorage.setItem(STATUS_KEY, JSON.stringify(status));
}
