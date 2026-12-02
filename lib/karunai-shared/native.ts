// The phone apps (Capacitor) and the website share this code. NEXT_PUBLIC_NATIVE is set only by the
// static export for Capacitor (next.config.mjs). Plugins load on demand, so the website never downloads them.

export const IS_NATIVE = process.env.NEXT_PUBLIC_NATIVE === "1";

/** Status bar style, then hide the splash screen once the first screen is ready. */
export async function nativeStartup() {
  if (!IS_NATIVE) return;
  try {
    const { StatusBar, Style } = await import("@capacitor/status-bar");
    await StatusBar.setStyle({ style: Style.Light });
  } catch {}
  try {
    const { SplashScreen } = await import("@capacitor/splash-screen");
    await SplashScreen.hide({ fadeOutDuration: 250 });
  } catch {}
}

/** Ask once for a store rating, after the 5th good answer, in the phone app only. The OS decides whether to show it. */
export async function maybeAskRating() {
  if (!IS_NATIVE) return;
  try {
    const n = Number(localStorage.getItem("karunai_app_answers") || "0") + 1;
    localStorage.setItem("karunai_app_answers", String(n));
    if (n !== 5 || localStorage.getItem("karunai_app_rated")) return;
    localStorage.setItem("karunai_app_rated", "1");
    const { InAppReview } = await import("@capacitor-community/in-app-review");
    setTimeout(() => InAppReview.requestReview().catch(() => {}), 2500);
  } catch {}
}

/** Which app sends a report: shown to the team on Settings → KarunAI. */
export function appLabel(app = "karunai"): string {
  if (!IS_NATIVE) return app + "-web";
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  return /android/i.test(ua) ? app + "-android" : app + "-ios";
}
