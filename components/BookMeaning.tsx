"use client";

import { type Key, useI18n } from "@/lib/i18n";

/** What a book's printed title means, in the reader's language. Nothing where the title needs no explanation. */
export default function BookMeaning({ id, className }: { id: string; className?: string }) {
  const { t } = useI18n();
  const text = t(`meaning.${id}` as Key);
  return text ? <div className={className}>{text}</div> : null;
}
