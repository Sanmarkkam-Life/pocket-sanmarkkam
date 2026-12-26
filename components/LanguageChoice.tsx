"use client";

import { languages, useI18n } from "@/lib/i18n";

/** The language of the app's screens: one button per file in /locales, each named in its own language. */
export default function LanguageChoice() {
  const { t, lang, setLang } = useI18n();
  return (
    <section className="card p-5" aria-labelledby="language">
      <h2 id="language" className="font-extrabold">
        🌐 {t("settings.language")}
      </h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {languages.map((l) => (
          <button key={l.code} lang={l.code} onClick={() => setLang(l.code)} aria-pressed={lang === l.code} className={`chip px-4 py-1.5 ${lang === l.code ? "border-gold bg-gold text-white dark:text-[#1c160c]" : "border-line bg-card text-muted"}`}>
            {l.name}
          </button>
        ))}
      </div>
    </section>
  );
}
