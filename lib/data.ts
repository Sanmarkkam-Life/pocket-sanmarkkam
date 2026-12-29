import catalogJson from "@/public/data/catalog.json";
import { DEFAULT_LANG } from "./locales";
import { IS_NATIVE } from "./native";
import type { Book, CatalogBook, DailyVerse, SearchRow } from "./types";

// The catalog of our own books is small, so it is bundled into the app. A translation has its own folder,
// public/data/<language>/, with the same files, book ids and passage ids; its catalog is fetched only when a
// reader uses that language. Whole books, the daily-verse pool and the search index are fetched when needed;
// the service worker keeps every fetched file, so a book opened once reads offline.
// Pages do not use this file for texts: they ask lib/books.tsx, which knows the reader's language.
type CatalogFile = { generated: string; books: CatalogBook[] };
const own = catalogJson as CatalogFile;

/** Our own books, for what belongs to them in any language (the recordings on /audio). */
export function ownBook(id: string): CatalogBook | undefined {
  return own.books.find((b) => b.id === id);
}

// Which languages have books: known from the folders when the app is built, so nothing is asked for in vain.
const translations = require.context("../public/data", true, /^\.\/[a-z]{2,3}\/catalog\.json$/, "lazy");
const translated = new Set(translations.keys().map((k) => k.split("/")[1]));

class Missing extends Error {}
const cache = new Map<string, Promise<unknown>>();

function getJson<T>(url: string): Promise<T> {
  if (!cache.has(url)) {
    cache.set(
      url,
      fetch(url).then((r) => {
        if (!r.ok) throw new Missing(`Could not load ${url} (${r.status})`);
        return r.json();
      }).catch((e) => {
        cache.delete(url);
        throw e;
      }),
    );
  }
  return cache.get(url) as Promise<T>;
}

export type Library = {
  /** The app language these books were chosen for. */
  lang: string;
  generated: string;
  catalog: CatalogBook[];
  collections: string[];
  /** True when a book in another language than the app's means: there is no translation of it yet. */
  complete: boolean;
  book: (id: string | null | undefined) => CatalogBook | undefined;
  /** The language a book's text is in, for lang attributes and for the note on an untranslated book. */
  textLang: (id: string) => string;
  loadBook: (id: string) => Promise<Book>;
  loadDaily: () => Promise<DailyVerse[]>;
  loadSearch: () => Promise<SearchRow[]>;
  /** Every file "Save all books" keeps for reading offline. */
  files: string[];
};

function makeLibrary(lang: string, translation: CatalogFile | null, complete: boolean): Library {
  const mine = new Map((translation?.books ?? []).map((b) => [b.id, b]));
  const catalog = own.books.map((b) => mine.get(b.id) ?? b);
  const byId = new Map(catalog.map((b) => [b.id, b]));
  const folder = translation ? `/data/${lang}` : "/data";
  const bookFile = (id: string) => `${mine.has(id) ? folder : "/data"}/books/${id}.json`;
  // A translated file that is missing: show our own. In the browser, "offline" is not "missing"; the phone app
  // holds every file, so there any failure means the file is not there.
  const load = <T,>(file: string, ours: string) =>
    getJson<T>(file).catch((e) => {
      if (file !== ours && (IS_NATIVE || e instanceof Missing)) return getJson<T>(ours);
      throw e;
    });
  return {
    lang,
    generated: translation?.generated ?? own.generated,
    catalog,
    collections: Array.from(new Set(catalog.map((b) => b.collection))),
    complete,
    book: (id) => (id ? byId.get(id) : undefined),
    textLang: (id) => byId.get(id)?.lang ?? DEFAULT_LANG,
    loadBook: (id) => load<Book>(bookFile(id), `/data/books/${id}.json`),
    loadDaily: () => load<DailyVerse[]>(`${folder}/daily.json`, "/data/daily.json"),
    loadSearch: () => load<SearchRow[]>(`${folder}/search.json`, "/data/search.json"),
    files: [...catalog.map((b) => bookFile(b.id)), `${folder}/search.json`, `${folder}/daily.json`],
  };
}

const libraries = new Map<string, Library>([[DEFAULT_LANG, makeLibrary(DEFAULT_LANG, null, true)]]);
export const ownLibrary = libraries.get(DEFAULT_LANG)!;

/** The books for an app language: at once when they are known, else when their catalog has arrived. */
export function libraryFor(lang: string): Library | Promise<Library> {
  const known = libraries.get(lang);
  if (known) return known;
  const keep = (l: Library) => {
    libraries.set(lang, l);
    return l;
  };
  if (!translated.has(lang)) return keep(makeLibrary(lang, null, true));
  return (translations(`./${lang}/catalog.json`) as Promise<CatalogFile & { default?: CatalogFile }>)
    .then((m) => keep(makeLibrary(lang, m.default ?? m, true)))
    .catch(() => makeLibrary(lang, null, false)); // not kept, so the next visit tries again
}

/** The same verse for everyone on the same calendar day. */
export function verseOfTheDay(pool: DailyVerse[], d = new Date()): DailyVerse {
  const start = Date.UTC(2026, 0, 1);
  const day = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - start) / 86400000);
  return pool[((day % pool.length) + pool.length) % pool.length];
}

/** Link to a passage in the reader. */
export function passageHref(bookId: string, passageId: string) {
  const [w, s] = passageId.split(".");
  return `/read?b=${bookId}&w=${w}&s=${s}#p-${passageId}`;
}

export function sectionHref(bookId: string, w: string, s: string) {
  return `/read?b=${bookId}&w=${w}&s=${s}`;
}

/** "12. The title" of a section. */
export const sectionTitle = (s: { number: string; title: string }) => `${s.number ? s.number.replace(/^0+/, "") + ". " : ""}${s.title}`;

/** How a passage is named when it is shared, saved or asked about: "Book IV, The Garland of Love 3". */
export const passageRef = (short: string, work: string | null, section: string, n: string) =>
  `${short}, ${work ? work + " · " : ""}${section}${n ? " " + n : ""}`;

/** A passage's name and plain text, found by its id (the same in every language). */
export function passageText(book: Book, id: string): { ref: string; text: string } | null {
  const [w, s] = id.split(".");
  const work = book.works.find((x) => x.id === w);
  const section = work?.sections.find((x) => x.id === s);
  const p = section?.blocks.find((b) => b.type === "passage" && b.id === id);
  if (!work || !section || p?.type !== "passage") return null;
  return { ref: passageRef(book.short, book.works.length > 1 ? work.title : null, section.title, p.n), text: stripTags((p.translation ?? []).join(" ")) };
}

export const stripTags = (html: string) =>
  html.replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
