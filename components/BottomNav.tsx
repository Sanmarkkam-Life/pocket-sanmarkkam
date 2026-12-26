"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";
import { type Key, useI18n } from "@/lib/i18n";

const tabs: { href: string; label: Key; icon: string; match: (p: string) => boolean }[] = [
  { href: "/", label: "nav.home", icon: "home", match: (p: string) => p === "/" },
  { href: "/books", label: "nav.books", icon: "book", match: (p: string) => ["/books", "/book", "/read", "/intro", "/glossary", "/search", "/bookmarks"].some((x) => p.startsWith(x)) },
  { href: "/karunai", label: "nav.karunai", icon: "flame", match: (p: string) => p.startsWith("/karunai") },
  { href: "/audio", label: "nav.audio", icon: "audio", match: (p: string) => p.startsWith("/audio") },
  { href: "/resources", label: "nav.resources", icon: "links", match: (p: string) => p.startsWith("/resources") },
  { href: "/support", label: "nav.support", icon: "heart", match: (p: string) => p.startsWith("/support") },
  { href: "/feedback", label: "nav.feedback", icon: "chat", match: (p: string) => p.startsWith("/feedback") },
];

export default function BottomNav() {
  const { t: text } = useI18n();
  // The Android app loads pages as /read.html (see androidPathFix in app/layout.tsx).
  const path = (usePathname() || "/").replace(/\.html$/, "") || "/";
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 backdrop-blur" style={{ paddingBottom: "env(safe-area-inset-bottom)" }} aria-label={text("nav.main")}>
      <ul className="mx-auto flex max-w-2xl">
        {tabs.map((t) => {
          const active = t.match(path);
          return (
            <li key={t.href} className="min-w-0 flex-1">
              <Link href={t.href} className={`flex flex-col items-center gap-0.5 px-0.5 py-2 text-[0.6rem] leading-tight font-semibold no-underline ${active ? "text-gold" : "text-muted"}`} aria-current={active ? "page" : undefined}>
                <Icon name={t.icon} className="h-[22px] w-[22px]" filled={active && (t.icon === "heart" || t.icon === "flame")} />
                {text(t.label)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
