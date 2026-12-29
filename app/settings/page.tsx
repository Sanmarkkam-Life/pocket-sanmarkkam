"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import LanguageChoice from "@/components/LanguageChoice";
import LayerToggles from "@/components/LayerToggles";
import { useBooks } from "@/lib/books";
import { useI18n } from "@/lib/i18n";
import { FEEDBACK_URL } from "@/lib/links";
import { TEXT_SIZES, type Theme, usePrefs } from "@/lib/prefs";

export default function Settings() {
  const { settings, set } = usePrefs();
  const { t: text, rich, date } = useI18n();
  const { catalog, files, generated } = useBooks();
  const [save, setSave] = useState<{ done: number; state: "idle" | "saving" | "done" | "failed" }>({ done: 0, state: "idle" });

  // another language, other files
  useEffect(() => setSave({ done: 0, state: "idle" }), [files]);

  // Fetch every book (and search) once; the service worker keeps them, so they read offline.
  const saveAll = async () => {
    setSave({ done: 0, state: "saving" });
    let done = 0;
    try {
      for (const f of files) {
        const r = await fetch(f, { cache: "reload" });
        if (!r.ok) throw new Error(f);
        await r.arrayBuffer();
        done++;
        setSave({ done, state: "saving" });
      }
      setSave({ done, state: "done" });
    } catch {
      setSave({ done, state: "failed" });
    }
  };

  const themes: { v: Theme; label: string }[] = [
    { v: "system", label: text("settings.system") },
    { v: "light", label: text("settings.light") },
    { v: "dark", label: text("settings.dark") },
  ];

  return (
    <>
      <Header title={text("settings.title")} back={true} />
      <main className="mx-auto max-w-2xl space-y-4 px-4 pb-8 pt-4">
        <LanguageChoice />

        <section className="card p-5">
          <h2 className="font-extrabold">{text("settings.textSize")}</h2>
          <div className="mt-3 flex items-center gap-3">
            <span className="text-sm">A</span>
            <input type="range" min={0} max={TEXT_SIZES.length - 1} step={1} value={settings.textSize} onChange={(e) => set({ textSize: Number(e.target.value) })} className="flex-1 accent-[rgb(var(--gold))]" aria-label={text("settings.textSize")} />
            <span className="text-2xl">A</span>
          </div>
          <p className="reading mt-3 font-read">{text("settings.sample")}</p>
        </section>

        <section className="card p-5">
          <h2 className="font-extrabold">{text("settings.appearance")}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {themes.map((t) => (
              <button key={t.v} onClick={() => set({ theme: t.v })} aria-pressed={settings.theme === t.v} className={`chip ${settings.theme === t.v ? "border-gold bg-gold text-white dark:text-[#1c160c]" : "border-line bg-card text-muted"}`}>
                {t.label}
              </button>
            ))}
          </div>
        </section>

        <section className="card p-5">
          <h2 className="font-extrabold">{text("settings.layers")}</h2>
          <p className="mb-3 mt-1 text-sm text-muted">{text("settings.layersText")}</p>
          <LayerToggles />
        </section>

        <section className="card p-5">
          <h2 className="font-extrabold">{text("settings.offline")}</h2>
          <p className="mt-1 text-sm text-muted">{text("settings.offlineText", { n: catalog.length })}</p>
          <button onClick={saveAll} disabled={save.state === "saving"} className="btn-gold mt-3">
            {save.state === "saving" ? text("settings.saving", { done: save.done, all: files.length }) : save.state === "done" ? text("settings.saved") : text("settings.saveAll")}
          </button>
          {save.state === "failed" && <p className="mt-2 text-sm text-muted">{text("settings.stopped")}</p>}
          <p className="mt-3 text-xs text-muted">{text("settings.offlineNote")}</p>
        </section>

        <section className="card p-5">
          <h2 className="font-extrabold">💬 {text("settings.feedback")}</h2>
          <p className="mt-1 text-sm text-muted">{text("settings.feedbackText")}</p>
          <a href={FEEDBACK_URL} target="_blank" rel="noopener" className="btn-gold mt-3 no-underline">
            {text("settings.feedbackButton")}
          </a>
        </section>

        <section className="card p-5 text-sm text-muted">
          <h2 className="mb-1 font-extrabold text-ink">{text("settings.about")}</h2>
          <p>{text("settings.aboutText")}</p>
          <p className="mt-2">{text("settings.privacy")}</p>
          <p className="mt-2">
            {rich("settings.mistake", (link) => (
              <a href={FEEDBACK_URL} target="_blank" rel="noopener">
                {link}
              </a>
            ))}
          </p>
          <p className="mt-2">{text("settings.version", { date: date(`${generated}T12:00:00`, { day: "numeric", month: "long", year: "numeric" }) })}</p>
        </section>
      </main>
    </>
  );
}
