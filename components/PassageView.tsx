"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "./Icon";
import { BOOK_LANG, useI18n } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { passageHref, stripTags } from "@/lib/data";
import { shareText } from "@/lib/share";
import { shareBase } from "@/lib/native";
import type { Passage } from "@/lib/types";

/** One verse or prose passage, with the layers the reader has switched on. */
export default function PassageView({ p, bookId, refLabel }: { p: Passage; bookId: string; refLabel: string }) {
  const { settings, isBookmarked, toggleBookmark } = usePrefs();
  const [toast, setToast] = useState("");
  const { t } = useI18n();
  const translation = p.translation ?? [];
  const headerOnly = translation.length === 0 && !p.commentary; // e.g. a metre heading such as வேறு
  const marked = isBookmarked(bookId, p.id);
  const plainTranslation = stripTags(translation.join(" "));

  if (headerOnly && !p.note) {
    return (
      <div id={`p-${p.id}`} className="scroll-mt-28 py-2 text-center font-tamil text-sm text-muted" lang="ta">
        {p.tamil.map((line, i) => (
          <div key={i} dangerouslySetInnerHTML={{ __html: line }} />
        ))}
      </div>
    );
  }

  const share = async () => {
    const r = await shareText(refLabel, `“${plainTranslation}”\n— ${t("home.author")}, ${refLabel}`, `${shareBase()}${passageHref(bookId, p.id)}`);
    if (r === "copied") {
      setToast(t("read.copied"));
      setTimeout(() => setToast(""), 1600);
    }
  };

  return (
    <article id={`p-${p.id}`} className="scroll-mt-28 border-b border-line py-5 last:border-b-0">
      {p.note?.map((n, i) => (
        <p key={i} lang={BOOK_LANG} className="mb-3 text-sm text-muted" dangerouslySetInnerHTML={{ __html: n }} />
      ))}

      <div className="mb-2 flex items-center gap-2">
        {p.n && <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-sm font-bold text-gold">{p.n}</span>}
        <span className="flex-1" />
        <Link
          href={`/karunai?about=${encodeURIComponent(`${refLabel}: “${plainTranslation.slice(0, 600)}${plainTranslation.length > 600 ? "…" : ""}”`)}`}
          className="rounded-full p-1.5 text-muted"
          aria-label={t("read.askAbout")}
          title={t("read.askAbout")}
        >
          <Icon name="flame" className="h-[18px] w-[18px]" />
        </Link>
        <button onClick={share} className="rounded-full p-1.5 text-muted" aria-label={t("read.share")}>
          <Icon name="share" className="h-[18px] w-[18px]" />
        </button>
        <button
          onClick={() => toggleBookmark({ book: bookId, id: p.id, ref: refLabel, text: plainTranslation.slice(0, 160) })}
          className={`rounded-full p-1.5 ${marked ? "text-gold" : "text-muted"}`}
          aria-label={marked ? t("read.unbookmark") : t("read.bookmark")}
          aria-pressed={marked}
        >
          <Icon name="bookmark" className="h-[18px] w-[18px]" filled={marked} />
        </button>
        {toast && <span className="text-xs font-semibold text-gold">{toast}</span>}
      </div>

      {settings.showTamil && p.tamil.length > 0 && (
        <div className="tamil-text mb-2" lang="ta">
          {p.tamil.map((line, i) => (
            <div key={i} dangerouslySetInnerHTML={{ __html: line }} />
          ))}
        </div>
      )}
      {settings.showTranslit && p.translit && p.translit.length > 0 && (
        <div className="reading mb-3 font-read italic text-muted" lang="ta-Latn">
          {p.translit.map((line, i) => (
            <p key={i} dangerouslySetInnerHTML={{ __html: line }} />
          ))}
        </div>
      )}
      {headerOnly && !settings.showTamil && (
        <div className="mb-2 font-tamil text-sm text-muted" lang="ta">{p.tamil.map((line) => stripTags(line)).join(" ")}</div>
      )}

      <div className="reading space-y-3 font-read" lang={BOOK_LANG}>
        {translation.map((para, i) => (
          <p key={i} dangerouslySetInnerHTML={{ __html: para }} />
        ))}
      </div>

      {settings.showCommentary && p.commentary && (
        <div className="mt-4 rounded-xl border-l-4 border-gold/60 bg-gold-soft/60 px-4 py-3">
          <div className="label mb-1">{t("read.commentary")}</div>
          <div className="reading space-y-3 font-read text-[0.95em]" lang={BOOK_LANG}>
            {p.commentary.map((para, i) => (
              <p key={i} dangerouslySetInnerHTML={{ __html: para }} />
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
