import { type RefObject, useCallback, useEffect, useRef, useState } from "react";

export const SPEED_PRESETS = { Slow: 120, Normal: 240, Fast: 400 } as const;
export const MIN_WPM = 60;
export const MAX_WPM = 600;
const STORAGE_KEY = "reading-mode-wpm";
export const SKIP_STEPS = [2, 4, 6, 8, 10] as const; // seconds the back / forward buttons can jump
const SKIP_KEY = "reading-mode-skip";

// A code box or exercise takes a little longer than a word, so the reader can take it in.
const weightOf = (el: HTMLElement) => (el.hasAttribute("data-reveal-block") ? 4 : 1);

function loadSpeed(): number {
  try {
    const saved = Number(localStorage.getItem(STORAGE_KEY));
    if (saved >= MIN_WPM && saved <= MAX_WPM) return saved;
  } catch {
    // storage can be blocked; fall back to the default
  }
  return SPEED_PRESETS.Normal;
}

function loadSkip(): number {
  try {
    const saved = Number(localStorage.getItem(SKIP_KEY));
    if ((SKIP_STEPS as readonly number[]).includes(saved)) return saved;
  } catch {
    // storage can be blocked; fall back to the default
  }
  return SKIP_STEPS[1];
}

export interface ReadingMode {
  active: boolean;
  paused: boolean;
  following: boolean;
  speed: number;
  progress: number; // 0-100
  scope: HTMLElement | null; // the one reading part being read, or null for the whole page
  current: HTMLElement | null; // the word or code box revealed last
  controlsOpen: boolean; // whether the floating controls are showing (the reader can close them)
  setControlsOpen: (open: boolean) => void;
  start: (scope?: HTMLElement | null) => void;
  stop: () => void;
  pause: () => void;
  resume: () => void;
  restart: (part?: HTMLElement | null) => void;
  follow: () => void;
  skipSeconds: number; // how far one press of back / forward jumps
  setSkipSeconds: (seconds: number) => void;
  skip: (seconds: number) => void; // negative goes back
  setSpeed: (wpm: number) => void;
}

// Reveals the reading word by word, at a speed the reader picks. While `active`, the prose components
// wrap each word in <span data-w> and every code box / exercise carries data-reveal-block (see
// prose.tsx). This hook only sets `data-seen` on those elements, one at a time, in page order.
// Nothing React renders is changed, so the page behaves normally once the mode is switched off.
export function useReadingMode(readingRef: RefObject<HTMLElement>, notebookRef?: RefObject<HTMLElement>): ReadingMode {
  const [active, setActive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [following, setFollowing] = useState(false);
  const [speed, setSpeedState] = useState(loadSpeed);
  const [progress, setProgress] = useState(0);
  // Set when a part's own play button started the mode: only that part is revealed, the rest stays visible.
  const [scope, setScope] = useState<HTMLElement | null>(null);
  const scopeRef = useRef<HTMLElement | null>(null);
  const [current, setCurrent] = useState<HTMLElement | null>(null);
  const [controlsOpen, setControlsOpen] = useState(true);
  // Bumped when a paged reading turns a page, so the reveal restarts on the new page.
  const [pageTurn, setPageTurn] = useState(0);

  const [skipSeconds, setSkipState] = useState(loadSkip);

  const speedRef = useRef(speed);
  const pausedRef = useRef(false);
  const followingRef = useRef(false);
  const itemsRef = useRef<HTMLElement[]>([]);
  const indexRef = useRef(0);
  const timerRef = useRef<number | undefined>(undefined);
  const jumpRef = useRef<string | null>(null);

  const setSpeed = useCallback((wpm: number) => {
    const clamped = Math.min(MAX_WPM, Math.max(MIN_WPM, Math.round(wpm)));
    speedRef.current = clamped;
    setSpeedState(clamped);
    try {
      localStorage.setItem(STORAGE_KEY, String(clamped));
    } catch {
      // ignore: the speed just won't be remembered
    }
  }, []);

  const setSkipSeconds = useCallback((seconds: number) => {
    setSkipState(seconds);
    try {
      localStorage.setItem(SKIP_KEY, String(seconds));
    } catch {
      // ignore: the choice just won't be remembered
    }
  }, []);

  const clearTimer = () => {
    window.clearTimeout(timerRef.current);
    timerRef.current = undefined;
  };

  const collect = useCallback(() => {
    // The reading comes first, then the notebook (setup, exercise, solution, project).
    const roots = scopeRef.current
      ? [scopeRef.current]
      : [readingRef.current, notebookRef?.current ?? null].filter((r): r is HTMLElement => !!r);
    // Words inside a code box or exercise are not split, so only the block itself is an item.
    return roots.flatMap((root) =>
      Array.from(root.querySelectorAll<HTMLElement>("[data-w], [data-reveal-block]")).filter(
        (el) =>
          !el.closest('[data-active="false"]') &&
          !el.closest("[data-collapsed]") &&
          (el.hasAttribute("data-reveal-block") || !el.closest("[data-reveal-block]")),
      ),
    );
  }, [readingRef, notebookRef]);

  const tick = useCallback(() => {
    timerRef.current = undefined;
    if (pausedRef.current) return;
    const items = itemsRef.current;
    const el = items[indexRef.current];
    if (!el) {
      setProgress(100);
      return;
    }
    el.setAttribute("data-seen", "");
    setCurrent(el);
    indexRef.current += 1;
    setProgress(Math.round((indexRef.current / items.length) * 100));

    if (followingRef.current) {
      // Keep the word being read at a steady height: each time it drops below the 60% line, the page glides
      // down by that much (about one line) instead of jumping.
      const rect = el.getBoundingClientRect();
      const line = window.innerHeight * 0.6;
      if (rect.bottom > line) window.scrollBy({ top: rect.bottom - line, behavior: "smooth" });
    }
    timerRef.current = window.setTimeout(tick, (60000 / speedRef.current) * weightOf(el));
  }, []);

  // Skip the reveal to the section with this id: everything before it is shown at once, and the reveal
  // carries on from its heading. Returns false if the section is on a page that is not showing yet.
  const applyJump = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target || target.closest('[data-active="false"]')) return false;
    const items = itemsRef.current;
    let at = items.findIndex(
      (item) => item === target || target.contains(item) || !!(target.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING),
    );
    if (at < 0) at = items.length;
    items.forEach((item, i) => (i < at ? item.setAttribute("data-seen", "") : item.removeAttribute("data-seen")));
    indexRef.current = at;
    setCurrent(items[at - 1] ?? null);
    setProgress(items.length ? Math.round((at / items.length) * 100) : 100);
    clearTimer();
    if (!pausedRef.current) timerRef.current = window.setTimeout(tick, 200);
    return true;
  }, [tick]);

  const start = useCallback((part: HTMLElement | null = null) => {
    scopeRef.current = part;
    setScope(part);
    pausedRef.current = false;
    followingRef.current = false;
    setPaused(false);
    setFollowing(false);
    setProgress(0);
    setControlsOpen(true);
    setActive(true);
  }, []);

  // The words are only wrapped after `active` turns on, so collect them once that render is done.
  useEffect(() => {
    const root = readingRef.current;
    if (!active || !root) return;
    const roots = scope ? [scope] : [root, notebookRef?.current ?? null].filter((r): r is HTMLElement => !!r);
    roots.forEach((r) => r.setAttribute("data-reading-mode", ""));
    itemsRef.current = collect();
    indexRef.current = 0;
    setCurrent(null);
    setProgress(0);
    const pending = jumpRef.current;
    jumpRef.current = null;
    // A sidebar click turned the page: carry on from the section that was clicked. Otherwise start at the top.
    if (!(pending && applyJump(pending))) {
      // Start where the reader is: everything above the top of the screen stays visible and the reveal begins at
      // the first word on screen. The page does not jump. (A new page of a paged reading starts from its top.)
      if (!scope && pageTurn === 0) {
        const items = itemsRef.current;
        let from = items.findIndex((item) => item.getBoundingClientRect().bottom > 0);
        if (from < 0) from = items.length;
        items.forEach((item, i) => i < from && item.setAttribute("data-seen", ""));
        indexRef.current = from;
        setProgress(items.length ? Math.round((from / items.length) * 100) : 0);
      }
      timerRef.current = window.setTimeout(tick, 300);
    }

    // Scrolling by hand means "let me look around": stop following the reveal until Follow is pressed.
    const manual = () => {
      followingRef.current = false;
      setFollowing(false);
    };
    window.addEventListener("wheel", manual, { passive: true });
    window.addEventListener("touchmove", manual, { passive: true });

    return () => {
      clearTimer();
      window.removeEventListener("wheel", manual);
      window.removeEventListener("touchmove", manual);
      roots.forEach((r) => {
        r.removeAttribute("data-reading-mode");
        r.querySelectorAll("[data-seen]").forEach((el) => el.removeAttribute("data-seen"));
      });
    };
  }, [active, scope, readingRef, notebookRef, collect, tick, pageTurn, applyJump]);

  // Highlights the word (or code box) being read: only that element carries data-current.
  useEffect(() => {
    if (!active || !following || !current) return;
    current.setAttribute("data-current", "");
    return () => current.removeAttribute("data-current");
  }, [active, following, current]);

  // Clicking a section in the sidebar while reading mode is on skips the reveal to that section.
  useEffect(() => {
    if (!active) return;
    const onJump = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (!applyJump(id)) jumpRef.current = id; // on another page: applied once that page has turned
    };
    window.addEventListener("reading-mode-jump", onJump);
    return () => window.removeEventListener("reading-mode-jump", onJump);
  }, [active, applyJump]);

  useEffect(() => {
    const onTurn = () => {
      // A single part was being read and its page is gone: that reading is over.
      if (scopeRef.current) {
        scopeRef.current = null;
        setScope(null);
        setActive(false);
        return;
      }
      setPageTurn((n) => n + 1);
    };
    window.addEventListener("reading-page-changed", onTurn);
    return () => window.removeEventListener("reading-page-changed", onTurn);
  }, []);

  const stop = useCallback(() => {
    scopeRef.current = null;
    setScope(null);
    setActive(false);
  }, []);

  const pause = useCallback(() => {
    pausedRef.current = true;
    setPaused(true);
    clearTimer();
  }, []);

  const resume = useCallback(() => {
    pausedRef.current = false;
    setPaused(false);
    if (timerRef.current === undefined) timerRef.current = window.setTimeout(tick, 0);
  }, [tick]);

  // Starts the page that is showing again from its first word. Given a part (while the whole page is being
  // read), only that part is read again: it is hidden and the reveal carries on from its first word.
  const restart = useCallback((part?: HTMLElement | null) => {
    const items = itemsRef.current;
    const first = part && !scopeRef.current ? items.findIndex((item) => part.contains(item)) : -1;
    const from = first < 0 ? 0 : first;
    items.forEach((item, i) => (i < from ? item.setAttribute("data-seen", "") : item.removeAttribute("data-seen")));
    indexRef.current = from;
    setCurrent(items[from - 1] ?? null);
    pausedRef.current = false;
    setPaused(false);
    setProgress(items.length ? Math.round((from / items.length) * 100) : 0);
    clearTimer();
    if (followingRef.current) items[from]?.scrollIntoView({ block: "center" });
    timerRef.current = window.setTimeout(tick, 300);
  }, [tick]);

  // Back / forward: moves the reveal by the time it would take to read at the current speed. Playing or
  // paused stays as it was.
  const skip = useCallback((seconds: number) => {
    const items = itemsRef.current;
    if (!items.length) return;
    let words = (Math.abs(seconds) * speedRef.current) / 60;
    let at = indexRef.current;
    if (seconds > 0) while (at < items.length && words > 0) words -= weightOf(items[at++]);
    else while (at > 0 && words > 0) words -= weightOf(items[--at]);
    items.forEach((item, i) => (i < at ? item.setAttribute("data-seen", "") : item.removeAttribute("data-seen")));
    indexRef.current = at;
    setCurrent(items[at - 1] ?? null);
    setProgress(Math.round((at / items.length) * 100));
    clearTimer();
    if (followingRef.current) items[Math.max(0, at - 1)].scrollIntoView({ block: "center" });
    if (!pausedRef.current) timerRef.current = window.setTimeout(tick, 200);
  }, [tick]);

  // The Follow button: turns following on (scroll along and highlight the word being read) or off again.
  const follow = useCallback(() => {
    if (followingRef.current) {
      followingRef.current = false;
      setFollowing(false);
      return;
    }
    followingRef.current = true;
    setFollowing(true);
    const el = itemsRef.current[Math.max(0, indexRef.current - 1)];
    el?.scrollIntoView({ block: "center", behavior: "instant" });
  }, []);

  return { active, paused, following, speed, progress, scope, current, controlsOpen, setControlsOpen, start, stop, pause, resume, restart, follow, skipSeconds, setSkipSeconds, skip, setSpeed };
}
