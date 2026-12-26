"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import Header from "@/components/Header";
import { BOOK_LANG, useI18n } from "@/lib/i18n";
import { catalogBook, loadBook } from "@/lib/data";
import type { Book } from "@/lib/types";

function Glossary() {
  const meta = catalogBook(useSearchParams().get("b"));
  const [book, setBook] = useState<Book | null>(null);
  const [q, setQ] = useState("");
  const { t } = useI18n();
  useEffect(() => {
    if (meta) loadBook(meta.id).then(setBook).catch(() => {});
  }, [meta]);
  const items = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (book?.glossary ?? []).filter((g) => !needle || `${g.term} ${g.tamil} ${g.def}`.toLowerCase().includes(needle));
  }, [book, q]);
  if (!meta) return <Header title={t("book.notFound")} back="/books" />;
  return (
    <>
      <Header title={t("book.glossary")} back={`/book?b=${meta.id}`} sub={<span lang={BOOK_LANG}>{meta.title}</span>} />
      <main className="mx-auto max-w-2xl px-4 pb-8">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("book.findWord")} aria-label={t("book.findWord")} className="mt-4 w-full rounded-full border border-line bg-card px-4 py-2 text-ink outline-none focus:border-gold" />
        <dl className="mt-4 divide-y divide-line" lang={BOOK_LANG}>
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
