# Pocket Sanmarkkam: handover notes for Claude

Last updated: 2026-11-28. Start here in every session about the app. The agreed plan is `PLAN.md` (phases, decisions); this file says how the code works and the rules.

## What it is
- A free phone app (Next.js 14 PWA, installs to the home screen) with Vallalar's **published** books: Tamil, transliteration, English translation, commentary. Plus verse of the day, audio, resources and support links.
- **Phase 1 is built** (reader, search, bookmarks, offline, settings, links). From Phase 2, KarunAI in the app and chants (YouTube) are done (22 Nov); Book VI added 28 Nov 2026 (three volumes). Phase 3 (app stores, languages) not started.
- Write "Vallalar (Ramalinga Adigal)". Never "Swamigal" in new text.
- Tone: as the org's voice: direct, warm, short. Donation asks are gentle, one place only (the Support tab and one footer line).

## Rules
1. **Only published books.** An approved Edition 1.0 or later, never a draft or Review Draft. The exporter refuses a book whose edition line is missing, below 1.0, or says Review Draft, or whose file name says DRAFT (unless `books.json` explains why in `allowDraftName`). The only exception is a translation exported with `--allow-review` (below). When unsure, ask the `04 Publications` session; don't guess.
2. **Never edit anything in `..\04 Publications`.** The exporter only reads the finished Word files there.
3. **No new deploy target, website page or menu change without the user's OK.** (Pushing fixes to the live app is fine once the user has reviewed them.)
4. `node_modules`, `.next` and `.env.local` never go on Drive. The app runs from a local copy (below).
5. Book text in the app is exactly the book's text. Fix errors in the book (publications session), then re-export; never hand-edit `public/data`.
6. Unpublished translations and seekers' data never go to `/free`.
7. **Never name the reading language in app or page text** (user, 22 Nov 2026): say "the translation", not "the English translation", so the same texts work when the app is translated into Italian and other languages.

## Where things are
- `scripts/books.json`: the list of books in the app, their source `.docx`, website page, and the books left out on purpose (with the reason). **Add a book here when it is approved.**
- `scripts/export_books.py`: reads each book's Word file and writes `public/data/books/<id>.json` (intro, works, sections, passages, tables, glossary), `catalog.json`, `daily.json` (366 verse-of-the-day passages, balanced across books), `search.json` (translation + Tamil of every passage). Standard library only. Writes `scripts/export-report.md` (counts and anything odd).
- `lib/links.ts`: chants and songs (`chantSections`: YouTube recordings, user's decision 22 Nov 2026: no new voice recordings for mantras; Shravan Kalai gave permission for his mantra; sections Maha Mantra, Arutperunjothi Agaval, Songs of Grace, several versions each, more links to come from the user; `embed:false` when the uploader blocks embedding, then the app opens YouTube), every outside link (donate, join, volunteer, represent, resources, socials) and the audiobook MP3 addresses on sanmarkkamlife.org.
- `lib/prefs.tsx`: settings (text size, theme, Tamil/transliteration/commentary switches) and bookmarks, in `localStorage` only (`pocket_settings_v1`, `pocket_bookmarks_v1`).
- `public/sw.js`: hand-written service worker. Pages network-first (one cached copy per page, whatever the query, so `/read` covers every book), `/data` cache-first with background refresh, code and icons cache-first. Bump `VERSION` when it changes.
- Routes: `/` home, `/books`, `/book?b=`, `/read?b=&w=&s=#p-<id>`, `/intro?b=`, `/glossary?b=`, `/search?q=&in=`, `/bookmarks`, `/audio`, `/resources`, `/support`, `/settings`. Query-string routes on purpose: a few static pages serve every book, which keeps offline simple.
- Icons: `public/icons/*` made from `public/brand/sanmarkkam-life.png` (300 px source; a sharper master would help).

## Languages (26 Dec 2026)
- **Every screen text is in `locales/<language>.json`, never in the code.** `en.json` is the source and the fallback; `it.json` is Italian. A new language needs only its file (see `locales/README.md`). Check with `node scripts/check-locales.mjs`.
- In a component: `const { t, tn, rich, date } = useI18n()` (`lib/i18n.tsx`). New text: add the key to `en.json` first, then to the other files.
- Choice in Settings (`components/LanguageChoice.tsx`), saved in `pocket_lang_v1`; the first time, the phone's language. The KarunAI chat (synced, never edited here) keeps its own key `karunai_app_lang`; `lib/i18n.tsx` keeps the two equal in both directions.
- The page never says which language a book is in; the elements with book text carry the right `lang`.

## Translated books (29 Dec 2026)
**After any correction of an Italian book, one command:**
```powershell
py -X utf8 scripts\export_books.py --lang it --allow-review
```
- It reads the Word files listed in `scripts/books.it.json` and writes `public/data/it/` (same files as `public/data/`). `--allow-review` lets edition 0.9 through; it works only together with `--lang`, so our own books can never go out below 1.0.
- **Every passage must have the same id as in our own books**, because bookmarks, links and "Continue reading" depend on it. The command compares the Tamil of every passage and lists each difference in `scripts/export-report.it.md`: read it. If an id would open another passage, or a file is missing, it writes nothing and says why.
- Our own books changed too? Run `py -X utf8 scripts\export_books.py` first, then the command above. Outside the Drive folder it finds `04 Publications` on `I:`; otherwise `--pubs <folder>`.
- Headings printed in capitals get their normal letters from the book's web page (`<book>\web\*page.html`), otherwise from the book's own text; the report lists the second kind.
- Perupadesam comes from `11 Scaling Kit\10 Test files\publish 0.9\` for now; see `sourceNote` in `books.it.json`.
- "Edizione 0.9" and "bozza di revisione" stand only on the web pages of the books, never in the app (user, 29 Dec 2026). The data keeps the edition; `editionLabel` returns nothing below 1.0.
- **A note for the reader before a passage** must be its own paragraph and begin with "Note:" or "Editor's note:" (Italian: "Nota:", "Nota del curatore:"), if a verse or section stands before it. Without that word the exporter cannot tell it from the end of the commentary. Directly under a section heading the word is not needed.
- A book without a translation (Maruthuva, no approved Italian edition) is shown from our own books with the note `book.notTranslated`. When it is approved, add it to `books.it.json`.
- **A new language:** `scripts/books.<code>.json` with its own words (copy the Italian one), the command with `--lang <code>`, and `locales/<code>.json`. No code change.
- In the code: pages take titles from `useBooks()` and texts from `useBook`, `useDaily`, `useSearchIndex` (`lib/books.tsx`), never from `lib/data.ts`. Only the reader's language is loaded; a missing translated file falls back to our own. The recordings on `/audio` belong to our own books and keep their titles.
- Pages of the website and the Donorbox forms differ per language: `url.*` in the language file.

## How to run
```powershell
py -X utf8 scripts\export_books.py    # refresh book data; translations: see "Translated books"
.\scripts\run-local.ps1               # dev, http://localhost:3001
.\scripts\run-local.ps1 build         # production build (must pass with no warnings)
.\scripts\run-local.ps1 start         # build + production server (service worker on)
```
- Run folder: `%USERPROFILE%\Dev\pocket-sanmarkkam-run`. Port 3001, so TamiLearn (3000) can run at the same time.
- Preview configs are in `.claude\launch.json` of this folder. When a session starts in the parent folder, `preview_start` picks the parent's config (TamiLearn) instead: start the server with the script, then `preview_start` with the URL.
- **The built-in browser pane cannot register service workers** ("unknown error fetching the script"). Test offline in Chrome (Claude in Chrome): it works there (checked 2026-11-22: server stopped, an unopened Book III chapter still loaded).
- First install lesson (2026-11-22): an interrupted `npm install` left a broken SWC binary and missing files. Fix: delete `node_modules` in the run folder and run the script again.

## KarunAI and giving (22 Nov 2026)
- `/karunai` (`app/karunai/page.tsx`, `lib/karunai.ts`) posts the conversation to the website's KarunAI (`admin-ajax.php?action=karunai_chat`, WPCode snippet 4362) as text/plain. The snippet allows the app's origin through `allowed_http_origins` (line added 22 Nov with the user's OK; Drive copy `14 KarunAI\karunai-server-snippet.php` updated, old copy `.2026-11-22-before-app-cors.php.bak`). **Only https://pocket-sanmarkkam.vercel.app is allowed**: localhost cannot test KarunAI, and a new domain must be added to that filter.
- Limits: the server's 60/hour per visitor and 500/day for everyone (shared with the website), plus 10 questions a day per phone in the app (same as the website page). Cost as the website: about 1.5 to 2 US cents a question.
- KarunAI's own book collection (managed in `14 KarunAI`) uses the published Edition 1.0 of Books V and VI, like the rest of Thiru Arutpa (checked 1 Dec 2026).
- Giving: `components/DonatePanel.tsx` + `lib/giving.ts`, ported from TamiLearn: Donorbox campaign `sanmarkkam-en-monthly` inside the app, `utm_source=pocket-sanmarkkam`. No payment code in the app.

## Smaller features (22 Nov 2026)
- Continue reading: `lib/lastRead.ts` (`pocket_last_read_v1`), saved by the reader, shown on Home.
- The flame button on each passage opens `/karunai?about=…` with the question pre-filled; the reader still taps Send.
- Feedback: Google Form "Pocket Sanmarkkam feedback" (organisation's Drive, created 22 Nov; 4 optional questions; answers in its Responses tab). Link `FEEDBACK_URL` in `lib/links.ts`; shown in Settings (own section) and the Home footer.
- Sanmarkkam Journey: `components/JourneyCard.tsx` on Home, only from the 3rd day the app is opened, × hides it for good (`pocket_journey_hidden_v1`); links the website sign-up /journey/ (Kit), so the app collects no email. Also in Resources.
- Chants offline: decided path is to ask Shravan Kalai for the original audio files and a written OK for app use, host them on the website like the audiobooks, then add "Save for offline". Do not rip audio from YouTube.

## Exporter notes (how the books are read)
- Heading 1 = a work (or an introduction if it ends in "INTRODUCTION" / is "A NOTE ON CONTEXT"); Heading 2 = a section; front matter (Disclaimer, About the Author, Contents) skipped; everything from "ABOUT SANMARKKAM LIFE" on skipped; GLOSSARY entries `term (தமிழ்): definition`.
- Inside a section: a bold number alone = verse number; Tamil paragraphs = Tamil lines; wholly italic after Tamil = transliteration; "TRANSLATION –" / "COMMENTARY –" start those layers and following plain paragraphs continue them; an italic paragraph before the Tamil = editor's note (kept with the next verse); tables kept as tables.
- Passages with Tamil only are metre headers (வேறு, கலிவெண்பா…): shown small and centred.
- Verse-of-the-day filter skips passages that lean on context ("But he…", dates, titles, a prose section's opening). It is automatic; a hand-picked list from the team would be better (`daily.json` has the same shape).

## State on 2026-11-22
- 16 books exported (6,342 passages): Agaval, Books I–V, Vinnappangal, Perupadesam, Upadesa Kurippugal, Jeeva Karunya Ozhukkam (1.3), Vyakhyanangal, Siru Vyakhyanangal, Thirumugangal, Azhaippugal, Maruthuva, Manu Murai Kanda Vasagam (user confirmed it approved on 2026-11-22; the book has translation only, no commentary).
- **28 Nov 2026:** all Thiru Arutpa and prose works published as Edition 1.0. Book VI added as three entries `book-6-1/2/3` (one per published volume, same web page /songs-of-grace-book-six/). Now 19 entries, 9,288 passages. Every other entry checked against `04 Publicationsnnouncement-all-works-complete-2026-11-28.md`: all point at the current 1.0 files (Maruthuva stays included; user, 28 Nov: with a clear not-medical-advice notice, `components/BookNotice.tsx`, shown on its book page, intro and reader).
- Left out: the single-file Book VI DRAFT (superseded by the volumes), the old Agaval and old Nithya Karma Vidhi files. **Personal Conduct and Daily Discipline: added 22 Nov 2026 (user confirmed Edition 1.0)**; earlier it was `pending`: its Word file says Edition 1.0 but the publications notes only record 0.9. The publications session (2026-11-22) says exclude it for now; it asked the user. Remove `pending` only once the book is approved, then re-export. The session also confirmed the rest of the list, including Vinnappangal's -DRAFT-named file (the approved 1.0 text) and JKO 1.3.
- **Live since 2026-11-22 (user's OK):** https://pocket-sanmarkkam.vercel.app . GitHub `Sanmarkkam-Life/pocket-sanmarkkam` (PUBLIC: keep PLAN.md, REVIEW-CHECKLIST.md, `.claude/` and `website/` out, see `.gitignore`). Vercel team `sanmarkkam-life`, project `pocket-sanmarkkam`, deploys `main` automatically. The Vercel connector here has no team grant (403): use Chrome for Vercel settings. First import needed an emailed code (the user enters it).
- **Website:** page 3442 https://sanmarkkamlife.org/mobile-app/ (the old "Coming soon" Mobile App page) now holds the Pocket Sanmarkkam page, edited in place via `%USERPROFILE%\ClaudeSetup\wordpress\wp_api.py`. Source: `website\mobile-app-3442-pocket-sanmarkkam.html`. Backup of the old content: `%USERPROFILE%\ClaudeSetupackups\mobile-app-page-3442-before-pocket-sanmarkkam-2026-11-22.html` (it had a Sanmarkkam Journey sign-up form). Menu "2026 Menu EN" (205): item 3444 under 📲 Apps renamed "🪔 Pocket Sanmarkkam". After menu or page edits, the user purges the Aerowave cache in the hosting panel. Italian menu/page not done.
- **To deploy a change:** edit here, `.\scripts
un-local.ps1 build`, commit, `git push` (Vercel builds in about 1 minute). Re-export books first if they changed.
- Not done: community test with 5 people (PLAN step 5). Italian: wait until the English app is finished (user, 22 Nov); no Italian menu or page for now. Chanted Agaval versions: waiting for the user's links.
- Review checklist for the user: `REVIEW-CHECKLIST.md`.

## App Store (iPhone app, started 1 Dec 2026)
- Capacitor 9 wraps a **static export** of the same code: `NATIVE_BUILD=1` → `output: 'export'` in `out/` (`next.config.mjs`); the Vercel build is unchanged. `.\scripts\run-local.ps1 native` builds it and runs `cap sync ios` in the run folder. The iOS project `ios/` is committed; `ios/App/App/public` is generated.
- `lib/native.ts`: `IS_NATIVE`, shared links always use https://pocket-sanmarkkam.vercel.app, native share sheet, status bar follows the theme, splash hides on start. No service worker in the app (books are already inside it).
- `ios/App/App/CapacitorView.swift` has `PocketRouter`: `/read` → `read.html` (Capacitor's default would serve the home page on a full load).
- Giving in the app opens Donorbox **in Safari** (Apple 3.2.2: only Apple-approved nonprofits may take donations inside an app).
- Bundle id `org.sanmarkkamlife.pocket`, iPhone only, display name "Sanmarkkam". Icon/splash made from the 512 maskable icon and the 300 px brand logo: a sharper master would help.
- Built and signed on **Codemagic** (`codemagic.yaml`, manual start, uploads to TestFlight). The App Store Connect API key lives only in Codemagic, never here. Store text: `APP-STORE-LISTING.md` (not in git).
- KarunAI in the app needs the website to allow `capacitor://localhost` (14 KarunAI session).
- **Android (1 Dec 2026):** Capacitor Android in `android/` (same package id). Android serves `index.html` for `/read`, so `app/layout.tsx` has `androidPathFix` (native build only) that moves to `/read.html` before React starts; `BottomNav` strips `.html`. Codemagic workflow `android-internal` builds a signed AAB and uploads to the Play **internal** track as a draft. Play listing and Data safety drafts: end of `APP-STORE-LISTING.md`.
- **Where the shared build accounts live** (TamiLearn and KarunAI app reuse them): Codemagic personal account of the Sanmarkkam-Life GitHub user (international@sanmarkkamlife.org), team id `6b0ee57a05ca5b1065fae573`, app `pocket-sanmarkkam` = `6b0ee6265b81dc10c0b38b15`. In Codemagic Team settings: integration "Sanmarkkam Life App Store Connect" (Apple key "Codemagic 2", App Manager); code signing identities: Apple Distribution certificate `sanmarkkam_distribution` (reusable by every iOS app of the team), profile `pocket_appstore` (each app needs its own App ID + App Store profile); Android keystore `pocket_upload_key` (each app gets its own); env group `google_play` with the Play service-account JSON (shared by all apps once the service account is invited to the Play Console). Apple: App Store Connect app "Pocket Sanmarkkam", Apple ID 6841538746; Free Apps Agreement active; EU DSA: non-trader.
- **First TestFlight build: 1 Dec 2026** (Codemagic build #4, commit a6298a4). Capacitor 9 needs Node 24 on Codemagic. Codemagic's free queue can wait hours before a build starts; that is normal, not an error. TestFlight internal group "Team" (international@sanmarkkamlife.org). Test info and review contact (Alex Calcagni) filled in. App Store screenshots: iPhone 6.3" slot needs 1206 × 2622 (`store-assets/`, made with Puppeteer at 402 × 874 × 3 from the local production server). Google Play: org sign-up waits on the payments-profile name change to "SANMARKKAM LIFE ASSOCIAZIONE DI PROMOZIONE SOCIALE" (D-U-N-S 302630969, submitted 1 Dec with the RUNTS document).
