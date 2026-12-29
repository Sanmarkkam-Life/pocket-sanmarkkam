"use client";

// The app's screen texts, one file per language in /locales (see locales/README.md).
// English is what the server renders and what a missing key falls back to.
import { createContext, Fragment, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import en from "@/locales/en.json";
import { T as KARUNAI_TEXTS } from "@/lib/karunai-shared/i18n";
import { DEFAULT_LANG, KARUNAI_KEY, LANG_KEY, languages, locales, type Texts } from "@/lib/locales";

export type Key = Exclude<keyof typeof en, `_${string}`>;
type PluralKey = Key extends infer K ? (K extends `${infer Base}.other` ? Base : never) : never;
type Vars = Record<string, string | number>;
export { languages };

const known = (code: string | null | undefined): code is string => !!code && Object.prototype.hasOwnProperty.call(locales, code);

/** The saved choice; without one, KarunAI's; without one, the language of the phone. */
export function detectLang(): string {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (known(saved)) return saved;
    const chat = localStorage.getItem(KARUNAI_KEY);
    if (known(chat)) return chat;
  } catch {
    /* storage blocked: use the phone's language */
  }
  const phone = (typeof navigator !== "undefined" ? navigator.language : "").toLowerCase().split("-")[0];
  return known(phone) ? phone : DEFAULT_LANG;
}

function save(lang: string) {
  try {
    localStorage.setItem(LANG_KEY, lang);
    localStorage.setItem(KARUNAI_KEY, lang in KARUNAI_TEXTS ? lang : DEFAULT_LANG);
  } catch {
    /* private mode: the choice lasts until the app is closed */
  }
}

const fill = (text: string, vars?: Vars) => (vars ? text.replace(/\{(\w+)\}/g, (all, name) => (name in vars ? String(vars[name]) : all)) : text);

export type I18n = {
  lang: string;
  /** False only in the very first moment, before the reader's language is known. */
  detected: boolean;
  locale: string;
  setLang: (lang: string) => void;
  t: (key: Key, vars?: Vars) => string;
  /** Singular or plural; {n} is the number, written as the language writes it. */
  tn: (key: PluralKey, n: number) => string;
  /** A text with one link in it: "… <a>the link</a> …". */
  rich: (key: Key, link: (text: string) => React.ReactNode) => React.ReactNode;
  num: (n: number) => string;
  date: (iso: string | Date, options: Intl.DateTimeFormatOptions) => string;
};

function makeI18n(lang: string, detected: boolean, setLang: (lang: string) => void): I18n {
  const texts = locales[lang] ?? {};
  const base = en as Texts;
  const locale = texts._locale ?? base._locale;
  const get = (key: string) => texts[key] ?? base[key];
  const num = (n: number) => n.toLocaleString(locale);
  const rules = new Intl.PluralRules(locale);
  return {
    lang,
    detected,
    locale,
    setLang,
    num,
    t: (key, vars) => fill(get(key) ?? "", vars),
    tn: (key, n) => fill(get(`${key}.${rules.select(n)}`) ?? get(`${key}.other`) ?? "", { n: num(n) }),
    rich: (key, link) =>
      get(key)
        .split(/<a>(.*?)<\/a>/)
        .map((part, i) => <Fragment key={i}>{i % 2 ? link(part) : part}</Fragment>),
    date: (d, options) => new Date(d).toLocaleDateString(locale, options),
  };
}

const I18nContext = createContext<I18n | null>(null);
export const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [chosen, setState] = useState<string | null>(null);
  const lang = chosen ?? DEFAULT_LANG; // as the server rendered it
  const path = usePathname();

  // Before the first paint: switch to the reader's language. lib/books.tsx then shows the page (langScript hid it).
  useBeforePaint(() => {
    setState(detectLang());
  }, []);

  // The KarunAI chat writes its own language on <html>, and has its own switch in its first-use notice.
  // So: keep <html lang> right on every page, and follow that switch.
  useEffect(() => {
    document.documentElement.lang = lang;
    const seen = new MutationObserver(() => {
      let chat: string | null = null;
      try {
        chat = localStorage.getItem(KARUNAI_KEY);
      } catch {}
      if (known(chat) && chat !== lang && lang in KARUNAI_TEXTS) {
        save(chat);
        setState(chat);
      }
    });
    if (path?.startsWith("/karunai")) seen.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return () => seen.disconnect();
  }, [lang, path]);

  const setLang = useCallback((next: string) => {
    if (!known(next)) return;
    save(next);
    setState(next);
  }, []);
  const value = useMemo(() => makeI18n(lang, chosen !== null, setLang), [lang, chosen, setLang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n outside LanguageProvider");
  return ctx;
}

/** Below 1.0 a book is still being reviewed; only translations are shown before that. */
export const isReview = (edition: string) => /^Edition 0\./.test(edition);

/** "Edition 1.1, December 2026" (as the book files say it), in the reader's language. */
export function editionLabel({ t, date }: I18n, edition: string, withDate = true): string {
  const m = edition.match(/^Edition ([\d.]+)(?:, (\w+) (\d{4}))?/);
  if (!m) return edition;
  if (isReview(edition) && !withDate) return t("books.editionReview", { n: m[1] });
  const month = m[2] ? new Date(`${m[2]} 15, ${m[3]} 12:00`) : null;
  if (!withDate || !month || Number.isNaN(month.getTime())) return t("books.edition", { n: m[1] });
  return t("books.editionDate", { n: m[1], date: date(month, { month: "long", year: "numeric" }) });
}
