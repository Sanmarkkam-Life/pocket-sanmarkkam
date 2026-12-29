"use client";

import EditionMark from "@/components/EditionMark";
import { useBooks } from "@/lib/books";
import { type Key, useI18n } from "@/lib/i18n";
import { DEFAULT_LANG } from "@/lib/locales";
import type { Book } from "@/lib/types";

// What a reader should know before a book: shown on its page, its introduction, its glossary and in the reader.
// Maruthuva: the user's decision (28 Nov 2026) to include it with a clear "not medical advice" notice.
const NOTICES: Record<string, Key> = { maruthuva: "book.noticeMedical" };

/** book: the loaded text, where the page has one; it decides, since it may be our own in place of a missing file. */
export default function BookNotice({ id, book, editionOnly }: { id: string; book?: Book | null; editionOnly?: boolean }) {
  const { t, lang } = useI18n();
  const books = useBooks();
  const key = editionOnly ? undefined : NOTICES[id];
  const untranslated = books.ready && books.complete && (book ? (book.lang ?? DEFAULT_LANG) : books.textLang(id)) !== lang;
  return (
    <>
      <EditionMark edition={(book ?? books.book(id))?.edition} />
      {untranslated && <p role="note" className="my-3 text-sm text-muted">{t("book.notTranslated")}</p>}
      {key && (
        <p role="note" className="my-3 rounded-lg border border-gold/60 bg-gold/10 px-3 py-2 text-sm font-semibold">
          {t(key)}
        </p>
      )}
    </>
  );
}
