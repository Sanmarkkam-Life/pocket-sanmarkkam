import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import { LanguageProvider } from "@/lib/i18n";
import { BooksProvider } from "@/lib/books";
import { langScript } from "@/lib/locales";
import { PrefsProvider, noFlashScript } from "@/lib/prefs";

// Android app only: Capacitor's local server answers /read with index.html (the home page). Before
// React starts, move to /read.html, which is the real page in the static export. iOS has its own
// router for this (ios/App/App/CapacitorView.swift); the website never runs this.
// Links inside the app do not need it (React changes the page without the server); a reload, a full page load
// (what Next does when it cannot fetch a page's data) and "back" after one do. No backslash in this text: a
// template literal drops it, and the script would not parse.
const androidPathFix = `(function(){var p=location.pathname;if(p.slice(-1)==='/')p=p.slice(0,-1);if(p&&p.indexOf('.')<0&&/Android/.test(navigator.userAgent))location.replace(p+'.html'+location.search+location.hash);})();`;

const nunito = localFont({ src: "./fonts/nunito-latin.woff2", weight: "400 800", variable: "--font-nunito", display: "swap" });
const notoSansTamil = localFont({ src: "./fonts/noto-sans-tamil.woff2", weight: "400 700", variable: "--font-tamil", display: "swap" });

const description =
  "Vallalar's Thiru Arutpa and prose writings in your pocket: the original Tamil, transliteration, translation and commentary. Free, offered by Sanmarkkam Life.";

export const metadata: Metadata = {
  title: { default: "Pocket Sanmarkkam", template: "%s · Pocket Sanmarkkam" },
  description,
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Sanmarkkam" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#faf6ec",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${nunito.variable} ${notoSansTamil.variable}`} suppressHydrationWarning>
      <head>
        {process.env.NEXT_PUBLIC_NATIVE === "1" && <script dangerouslySetInnerHTML={{ __html: androidPathFix }} />}
        <script dangerouslySetInnerHTML={{ __html: noFlashScript }} />
        <script dangerouslySetInnerHTML={{ __html: langScript }} />
      </head>
      <body>
        <LanguageProvider>
          <BooksProvider>
            <PrefsProvider>
              <div className="pb-nav">{children}</div>
              <BottomNav />
            </PrefsProvider>
          </BooksProvider>
        </LanguageProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
