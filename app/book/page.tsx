"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import BookMeaning from "@/components/BookMeaning";
import BookNotice from "@/components/BookNotice";
import Header from "@/components/Header";
import Icon from "@/components/Icon";
import { BOOK_LANG, editionLabel, useI18n } from "@/lib/i18n";
import { catalogBook, loadBook, sectionHref } from "@/lib/data";

function BookContents() {
  const id = useSearchParams().get("b");
  const book = catalogBook(id);
  const i18n = useI18n();
  const { t } = i18n;
  const [offline, setOffline] = useState<"idle" | "saving" | "saved" | "failed">("idle");

  // Opening the contents starts the download, so the whole book is on the phone before the first page.
  useEffect(() => {
    if (!book) return;
    setOffline("saving");
    loadBook(book.id).then(() => setOffline("saved")).catch(() => setOffline("failed"));
  }, [book]);

  if (!book) {
    return (
      <>
        <Header title={t("book.notFound")} back="/books" />
        <p className="p-6 text-muted">{t("book.notInApp")}</p>
      </>
    );
  }
  const many = book.toc.length > 1;

  return (
    <>
      <Header title={<span lang={BOOK_LANG}>{book.short}</span>} back="/books" sub={editionLabel(i18n, book.edition)} />
      <main className="mx-auto max-w-2xl px-4 pt-4">
        <h2 className="text-2xl font-extrabold leading-tight" lang={BOOK_LANG}>{book.title}</h2>
        <BookMeaning id={book.id} className="mt-1 font-semibold text-muted" />
        <p className="font-read text-lg italic text-gold" lang="ta-Latn">{book.romanTitle}</p>
        <p className="font-tamil text-lg text-muted" lang="ta">
          {book.tamilTitle}
        </p>
        <p className="text-sm text-muted">{t("home.author")}</p>
        <BookNotice id={book.id} />

        <div className="mt-4 flex flex-wrap gap-2">
          {book.hasIntro && (
            <Link href={`/intro?b=${book.id}`} className="btn-line no-underline">
              {t("book.introduction")}
            </Link>
          )}
          {book.glossary > 0 && (
            <Link href={`/glossary?b=${book.id}`} className="btn-line no-underline">
              {t("book.glossaryCount", { n: book.glossary })}
            </Link>
          )}
          <a href={book.page} target="_blank" rel="noopener" className="btn-line no-underline">
            {t("book.pdf")} <Icon name="external" className="h-4 w-4" />
          </a>
        </div>
        <p className="mt-2 text-xs text-muted">
          {offline === "saving" && t("book.saving")}
          {offline === "saved" && t("book.saved")}
          {offline === "failed" && t("book.notSaved")}
        </p>

        {book.toc.map((w) => (
          <section key={w.id} className="mt-6" lang={BOOK_LANG}>
            {many && (
              <h3 className="mb-2 font-extrabold">
                {w.title}
                {w.translit && <span className="block font-read text-sm font-normal italic text-gold">{w.translit}</span>}
                {w.tamil && (
                  <span className="block font-tamil text-sm font-normal text-muted" lang="ta">
                    {w.tamil}
                  </span>
                )}
              </h3>
            )}
            <ol className="card divide-y divide-line">
              {w.sections.map((s) => (
                <li key={s.id}>
                  <Link href={sectionHref(book.id, w.id, s.id)} className="flex items-center gap-3 px-4 py-3 text-ink no-underline">
                    {s.number && <span className="w-9 shrink-0 text-right text-sm font-bold text-gold">{s.number.replace(/^0+/, "")}</span>}
                    <span className="min-w-0 flex-1">
                      <span className="block leading-snug">{s.title}</span>
                      {s.translit && <span className="block truncate font-read text-xs italic text-gold">{s.translit}</span>}
                      {s.tamil && (
                        <span className="block truncate font-tamil text-xs text-muted" lang="ta">
                          {s.tamil}
                        </span>
                      )}
                    </span>
                    {s.count > 1 && <span className="shrink-0 text-xs text-muted">{s.count}</span>}
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
        <div className="h-6" />
      </main>
    </>
  );
}

export default function Page() {
  return (
    <Suspense>
      <BookContents />
    </Suspense>
  );
}
