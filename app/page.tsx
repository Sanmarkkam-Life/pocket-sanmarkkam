"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { useI18n } from "@/lib/i18n";
import { useBooks, useDaily } from "@/lib/books";
import { passageHref, sectionTitle, verseOfTheDay } from "@/lib/data";
import EditionMark from "@/components/EditionMark";
import { usePrefs } from "@/lib/prefs";
import { shareText } from "@/lib/share";
import { shareBase } from "@/lib/native";
import { type LastRead, lastReadHref, loadLastRead } from "@/lib/lastRead";
import { DEFAULT_LANG } from "@/lib/locales";
import { FEEDBACK_URL } from "@/lib/links";
import JourneyCard from "@/components/JourneyCard";
import RateCard from "@/components/RateCard";

export default function Home() {
  const { settings, bookmarks } = usePrefs();
  const { t, tn, date } = useI18n();
  const { catalog, book, textLang } = useBooks();
  const { data: pool, failed } = useDaily();
  const verse = pool && verseOfTheDay(pool);
  const verseLang = verse ? (verse.lang ?? DEFAULT_LANG) : undefined;
  const [toast, setToast] = useState("");
  const [last, setLast] = useState<LastRead | null>(null);
  const [now, setNow] = useState<Date | null>(null); // the page is built on another day than it is read

  useEffect(() => {
    setNow(new Date());
    setLast(loadLastRead());
  }, []);

  // the place last read, named in the language the app has now
  const lastBook = last && book(last.book);
  const lastSection = lastBook?.toc.find((w) => w.id === last?.w)?.sections.find((s) => s.id === last?.s);

  const share = async () => {
    if (!verse) return;
    const r = await shareText(t("home.votd"), `“${verse.translation}”\n— ${t("home.author")}, ${verse.ref}`, `${shareBase()}${passageHref(verse.book, verse.id)}`);
    if (r === "copied") {
      setToast(t("home.copied"));
      setTimeout(() => setToast(""), 1800);
    }
  };

  const today = now ? date(now, { weekday: "long", day: "numeric", month: "long" }) : "\u00a0";

  return (
    <main className="mx-auto max-w-2xl px-4" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <div className="flex items-center gap-3 pt-5">
        {/* eslint-disable-next-line @next/next/no-img-element -- a 300 px local logo; no optimisation needed */}
        <img src="/brand/sanmarkkam-life.png" alt="" className="h-11 w-11 rounded-full" />
        <div className="flex-1">
          <p className="text-xs font-semibold text-muted first-letter:uppercase">{today}</p>
          <h1 className="text-xl font-extrabold">Pocket Sanmarkkam</h1>
        </div>
        <Link href="/settings" className="rounded-full p-2 text-muted" aria-label={t("nav.settings")}>
          <Icon name="gear" />
        </Link>
      </div>

      <section className="card mt-5 overflow-hidden" aria-labelledby="votd">
        <div className="flex items-center gap-2 bg-gold-soft px-5 py-3">
          <Icon name="flame" className="h-5 w-5 text-gold" filled />
          <h2 id="votd" className="label">{t("home.votd")}</h2>
        </div>
        <div className="px-5 pb-5 pt-4">
          {!verse && !failed && <p className="text-muted">{t("home.opening")}</p>}
          {failed && <p className="text-muted">{t("home.failed")}</p>}
          {verse && (
            <>
              {settings.showTamil && (
                <div className="tamil-text mb-2" lang="ta">
                  {verse.tamil.map((line, i) => (
                    <div key={i} dangerouslySetInnerHTML={{ __html: line }} />
                  ))}
                </div>
              )}
              {settings.showTranslit && verse.translit.length > 0 && (
                <div className="reading mb-3 font-read italic text-muted" lang="ta-Latn">
                  {verse.translit.map((line, i) => (
                    <p key={i} dangerouslySetInnerHTML={{ __html: line }} />
                  ))}
                </div>
              )}
              <blockquote className="reading font-read text-[1.15em] leading-relaxed" lang={verseLang}>“{verse.translation}”</blockquote>
              <p className="mt-3 text-sm text-muted">{t("home.author")}, <span lang={verseLang}>{verse.ref}</span></p>
              {verseLang !== DEFAULT_LANG && <EditionMark edition={book(verse.book)?.edition} />}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button onClick={share} className="btn-gold">
                  <Icon name="share" className="h-4 w-4" /> {t("home.share")}
                </button>
                <Link href={passageHref(verse.book, verse.id)} className="btn-line no-underline">
                  {t("home.readWithCommentary")} <Icon name="next" className="h-4 w-4" />
                </Link>
                {toast && <span className="text-sm font-semibold text-gold">{toast}</span>}
              </div>
            </>
          )}
        </div>
      </section>

      <JourneyCard />
      <RateCard />

      {last && (
        <Link href={lastReadHref(last)} className="card mt-4 flex items-center gap-4 p-4 text-ink no-underline">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold-soft text-gold">
            <Icon name="book" className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-bold uppercase tracking-wider text-gold">{t("home.continue")}</span>
            <span className="block truncate font-bold" lang={lastSection ? textLang(last.book) : DEFAULT_LANG}>{lastSection ? `${lastBook!.short}, ${sectionTitle(lastSection)}` : last.label}</span>
          </span>
          <Icon name="next" className="h-5 w-5 shrink-0 text-muted" />
        </Link>
      )}

      <Link href="/karunai" className="card mt-4 flex items-center gap-4 p-4 text-ink no-underline">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold text-white dark:text-[#1c160c]">
          <Icon name="flame" className="h-5 w-5" filled />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold">{t("home.ask")}</span>
          <span className="block text-sm text-muted">{t("home.askText")}</span>
        </span>
        <Icon name="next" className="h-5 w-5 shrink-0 text-muted" />
      </Link>

      <section className="mt-6 grid grid-cols-2 gap-3">
        <Link href="/books" className="card flex flex-col gap-1 p-4 text-ink no-underline">
          <Icon name="book" className="h-6 w-6 text-gold" />
          <span className="font-bold">{t("home.books")}</span>
          <span className="text-xs text-muted">{t("home.booksText", { n: catalog.length })}</span>
        </Link>
        <Link href="/search" className="card flex flex-col gap-1 p-4 text-ink no-underline">
          <Icon name="search" className="h-6 w-6 text-gold" />
          <span className="font-bold">{t("home.search")}</span>
          <span className="text-xs text-muted">{t("home.searchText")}</span>
        </Link>
        <Link href="/audio" className="card flex flex-col gap-1 p-4 text-ink no-underline">
          <Icon name="audio" className="h-6 w-6 text-gold" />
          <span className="font-bold">{t("home.listen")}</span>
          <span className="text-xs text-muted">{t("home.listenText")}</span>
        </Link>
        <Link href="/bookmarks" className="card flex flex-col gap-1 p-4 text-ink no-underline">
          <Icon name="bookmark" className="h-6 w-6 text-gold" />
          <span className="font-bold">{t("home.bookmarks")}</span>
          <span className="text-xs text-muted">{bookmarks.length ? tn("home.bookmarksSaved", bookmarks.length) : t("home.bookmarksHint")}</span>
        </Link>
      </section>

      <section className="card mt-6 p-5">
        <h2 className="font-extrabold">{t("home.pathTitle")}</h2>
        <p className="reading mt-2 font-read">{t("home.pathText")}</p>
        <Link href="/book?b=perupadesam" className="mt-3 inline-flex items-center gap-1 font-semibold no-underline">
          {t("home.pathLink")} <Icon name="next" className="h-4 w-4" />
        </Link>
      </section>

      <p className="py-8 text-center text-xs text-muted">
        {t("home.offered")} ·{" "}
        <Link href="/support" className="no-underline">
          {t("home.supportWork")}
        </Link>{" "}
        ·{" "}
        <a href={FEEDBACK_URL} target="_blank" rel="noopener" className="no-underline">
          {t("home.idea")}
        </a>
      </p>
    </main>
  );
}
