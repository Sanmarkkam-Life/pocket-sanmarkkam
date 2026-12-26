"use client";

import { type Key, useI18n } from "@/lib/i18n";

// A short notice shown on a book's page, its introduction and at the top of the reader.
// Maruthuva: the user's decision (28 Nov 2026) to include it with a clear "not medical advice" notice.
const NOTICES: Record<string, Key> = { maruthuva: "book.noticeMedical" };

export default function BookNotice({ id }: { id?: string | null }) {
  const { t } = useI18n();
  const key = id ? NOTICES[id] : undefined;
  if (!key) return null;
  return (
    <p role="note" className="my-3 rounded-lg border border-gold/60 bg-gold/10 px-3 py-2 text-sm font-semibold">
      {t(key)}
    </p>
  );
}
