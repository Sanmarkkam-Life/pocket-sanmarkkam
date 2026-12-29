"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import Header from "@/components/Header";
import { useI18n } from "@/lib/i18n";
import { useBook, useBooks } from "@/lib/books";
import { DEFAULT_LANG } from "@/lib/locales";
import BookNotice from "@/components/BookNotice";

function Glossary() {
  const { book: find, textLang } = useBooks();
  const meta = find(useSearchParams().get("b"));
  const { data: book } = useBook(meta?.id);
  const [q, setQ] = useState("");
  const { t } = useI18n();
  const items = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (book?.glossary ?? []).filter((g) => !needle || `${g.term} ${g.tamil} ${g.def}`.toLowerCase().includes(needle));
  }, [book, q]);
  if (!meta) return <Header title={t("book.notFound")} back="/books" />;
  return (
    <>
      <Header title={t("book.glossary")} back={`/book?b=${meta.id}`} sub={<span lang={textLang(meta.id)}>{meta.title}</span>} />
      <main className="mx-auto max-w-2xl px-4 pb-8">
        <BookNotice id={meta.id} book={book} editionOnly />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("book.findWord")} aria-label={t("book.findWord")} className="mt-4 w-full rounded-full border border-line bg-card px-4 py-2 text-ink outline-none focus:border-gold" />
        <dl className="mt-4 divide-y divide-line" lang={book?.lang ?? DEFAULT_LANG}>
          {items.map((g, i) => (
            <div key={i} className="py-3">
              <dt className="font-bold">
                {g.term}{" "}
                {g.tamil && (
                  <span className="font-tamil font-normal text-muted" lang="ta">
                    {g.tamil}
                  </span>
                )}
              </dt>
              <dd className="reading font-read text-[0.95em]">{g.def}</dd>
            </div>
          ))}
        </dl>
      </main>
    </>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Glossary />
    </Suspense>
  );
}
