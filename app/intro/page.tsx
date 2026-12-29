"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import BookNotice from "@/components/BookNotice";
import Header from "@/components/Header";
import { useI18n } from "@/lib/i18n";
import { useBook, useBooks } from "@/lib/books";
import { DEFAULT_LANG } from "@/lib/locales";

function Intro() {
  const { book: find, textLang } = useBooks();
  const meta = find(useSearchParams().get("b"));
  const { data: book, failed } = useBook(meta?.id);
  const { t } = useI18n();
  if (!meta) return <Header title={t("book.notFound")} back="/books" />;
  return (
    <>
      <Header title={t("book.introduction")} back={`/book?b=${meta.id}`} sub={<span lang={textLang(meta.id)}>{meta.title}</span>} />
      <main className="mx-auto max-w-2xl px-4 pb-8">
        <BookNotice id={meta.id} book={book} />
        {failed && <p className="py-8 text-muted">{t("book.introOffline")}</p>}
        {book?.intro.map((e, i) => (
          <section key={i} className="pt-6" lang={book.lang ?? DEFAULT_LANG}>
            <h2 className="mb-3 text-xl font-extrabold">{e.title}</h2>
            <div className="reading space-y-4 font-read">
              {e.paras.map((p, k) => (p.startsWith("<h3>") ? <div key={k} className="pt-2 font-ui font-extrabold" dangerouslySetInnerHTML={{ __html: p }} /> : <p key={k} dangerouslySetInnerHTML={{ __html: p }} />))}
            </div>
          </section>
        ))}
      </main>
    </>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Intro />
    </Suspense>
  );
}
