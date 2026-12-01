// The phone app (App Store) and the website share this code. NEXT_PUBLIC_NATIVE is set only
// by the static export for Capacitor (next.config.mjs). Capacitor plugins are loaded on demand,
// so the website never downloads them.

export const IS_NATIVE = process.env.NEXT_PUBLIC_NATIVE === "1";

/** The public address of the app, used in shared links (inside the phone app the origin is capacitor://localhost). */
export const PUBLIC_URL = "https://pocket-sanmarkkam.vercel.app";

export function shareBase(): string {
  if (IS_NATIVE || typeof window === "undefined") return PUBLIC_URL;
  return window.location.origin;
}

/** Open a web page outside the app (Safari). Used for giving in the phone app. */
export function openExternal(url: string) {
  window.open(url, "_blank", "noopener");
}

/** Native share sheet in the phone app. Returns false when not native or it failed for another reason than cancel. */
export async function nativeShare(title: string, text: string, url: string): Promise<"shared" | "cancelled" | "unavailable"> {
  if (!IS_NATIVE) return "unavailable";
  try {
    const { Share } = await import("@capacitor/share");
    await Share.share({ title, text, url, dialogTitle: title });
    return "shared";
  } catch (e) {
    const msg = String((e as Error)?.message ?? e).toLowerCase();
    return msg.includes("cancel") ? "cancelled" : "unavailable";
  }
}

/** Status bar follows the light/dark theme; splash hides once the first screen is ready. */
export async function nativeStartup(dark: boolean) {
  if (!IS_NATIVE) return;
  try {
    const { StatusBar, Style } = await import("@capacitor/status-bar");
    await StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light });
  } catch {}
  try {
    const { SplashScreen } = await import("@capacitor/splash-screen");
    await SplashScreen.hide({ fadeOutDuration: 250 });
  } catch {}
}
