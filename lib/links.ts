import type { Key } from "./i18n";

// Every outside link in one place; pages that exist in several languages are `url.*` in /locales, with all the texts. All pages are on the existing website;
// the app holds no payment or sign-up code of its own.
export const SITE = "https://sanmarkkamlife.org";
// Ideas and mistakes: Google Form "Pocket Sanmarkkam feedback" in the organisation's Drive (answers in its Responses tab).
export const FEEDBACK_URL = "https://docs.google.com/forms/d/e/1FAIpQLScedqjrdGIZo0vwwYohr8Vwxbd_gg5lS19qrqC5RssyLLd51w/viewform";

export const support: { id: string; url: Key; icon: string; primary?: boolean }[] = [
  { id: "donate", url: "url.donate", icon: "heart", primary: true }, // the app opens the Donorbox form itself
  { id: "member", url: "url.join", icon: "people" },
  { id: "volunteer", url: "url.volunteer", icon: "hands" },
  { id: "represent", url: "url.represent", icon: "globe" },
];

export const resources: { group: Key; items: ({ emoji: string; id: string } & ({ url: Key } | { href: string }))[] }[] = [
  {
    group: "resources.learn",
    items: [
      { emoji: "ௐ", id: "tamilearn", url: "url.tamilearn" },
      { emoji: "🚀", id: "start", url: "url.start" },
      { emoji: "✍️", id: "articles", url: "url.articles" },
      { emoji: "📚", id: "books", url: "url.books" },
    ],
  },
  {
    group: "resources.live",
    items: [
      { emoji: "🛍️", id: "emporium", url: "url.emporium" },
      { emoji: "👨‍👩‍👧‍👦", id: "community", url: "url.community" },
      { emoji: "🗓️", id: "events", url: "url.events" },
      { emoji: "🛣️", id: "journey", url: "url.journey" },
    ],
  },
  {
    group: "resources.follow",
    items: [
      { emoji: "▶️", id: "youtube", href: "https://www.youtube.com/@SanmarkkamLife/" },
      { emoji: "📸", id: "instagram", href: "https://www.instagram.com/sanmarkkam_life/" },
      { emoji: "🎵", id: "tiktok", href: "https://www.tiktok.com/@sanmarkkam_life" },
      { emoji: "💬", id: "whatsapp", href: "https://chat.whatsapp.com/FHclF4fOvdh5pEC4kchkBl" },
      { emoji: "✈️", id: "telegram", href: "https://t.me/+ebI29y5AFSliZTI8" },
      { emoji: "🌐", id: "website", url: "url.website" },
    ],
  },
];

// Chants and songs: existing recordings on YouTube, used with the singers' permission
// (user's decision, 22 Nov 2026: no new voice recordings). embed:false = the uploader
// does not allow playing on other sites, so the app opens YouTube instead.
export type Chant = { title: string; by: string; youtube: string; start?: number; minutes: number; embed: boolean; at?: string };
export const chantSections: { id: "mahamantra" | "agaval" | "songs"; tamil: string; items: Chant[] }[] = [
  {
    id: "mahamantra",
    tamil: "அருட்பெருஞ்ஜோதி மகாமந்திரம்",
    items: [
      { title: "Arutperunjothi Mahamandhiram", by: "Shravan Kalai", youtube: "CEMq9LntDgg", minutes: 63, embed: true },
      { title: "Supreme Grace Light Mantra", by: "Siva Premananda", youtube: "DMcxrJk8gtk", minutes: 60, embed: true },
    ],
  },
  {
    id: "agaval",
    tamil: "அருட்பெருஞ்ஜோதி அகவல்",
    items: [{ title: "Arutperunjothi Agaval", by: "Prabhakar (Phoenix Melodies)", youtube: "DsorJcmefO0", start: 1087, minutes: 113, embed: true, at: "18:07" }],
  },
  {
    id: "songs",
    tamil: "திருவருட்பா பாடல்கள்",
    items: [{ title: "Gnana Sariyai (Sixth Thirumurai)", by: "Shravan Kalai", youtube: "PEO1MzIPxh0", start: 1228, minutes: 38, embed: false, at: "20:28" }],
  },
];

const up = (path: string) =>`${SITE}/wp-content/uploads/${path}`;

// Audiobooks already published on the website (ElevenLabs masters, web copies).
// Only approved editions; the file each book page plays today.
export const audiobooks: { book: string; title: string; note?: Key; src: string }[] = [
  { book: "agaval", title: "The Hymn of the Vast Grace-Light (Arutperunjothi Agaval)", src: up("2026/11/Arutperunjothi-Agaval-audiobook-1.0.mp3") },
  { book: "book-2", title: "Songs of Grace, Book II (Irandaam Thirumurai)", src: up("2026/11/Songs-of-Grace-Book-II-audiobook-1.0.mp3") },
  { book: "book-3", title: "Songs of Grace, Book III (Moondraam Thirumurai)", src: up("2026/10/Songs-of-Grace-Book-III-audiobook-1.0.mp3") },
  { book: "book-4", title: "Songs of Grace, Book IV (Naangaam Thirumurai)", src: up("2026/11/Songs-of-Grace-Book-IV-audiobook-1.0.mp3") },
  { book: "vinnappangal", title: "The True Petitions (Vinnappangal)", src: up("2026/10/The-True-Petitions-Vinnappangal-audiobook.mp3") },
  { book: "perupadesam", title: "The Great Teaching (Perupadesam)", src: up("2026/11/The-Great-Teaching-Perupadesam-audiobook.mp3") },
  { book: "upadesa-kurippugal", title: "Notes of Teaching (Upadesa Kurippugal)", src: up("2026/11/Notes-of-Teaching-Upadesa-Kurippugal-audiobook.mp3") },
  { book: "jeeva-karunya-ozhukkam", title: "Compassionate Discipline Towards Living Beings (Jeeva Karunya Ozhukkam)", src: up("2026/11/Jeeva-Karunya-Ozhukkam-Compassionate-Discipline-audiobook-1.2.mp3") },
  { book: "vyakhyanangal", title: "The Major Philosophical Commentaries (Vyakhyanangal)", src: up("2026/10/Major-Philosophical-Commentaries-audiobook-edition-1.0.mp3") },
  { book: "siru-vyakhyanangal", title: "Classical Expositions and Minor Commentaries (Siru Vyakhyanangal)", src: up("2026/11/Classical-Expositions-and-Minor-Commentaries-audiobook.mp3") },
  { book: "thirumugangal", title: "The Sacred Letters of Vallalar (Thirumugangal)", src: up("2026/11/The-Sacred-Letters-of-Vallalar-audiobook.mp3") },
  { book: "azhaippugal", title: "Invitations, Announcements and Sacred Directives (Azhaippugal, Arivippugal, Kattalaigal)", src: up("2026/11/Invitations-Announcements-and-Sacred-Directives-audiobook.mp3") },
  { book: "personal-conduct", title: "Personal Conduct and Daily Discipline (Nithya Karma Vidhi)", src: up("2026/11/Nithya-Karma-Vidhi-Vallalars-Rules-for-Daily-Practice-audiobook.mp3") },
  { book: "manu-murai", title: "The Justice of King Manu (Manu Murai Kanda Vasagam)", src: up("2026/10/The-Justice-of-King-Manu-audiobook.mp3") },
  { book: "maruthuva", title: "The Medical and Herbal Writings of Vallalar (Maruthuva Paguthi)", note: "audio.maruthuvaNote", src: up("2026/11/The-Medical-and-Herbal-Writings-of-Vallalar-audiobook.mp3") },
];
