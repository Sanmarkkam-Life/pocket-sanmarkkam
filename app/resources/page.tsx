"use client";

import Header from "@/components/Header";
import Icon from "@/components/Icon";
import { type Key, useI18n } from "@/lib/i18n";
import { resources } from "@/lib/links";

export default function Resources() {
  const { t } = useI18n();
  return (
    <>
      <Header title={t("resources.title")} sub={t("resources.sub")} />
      <main className="mx-auto max-w-2xl px-4 pb-8">
        {resources.map((g) => (
          <section key={g.group} className="pt-5">
            <h2 className="label mb-2">{t(g.group)}</h2>
            <ul className="card divide-y divide-line">
              {g.items.map((it) => (
                <li key={it.id}>
                  <a href={"href" in it ? it.href : t(it.url)} target="_blank" rel="noopener" className="flex items-center gap-3 px-4 py-3 text-ink no-underline">
                    <span className="w-8 shrink-0 text-center text-2xl" aria-hidden="true">{it.emoji}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">{t(`resources.${it.id}.title` as Key)}</span>
                      <span className="block text-sm text-muted">{t(`resources.${it.id}.text` as Key)}</span>
                    </span>
                    <Icon name="external" className="h-4 w-4 shrink-0 text-muted" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </>
  );
}
