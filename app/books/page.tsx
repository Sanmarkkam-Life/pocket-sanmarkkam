"use client";

import Link from "next/link";
import BookMeaning from "@/components/BookMeaning";
import Header from "@/components/Header";
import Icon from "@/components/Icon";
import { editionLabel, type Key, useI18n } from "@/lib/i18n";
import { useBooks } from "@/lib/books";

const blurbs: Record<string, Key> = {
  "Thiru Arutpa": "books.arutpa",
  "Urainaidai Paguthi": "books.prose",
};

export default function Books() {
  const i18n = useI18n();
  const { t, tn } = i18n;
  const { catalog, collections, textLang } = useBooks();
  return (
    <>
      <Header title={t("books.title")} sub={t("books.sub")} />
      <main className="mx-auto max-w-2xl px-4 pt-4">
        <div className="grid grid-cols-2 gap-3">
          <Link href="/search" className="btn-line no-underline">
            <Icon name="search" className="h-4 w-4" /> {t("books.search")}
          </Link>
          <Link href="/bookmarks" className="btn-line no-underline">
            <Icon name="bookmark" className="h-4 w-4" /> {t("books.bookmarks")}
          </Link>
        </div>

        {t("books.languageLine") && <p className="mt-4 text-sm text-muted">{t("books.languageLine")}</p>}

        {collections.map((c) => (
          <section key={c} className="mt-6">
            <h2 className="text-lg font-extrabold">{c}</h2>
            <p className="mb-3 text-sm text-muted">{blurbs[c] && t(blurbs[c])}</p>
            <ul className="space-y-2">
              {catalog
                .filter((b) => b.collection === c)
                .map((b) => (
                  <li key={b.id}>
                    <Link href={`/book?b=${b.id}`} className="card flex items-center gap-3 p-4 text-ink no-underline">
                      <div className="min-w-0 flex-1">
                        <div className="font-bold leading-snug" lang={textLang(b.id)}>{b.title}</div>
                        <BookMeaning id={b.id} titleLang={textLang(b.id)} className="text-sm" />
                        <div className="font-read italic text-gold" lang="ta-Latn">{b.romanTitle}</div>
                        <div className="font-tamil text-sm text-muted" lang="ta">
                          {b.tamilTitle}
                        </div>
                        <div className="mt-1 text-xs text-muted">
                          {[editionLabel(i18n, b.edition, false), tn(c === "Thiru Arutpa" ? "books.verses" : "books.passages", b.passages)].filter(Boolean).join(" · ")}
                        </div>
                      </div>
                      <Icon name="next" className="h-5 w-5 shrink-0 text-muted" />
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}
        <p className="py-6 text-center text-xs text-muted">
          {t("books.complete")}
        </p>
      </main>
    </>
  );
}
