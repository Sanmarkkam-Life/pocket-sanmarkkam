"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Header from "@/components/Header";
import Icon from "@/components/Icon";
import { useBooks } from "@/lib/books";
import { useI18n } from "@/lib/i18n";
import { DEFAULT_LANG } from "@/lib/locales";
import { passageHref, passageText } from "@/lib/data";
import { type Bookmark, usePrefs } from "@/lib/prefs";

type Shown = { ref: string; text: string; lang: string };
const keyOf = (b: Bookmark) => `${b.book} ${b.id}`;

/** Bookmarks saved in another language, in the language the app has now (the passage id is the same). */
function useTranslated(bookmarks: Bookmark[]): Record<string, Shown> {
  const { ready, lang, book, textLang, loadBook } = useBooks();
  const [shown, setShown] = useState<{ lang: string; texts: Record<string, Shown> }>({ lang: "", texts: {} });
  const others = useMemo(
    () => (ready ? bookmarks.filter((b) => book(b.book) && textLang(b.book) !== (b.lang ?? DEFAULT_LANG)) : []),
    [ready, bookmarks, book, textLang],
  );
  useEffect(() => {
    let current = true;
    for (const id of Array.from(new Set(others.map((b) => b.book)))) {
      loadBook(id).then(
        (data) => {
          if (!current) return;
          const found: Record<string, Shown> = {};
          for (const b of others) {
            const p = b.book === id && passageText(data, b.id);
            if (p) found[keyOf(b)] = { ref: p.ref, text: p.text.slice(0, 160), lang: data.lang ?? DEFAULT_LANG };
          }
          setShown((s) => ({ lang, texts: { ...(s.lang === lang ? s.texts : {}), ...found } }));
        },
        () => {}, // offline: the bookmark stays as it was saved
      );
    }
    return () => {
      current = false;
    };
  }, [others, loadBook, lang]);
  return shown.lang === lang ? shown.texts : {};
}

export default function Bookmarks() {
  const { t } = useI18n();
  const { bookmarks, removeBookmark, ready } = usePrefs();
  const translated = useTranslated(bookmarks);
  return (
    <>
      <Header title={t("bookmarks.title")} back="/books" sub={t("bookmarks.sub")} />
      <main className="mx-auto max-w-2xl px-4 pb-8 pt-4">
        {ready && bookmarks.length === 0 && (
          <div className="card p-6 text-center text-muted">
            <Icon name="bookmark" className="mx-auto mb-2 h-8 w-8" />
            <p>{t("bookmarks.empty")}</p>
          </div>
        )}
        <ul className="space-y-2">
          {bookmarks.map((b) => {
            const { ref, text, lang } = translated[keyOf(b)] ?? b;
            return (
              <li key={b.book + b.id} className="card flex items-start gap-2 p-4">
                <Link href={passageHref(b.book, b.id)} className="min-w-0 flex-1 text-ink no-underline" lang={lang ?? DEFAULT_LANG}>
                  <div className="text-xs font-bold text-gold">{ref}</div>
                  <p className="mt-1 font-read leading-relaxed">{text}{text.length >= 160 ? "…" : ""}</p>
                </Link>
                <button onClick={() => removeBookmark(b.book, b.id)} className="rounded-full p-1.5 text-muted" aria-label={t("read.unbookmark")}>
                  <Icon name="close" className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      </main>
    </>
  );
}
