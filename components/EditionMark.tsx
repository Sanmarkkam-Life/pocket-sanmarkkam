"use client";

import { editionLabel, isReview, useI18n } from "@/lib/i18n";

/** The small mark on a book that is still being reviewed (below 1.0). It goes away by itself with Edition 1.0. */
export default function EditionMark({ edition }: { edition?: string }) {
  const i18n = useI18n();
  if (!edition || !isReview(edition)) return null;
  return <p className="my-2 w-fit rounded-full border border-line px-2.5 py-0.5 text-xs font-semibold text-muted">{editionLabel(i18n, edition, false)}</p>;
}
