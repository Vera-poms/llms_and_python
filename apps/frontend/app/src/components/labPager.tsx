import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { api } from "../api/client";

// One page-by-page flow for a whole lab: the reading's pages first, then the notebook's (exercise, solution,
// project). The provider owns the current page and draws the Previous / Next buttons; the reading and the
// notebook each register their page titles and show only the page that is current.

export const PAGE_EVENT = "reading-page"; // ask the lab to show page `detail` (a lab-wide page number)
export const PAGE_CHANGED_EVENT = "reading-page-changed"; // the lab now shows another page

type Source = "reading" | "notebook";

interface LabPagerValue {
  page: number;
  titles: string[];
  // The furthest page the reader has been on (kept for the segmented progress bar and the chapter ticks).
  reached: number;
  go: (n: number) => void;
  register: (source: Source, titles: string[]) => void;
  offsetOf: (source: Source) => number;
}

const LabPagerContext = createContext<LabPagerValue | null>(null);

// The pager's state for the top bar, the rail and the bottom bar. Null outside a LabPager.
export function usePager(): LabPagerValue | null {
  return useContext(LabPagerContext);
}

function loadPage(storageKey: string | undefined): number {
  if (!storageKey) return 0;
  try {
    const saved = Number(localStorage.getItem(storageKey));
    return Number.isInteger(saved) && saved > 0 ? saved : 0;
  } catch {
    return 0;
  }
}

function savePage(storageKey: string | undefined, page: number): void {
  if (!storageKey) return;
  try {
    localStorage.setItem(storageKey, String(page));
  } catch {
    // ignore
  }
}

// Saves the page to the server, so reading progress follows the user to other browsers and devices.
function savePageToServer(labId: number | undefined, page: number): void {
  if (labId === undefined) return;
  api.put(`/labs/${labId}/reading-progress`, { page }).catch(() => {
    // Not worth bothering the reader; the page is still kept in this browser.
  });
}

// The current page is saved automatically on every page turn, so the reader comes back to where they left
// off even without a bookmark. `storageKey` (one per user and lab) keeps it in this browser for an instant
// restore; `labId` also saves it to the server, whose copy wins when the lab is opened.
export function LabPager({ children, storageKey, labId }: { children: ReactNode; storageKey?: string; labId?: number }) {
  const [titlesBySource, setTitlesBySource] = useState<Record<Source, string[]>>({ reading: [], notebook: [] });
  // The page asked for. The notebook's pages register after it loads, so a saved notebook page can be past
  // the end for a moment; `page` below is what is shown, and `wanted` is kept until the pages arrive.
  const [wanted, setWanted] = useState(() => loadPage(storageKey));
  const scrollOnChange = useRef(false);
  // True once the reader turns a page, so a slow server reply doesn't pull them back.
  const turned = useRef(false);

  const titles = useMemo(() => [...titlesBySource.reading, ...titlesBySource.notebook], [titlesBySource]);
  const last = Math.max(titles.length - 1, 0);
  const page = Math.min(wanted, last);
  const [reached, setReached] = useState(0);
  useEffect(() => setReached((r) => Math.max(r, page)), [page]);

  // Another lab reuses this component without remounting, so reload that lab's saved page: this browser's copy
  // straight away, then the server's. Opening the lab is saved too, so login can return to the last lab read.
  useEffect(() => {
    const local = loadPage(storageKey);
    setWanted(local);
    setReached(0);
    turned.current = false;
    if (labId === undefined) return;
    let cancelled = false;
    api
      .get(`/labs/${labId}/reading-progress`)
      .then((response) => {
        if (cancelled || turned.current) return;
        const saved = Number(response.data.page);
        if (!Number.isInteger(saved) || saved < 0) return;
        setWanted(saved);
        savePage(storageKey, saved);
        savePageToServer(labId, saved);
      })
      .catch(() => {
        // 404: nothing saved on the server yet, so start it from this browser's page.
        if (!cancelled && !turned.current) savePageToServer(labId, local);
      });
    return () => {
      cancelled = true;
    };
  }, [storageKey, labId]);

  const register = useCallback((source: Source, next: string[]) => {
    setTitlesBySource((prev) => (prev[source].join("\n") === next.join("\n") ? prev : { ...prev, [source]: next }));
  }, []);

  const offsetOf = useCallback(
    (source: Source) => (source === "reading" ? 0 : titlesBySource.reading.length),
    [titlesBySource.reading.length],
  );

  const go = useCallback(
    (n: number) => {
      const next = Math.min(Math.max(n, 0), last);
      scrollOnChange.current = true;
      turned.current = true;
      setWanted(next);
      savePage(storageKey, next);
      savePageToServer(labId, next);
    },
    [last, storageKey, labId],
  );

  useEffect(() => {
    const onGo = (e: Event) => go((e as CustomEvent<number>).detail);
    window.addEventListener(PAGE_EVENT, onGo);
    return () => window.removeEventListener(PAGE_EVENT, onGo);
  }, [go]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(PAGE_CHANGED_EVENT, { detail: page }));
    // Scroll only when the user turned the page, not when a saved page is restored on load.
    if (!scrollOnChange.current) return;
    scrollOnChange.current = false;
    window.scrollTo({ top: 0 });
  }, [page]);

  return (
    <LabPagerContext.Provider value={{ page, titles, reached, go, register, offsetOf }}>{children}</LabPagerContext.Provider>
  );
}

// For a part of the lab (the reading or the notebook) that is split into pages. Registers the page titles and
// says where this part's pages start. Without a LabPager around it, `paged` is false and everything shows.
export function useLabPages(source: Source, titles: string[]) {
  const ctx = useContext(LabPagerContext);
  const key = titles.join("\n");
  useLayoutEffect(() => {
    ctx?.register(source, key ? key.split("\n") : []);
    // `register` is stable; only the titles matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx?.register, source, key]);

  if (!ctx) return { paged: false as const, offset: 0, isActive: (_i: number) => true, anyActive: true };
  const offset = ctx.offsetOf(source);
  const anyActive = ctx.page >= offset && ctx.page < offset + titles.length;
  return {
    paged: true as const,
    offset,
    isActive: (i: number) => ctx.page === offset + i,
    anyActive,
  };
}
