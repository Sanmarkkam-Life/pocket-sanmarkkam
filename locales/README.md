# One file per language

Every text of the app's screens is here. The books are not: their text comes from `public/data`.

**To add a language:** copy `it.json`, name the copy with the language code (`es.json`, `de.json`…), translate the values. Nothing else: the app finds the file by itself and shows it in Settings.

- `_name`: the language's name in that language, for the switch. `_locale`: for dates and numbers (`es-ES`).
- Keep what stands in `{curly brackets}` and the marks `<a>` and `</a>`.
- `.one` and `.other` are singular and plural. A language with more forms adds `.few`, `.many`…
- A missing key shows the text of `en.json`. So a file may start small.
- An empty text ("") in `en.json` means: not shown. `meaning.*` is the meaning of a book's printed title.
- `url.*`: the pages of the website in that language. `url.donorbox…`: the names of the Donorbox forms.
- Never name the language of our own texts ("in translation", not "in Italian"). Rules and fixed words: "00 Words and rules for every language" in the Scaling Kit.

`node scripts/check-locales.mjs` finds missing and unknown keys and lost `{…}`.

KarunAI's chat has its own texts (`lib/karunai-shared/i18n.ts`, copied from the KarunAI project, never edited here). It follows the choice made in the app; in a language it does not have, it shows its first one.
