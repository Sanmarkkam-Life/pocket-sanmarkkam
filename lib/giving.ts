// Giving, the same way TamiLearn does it (13 TamiLearn App/lib/giving.ts): the app holds no
// payment code. Gifts go through the organisation's existing Donorbox form (card, Apple Pay,
// Google Pay, PayPal; monthly or once; email receipt), opened inside the app, pre-filled.
// The campaign (the form's name at Donorbox) is `url.donorboxMonthly` / `url.donorboxOnce` in /locales: the one
// the website's donate page of that language uses.

export type Interval = "monthly" | "once";

export const AMOUNT_OPTIONS = [
  { amount: 5, label: "donate.5.label", impact: "donate.5.impact" },
  { amount: 20, label: "donate.20.label", impact: "donate.20.impact" },
  { amount: 50, label: "donate.50.label", impact: "donate.50.impact" },
] as const;

export const DEFAULT_AMOUNT = 20;
export const DEFAULT_INTERVAL: Interval = "monthly";

/** "25", "25.00", "25,5", " €30 " → whole euros from 1 to 10,000, or null. */
export function parseCustomAmount(raw: string): number | null {
  const cleaned = raw.replace(/[€\s]/g, "").replace(",", ".");
  if (cleaned === "" || !/^\d+(\.\d+)?$/.test(cleaned)) return null;
  const value = Math.round(Number(cleaned));
  return Number.isFinite(value) && value >= 1 && value <= 10000 ? value : null;
}

/** Donorbox reads `amount` and `default_interval` (m = monthly, o = once). */
export function donorboxUrl(o: { campaign: string; amount: number; interval: Interval; placement: string; embed: boolean }) {
  const base = `https://donorbox.org/${o.embed ? "embed/" : ""}${o.campaign}`;
  const params = new URLSearchParams({
    amount: String(o.amount),
    default_interval: o.interval === "monthly" ? "m" : "o",
    utm_source: "pocket-sanmarkkam",
    utm_medium: "app",
    utm_campaign: o.placement,
  });
  return `${base}?${params}`;
}
