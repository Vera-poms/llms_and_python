import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

const DEFAULT_PAGE = "/labs";
const keyFor = (userId: string) => `last-page:${userId}`;

// Only learner pages are worth returning to; login, signup and the owner/admin areas are not.
function isLearnerPage(pathname: string): boolean {
  return /^\/labs(\/|$)/.test(pathname);
}

// Where to send a user after they log in: the learner page they were last on, or the lab list.
export function lastPageFor(userId: string | null): string {
  if (!userId) return DEFAULT_PAGE;
  try {
    const saved = localStorage.getItem(keyFor(userId));
    if (saved && saved.startsWith("/") && isLearnerPage(saved.split(/[?#]/)[0])) return saved;
  } catch {
    // ignore
  }
  return DEFAULT_PAGE;
}

// Like lastPageFor, but first asks the server which lab the user was last reading, so they land back
// there even on another browser or device. Falls back to this browser's copy if the server has nothing.
export async function resolveLastPage(userId: string | null): Promise<string> {
  const local = lastPageFor(userId);
  if (!userId) return local;
  try {
    const response = await api.get<{ lab_id: number }>("/labs/last-read");
    const labPath = `/labs/${response.data.lab_id}`;
    // Same lab as this browser remembers: keep the local path, which may also carry a #section.
    return local.split(/[?#]/)[0] === labPath ? local : labPath;
  } catch {
    return local;
  }
}

// Records the current learner page for the logged-in user. Kept in localStorage per user, so it
// survives closing the tab, an idle timeout and logging out, and users sharing a browser don't mix.
export function useRememberLastPage(): void {
  const { userId } = useAuth();
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    if (!userId || !isLearnerPage(pathname)) return;
    try {
      localStorage.setItem(keyFor(userId), `${pathname}${search}${hash}`);
    } catch {
      // ignore
    }
  }, [userId, pathname, search, hash]);
}
