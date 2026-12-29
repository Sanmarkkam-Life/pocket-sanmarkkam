"use client";

import { type Key, useI18n } from "@/lib/i18n";

/** What a printed title means, in the reader's language. Nothing where the title (in titleLang) is in it already. */
export default function BookMeaning({ id, titleLang, className }: { id: string; titleLang: string; className?: string }) {
  const { t, lang } = useI18n();
  const text = titleLang !== lang && t(`meaning.${id}` as Key);
  return text ? <div className={className}>{text}</div> : null;
}
