"use client";

import { useI18n } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";

/** The three switches: Tamil, Transliteration, Commentary. The translation is always shown. */
export default function LayerToggles({ compact = false }: { compact?: boolean }) {
  const { settings, set } = usePrefs();
  const { t } = useI18n();
  const items = [
    { key: "showTamil", label: t("layers.tamil") },
    { key: "showTranslit", label: compact ? t("layers.translitShort") : t("layers.translit") },
    { key: "showCommentary", label: t("layers.commentary") },
  ] as const;
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={t("layers.label")}>
      {items.map((it) => {
        const on = settings[it.key];
        return (
          <button
            key={it.key}
            onClick={() => set({ [it.key]: !on })}
            aria-pressed={on}
            className={`chip ${compact ? "px-2.5 text-xs" : ""} ${on ? "border-gold bg-gold text-white dark:text-[#1c160c]" : "border-line bg-card text-muted"}`}
          >
            {on ? "✓ " : ""}
            {it.label}
          </button>
        );
      })}
    </div>
  );
}
