"use client";

// The books in the reader's language, for every page: titles from useBooks(), texts from the hooks below.
// Nothing is fetched before the reader's language is known, so only one language is ever loaded at the start.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { libraryFor, ownLibrary, type Library } from "./data";
import { useBeforePaint, useI18n } from "./i18n";

type Books = Library & { ready: boolean };
const BooksContext = createContext<Books | null>(null);

export function BooksProvider({ children }: { children: React.ReactNode }) {
  const { lang, detected } = useI18n();
  const [library, setLibrary] = useState<Library>(ownLibrary); // as the server rendered it
  const ready = detected && library.lang === lang;

  useBeforePaint(() => {
    if (!detected) return;
    let current = true; // a second change of language overtakes the first
    const found = libraryFor(lang);
    if (found instanceof Promise) void found.then((l) => current && setLibrary(l));
    else setLibrary(found);
    return () => {
      current = false;
    };
  }, [lang, detected]);

  // Screen texts and book titles are both right now: show the page (langScript hid it).
  useBeforePaint(() => {
    if (ready) document.documentElement.classList.remove("lang-wait");
  }, [ready]);

  const value = useMemo(() => ({ ...library, ready }), [library, ready]);
  return <BooksContext.Provider value={value}>{children}</BooksContext.Provider>;
}

export function useBooks(): Books {
  const ctx = useContext(BooksContext);
  if (!ctx) throw new Error("useBooks outside BooksProvider");
  return ctx;
}

type Loaded<T> = { data: T | null; failed: boolean };

/** Runs load (null: not yet) and again when it changes; an answer to an older question is dropped. */
function useLoaded<T>(load: (() => Promise<T>) | null): Loaded<T> {
  const [got, setGot] = useState<Loaded<T> & { by: unknown }>({ by: null, data: null, failed: false });
  useEffect(() => {
    if (!load) return;
    let current = true;
    load().then(
      (data) => current && setGot({ by: load, data, failed: false }),
      () => current && setGot({ by: load, data: null, failed: true }),
    );
    return () => {
      current = false;
    };
  }, [load]);
  return got.by === load ? got : { data: null, failed: false };
}

/** A whole book, by its id. */
export function useBook(id: string | null | undefined) {
  const { ready, book, loadBook } = useBooks();
  const known = book(id)?.id;
  const load = useCallback(() => loadBook(known!), [loadBook, known]);
  return useLoaded(ready && known ? load : null);
}

export function useDaily() {
  const { ready, loadDaily } = useBooks();
  return useLoaded(ready ? loadDaily : null);
}

export function useSearchIndex() {
  const { ready, loadSearch } = useBooks();
  return useLoaded(ready ? loadSearch : null);
}
