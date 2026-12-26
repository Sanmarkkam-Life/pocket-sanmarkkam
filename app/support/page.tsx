"use client";

import { useState } from "react";
import DonatePanel from "@/components/DonatePanel";
import Header from "@/components/Header";
import Icon from "@/components/Icon";
import { type Key, useI18n } from "@/lib/i18n";
import { support } from "@/lib/links";

export default function Support() {
  const [give, setGive] = useState(false);
  const { t } = useI18n();
  return (
    <>
      <Header title={t("support.title")} sub={t("support.sub")} />
      <main className="mx-auto max-w-2xl px-4 pb-8 pt-5">
        <p className="reading font-read">{t("support.intro")}</p>
        <ul className="mt-5 space-y-3">
          {support.map((s) => {
            const body = (
              <>
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${s.primary ? "bg-gold text-white dark:text-[#1c160c]" : "bg-gold-soft text-gold"}`}>
                  <Icon name={s.icon} className="h-5 w-5" filled={s.icon === "heart"} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{t(`support.${s.id}.title` as Key)}</span>
                  <span className="block text-sm text-muted">{t(`support.${s.id}.text` as Key)}</span>
                </span>
                <Icon name={s.primary ? "next" : "external"} className="h-4 w-4 shrink-0 text-muted" />
              </>
            );
            return (
              <li key={s.id}>
                {s.primary ? (
                  <button onClick={() => setGive(true)} className="card flex w-full items-center gap-4 border-gold p-4 text-left text-ink">
                    {body}
                  </button>
                ) : (
                  <a href={t(s.url)} target="_blank" rel="noopener" className="card flex items-center gap-4 p-4 text-ink no-underline">
                    {body}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-center text-xs text-muted">{t("support.note")}</p>
      </main>
      <DonatePanel open={give} placement="support-tab" onClose={() => setGive(false)} />
    </>
  );
}
