"use client";

import { useEffect, useState } from "react";
import Icon from "./Icon";
import { useI18n } from "@/lib/i18n";
import { IS_NATIVE, openExternal } from "@/lib/native";

// A gentle rating request, phone app only: from the 5th day the app is opened (days counted by
// JourneyCard), never as a pop-up, and gone for good after either button.
const DAYS_KEY = "pocket_open_days_v1";
const DONE_KEY = "pocket_rate_done_v1";
const SHOW_FROM_DAY = 5;
const APPLE_REVIEW = "https://apps.apple.com/app/id6841538746?action=write-review";
const PLAY_REVIEW = "https://play.google.com/store/apps/details?id=org.sanmarkkamlife.pocket&showAllReviews=true";

export default function RateCard() {
  const [show, setShow] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    if (!IS_NATIVE) return;
    try {
      if (localStorage.getItem(DONE_KEY)) return;
      const days: string[] = JSON.parse(localStorage.getItem(DAYS_KEY) || "[]");
      setShow(days.length >= SHOW_FROM_DAY);
    } catch {}
  }, []);

  if (!show) return null;

  const done = () => {
    try {
      localStorage.setItem(DONE_KEY, "1");
    } catch {}
    setShow(false);
  };
  const rate = () => {
    openExternal(/Android/.test(navigator.userAgent) ? PLAY_REVIEW : APPLE_REVIEW);
    done();
  };

  return (
    <section className="card mt-4 p-5" aria-label={t("rate.label")}>
      <div className="text-2xl" aria-hidden="true">
        🪔
      </div>
      <h2 className="mt-1 font-extrabold">{t("rate.title")}</h2>
      <p className="mt-1 text-sm text-muted">{t("rate.text")}</p>
      <div className="mt-3 flex gap-3">
        <button type="button" onClick={rate} className="btn-gold">
          {t("rate.button")} <Icon name="external" className="h-4 w-4" />
        </button>
        <button type="button" onClick={done} className="text-sm font-bold text-muted">
          {t("rate.later")}
        </button>
      </div>
    </section>
  );
}
