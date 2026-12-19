"use client";

import { useCallback, useEffect, useState } from "react";
import { ASSETS_CACHE, DATA_CACHE, PAGES_CACHE, bookUrls, staticAssetsOf } from "@/lib/offline";
import { fa } from "@/lib/fa";
import { IconCheck } from "@/components/Icons";

type State =
  | { kind: "hidden" }
  | { kind: "idle" }
  | { kind: "saving"; done: number; total: number }
  | { kind: "saved" }
  | { kind: "error" };

/** Shared files every page uses offline: the chapter list for the offline page, and term previews. */
const SHARED_DATA = ["/search-index.json", "/glossary.json"];

/** Runs `fn` over `items`, at most `limit` at a time. */
async function pool<T>(items: T[], limit: number, fn: (item: T) => Promise<void>) {
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) await fn(items[i++]);
  }));
}

async function isSaved(urls: string[]) {
  const cache = await caches.open(PAGES_CACHE);
  for (const u of urls) if (!(await cache.match(u))) return false;
  return true;
}

/**
 * "Save for offline" for one book: caches the book page and every written chapter (HTML and RSC payload),
 * plus the scripts and styles they load, so they open later without a network. Hidden until the service worker
 * is active (never in `next dev`).
 */
export function SaveOffline({ slug, files }: { slug: string; files: string[] }) {
  const [state, setState] = useState<State>({ kind: "hidden" });
  const { pages, payloads } = bookUrls(slug, files);
  const all = [...pages, ...payloads];
  const key = all.join("|");

  useEffect(() => {
    if (!("serviceWorker" in navigator) || !("caches" in window)) return;
    let live = true;
    navigator.serviceWorker.ready
      .then(() => isSaved(key.split("|")))
      .then((saved) => live && setState({ kind: saved ? "saved" : "idle" }))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [key]);

  const save = useCallback(async () => {
    const urls = key.split("|");
    setState({ kind: "saving", done: 0, total: urls.length });
    try {
      const [pagesCache, assets, data] = await Promise.all([caches.open(PAGES_CACHE), caches.open(ASSETS_CACHE), caches.open(DATA_CACHE)]);
      // assets found so far; scripts and stylesheets are read in turn, since they name the chunks and fonts they load later
      const seen = new Set<string>();
      let queue: string[] = [];
      const found = (text: string) => {
        for (const a of staticAssetsOf(text)) {
          if (seen.has(a)) continue;
          seen.add(a);
          queue.push(a);
        }
      };
      let done = 0;
      let failed = false; // requests still in flight after a failure must not overwrite the error state
      const tick = () => !failed && setState({ kind: "saving", done: ++done, total: urls.length + seen.size });

      await pool(urls, 4, async (u) => {
        const res = await fetch(u, { cache: "no-cache" });
        if (!res.ok) {
          failed = true;
          throw new Error(`${u}: ${res.status}`);
        }
        const [text] = await Promise.all([res.clone().text(), pagesCache.put(u, res)]);
        found(text);
        tick();
      });
      while (queue.length) {
        const batch = queue;
        queue = [];
        await pool(batch, 6, async (a) => {
          // best effort: a page still reads offline without one of its chunks, so a failed asset is skipped
          try {
            const readable = /\.(js|css)$/.test(a);
            const cached = await assets.match(a);
            if (cached) {
              if (readable) found(await cached.text());
            } else {
              const r = await fetch(a);
              if (r.ok) {
                // store and read the two copies together: waiting for one before reading the other can stall the stream
                const [, text] = await Promise.all([assets.put(a, r.clone()), readable ? r.text() : null]);
                if (text) found(text);
              }
            }
          } catch {}
          tick();
        });
      }
      await Promise.all(SHARED_DATA.map(async (u) => {
        const r = await fetch(u);
        if (r.ok) await data.put(u, r);
      }));
      setState({ kind: "saved" });
    } catch {
      setState({ kind: "error" });
    }
  }, [key]);

  const remove = useCallback(async () => {
    const cache = await caches.open(PAGES_CACHE);
    await Promise.all(key.split("|").map((u) => cache.delete(u)));
    setState({ kind: "idle" });
  }, [key]);

  const base = "inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-6 py-3.5 font-bold backdrop-blur";

  switch (state.kind) {
    case "hidden":
      return null;
    case "saving":
      return (
        <span className={`${base} text-muted`} role="status">
          در حال ذخیره… {fa(state.done)} از {fa(state.total)}
        </span>
      );
    case "saved":
      return (
        <span className="inline-flex items-center gap-3">
          <span className={`${base} text-accent`}>
            <IconCheck className="h-5 w-5" />
            ذخیره شده برای آفلاین
          </span>
          <button type="button" onClick={remove} className="text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
            حذف
          </button>
        </span>
      );
    default:
      return (
        <button type="button" onClick={save} className={`${base} hover:bg-surface`}>
          {state.kind === "error" ? "ذخیره کامل نشد؛ دوباره امتحان کن" : "ذخیره برای آفلاین"}
        </button>
      );
  }
}
