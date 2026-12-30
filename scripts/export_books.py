"""Export the PUBLISHED books in ..\\04 Publications into one clean data file per book.

    py -X utf8 scripts\\export_books.py            # export every book in scripts\\books.json
    py -X utf8 scripts\\export_books.py book-3     # export one book
    py -X utf8 scripts\\export_books.py --lang it --allow-review
                                                  # the translated books in scripts\\books.it.json
    --pubs <folder>   where 04 Publications is, when it is not beside this folder or on I:

Reads each book's finished Word file (read only: nothing in 04 Publications is
ever changed) and writes, inside this folder:

    public/data/books/<id>.json   the whole book: introductions, works, sections,
                                  passages (number, Tamil lines, transliteration,
                                  translation, commentary), tables, glossary
    public/data/catalog.json      the list of books with counts and edition
    public/data/daily.json        short passages for the verse of the day
    public/data/search.json       compact text of every passage, for search
    scripts/export-report.md      what was exported, and anything odd to check

Only the Python standard library is used, so nothing has to be installed.
A book is refused if its edition line is missing, below 1.0, or says Review
Draft, or if its file name says DRAFT (unless books.json explains why with
"allowDraftName"). Books marked "pending" in books.json are skipped.

With --lang the same parser reads the translated books, with the words of that language
(TRADUZIONE, COMMENTO...) from books.<lang>.json, and writes public/data/<lang>/ in the same
shape. A passage has the same id in every language: that is checked against public/data by the
Tamil text, and every difference is listed in scripts/export-report.<lang>.md. Only there,
--allow-review also takes a review edition (0.9); our own books are never exported below 1.0.
"""
import argparse
import html
import json
import re
import sys
import zipfile
from datetime import date
from difflib import SequenceMatcher, ndiff
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
PUBS = next((p for p in (ROOT.parent / "04 Publications",
                         Path(r"I:\My Drive\Sanmarkkam Life International\04 Publications")) if p.exists()),
            ROOT.parent / "04 Publications")
OUT = ROOT / "public" / "data"
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"

TAMIL = re.compile(r"[஀-௿]")
LATIN = re.compile(r"[A-Za-zÀ-ɏḀ-ỿ]")


class Words:
    """What the headings and labels are called in the books of one language ("words" in books.<lang>.json)."""

    def __init__(self, w=None):
        self.own = w is None  # our own books
        w = w or {"translation": "TRANSLATION", "commentary": "COMMENTARY", "note": "EDITOR'S NOTE|NOTE",
                  "edition": "Edition", "review": "review draft", "skip": "DISCLAIMER|ABOUT THE AUTHOR|CONTENTS",
                  "end": "ABOUT SANMARKKAM LIFE", "glossary": "GLOSSARY", "introduction": "INTRODUCTION",
                  "context": "NOTE ON CONTEXT", "part": "PART [IVXLC]+", "songs": "SONGS OF GRACE", "book": "BOOK",
                  "notTranslit": "Editor|Note|To |From "}
        self.label = re.compile(rf"^\s*({w['translation']}|{w['commentary']}|{w['note']})\s*[–—-]\s*", re.I)
        self.translation, self.commentary = w["translation"], w["commentary"]
        self.edition = re.compile(rf"{w['edition']} (\d+)\.(\d+)(?: \([^)]*\))?,\s*(\w+) (\d{{4}})")
        self.review = w["review"].lower()
        self.months = w.get("months")
        self.skip = re.compile(rf"^({w['skip']})$", re.I)
        self.end = re.compile(rf"^{w['end']}", re.I)
        self.glossary = re.compile(rf"^{w['glossary']}$", re.I)
        self.introduction = w["introduction"]
        self.context = w["context"]
        self.part = re.compile(w["part"], re.I)
        self.songs, self.book = re.compile(rf"{w['songs']}$", re.I), re.compile(rf"{w['book']} [IVX]+$", re.I)
        self.songs_title = f"{w['songsTitle']}, {w['book'].capitalize()}" if "songsTitle" in w else "Songs of Grace, Book"
        self.not_translit = re.compile(rf"^({w['notTranslit']})")
        self.reader_note = re.compile(rf"^\[?({w['note']})\s*[:–—-]", re.I)


WORDS = Words()
MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
SMALL = {"a", "an", "and", "as", "at", "but", "by", "for", "from", "in", "into", "of", "on", "or", "the", "to", "with", "without", "not", "nor", "so", "yet", "upon"}


# ---------- reading the Word file ----------

def para_style(p):
    st = p.find(f"{W}pPr/{W}pStyle")
    return st.get(f"{W}val") if st is not None else ""


def run_flags(r):
    rp = r.find(f"{W}rPr")
    if rp is None:
        return False, False

    def on(tag):
        el = rp.find(W + tag)
        return el is not None and el.get(f"{W}val") not in ("0", "false")

    return on("i"), on("b")


def para_runs(p):
    """[(text, italic, bold)] for a paragraph, tabs and breaks as spaces."""
    runs = []
    for r in p.iter(f"{W}r"):
        parts = []
        for ch in r:
            if ch.tag == f"{W}t":
                parts.append(ch.text or "")
            elif ch.tag in (f"{W}tab", f"{W}br"):
                parts.append(" ")
        t = "".join(parts)
        if t:
            it, b = run_flags(r)
            runs.append((t, it, b))
    return runs


def plain(runs):
    return re.sub(r"\s+", " ", "".join(t for t, _, _ in runs)).strip()


def to_html(runs, strip_label=False):
    """Escape text and keep italics as <i>. Bold is dropped (only labels use it)."""
    out, open_i = [], False
    text_runs = list(runs)
    if strip_label:
        # drop the "TRANSLATION – " label, which may span several runs
        joined = "".join(t for t, _, _ in text_runs)
        m = WORDS.label.match(joined)
        cut = m.end() if m else 0
        trimmed = []
        for t, i, b in text_runs:
            if cut >= len(t):
                cut -= len(t)
                continue
            trimmed.append((t[cut:], i, b))
            cut = 0
        text_runs = trimmed
    for t, i, _ in text_runs:
        if i and not open_i:
            out.append("<i>")
            open_i = True
        elif not i and open_i:
            if t.strip() == "":  # keep a space inside the italic span
                out.append(html.escape(t))
                continue
            out.append("</i>")
            open_i = False
        out.append(html.escape(t))
    if open_i:
        out.append("</i>")
    s = re.sub(r"\s+", " ", "".join(out)).strip()
    s = s.replace("<i></i>", "").replace("<i> </i>", " ")
    return s


def is_tamil_para(text):
    t, l = len(TAMIL.findall(text)), len(LATIN.findall(text))
    return t > 0 and t >= 2 * l


def all_italic(runs):
    visible = [(t, i) for t, i, _ in runs if t.strip()]
    return bool(visible) and all(i for _, i in visible)


def all_bold(runs):
    visible = [(t, b) for t, _, b in runs if t.strip()]
    return bool(visible) and all(b for _, b in visible)


def body_items(doc):
    """Top-level paragraphs and tables, in order."""
    body = doc.find(f"{W}body")
    for el in body:
        if el.tag == f"{W}p":
            yield ("p", el)
        elif el.tag == f"{W}tbl":
            yield ("tbl", el)
        elif el.tag == f"{W}sdt":  # content controls (e.g. a table of contents)
            for p in el.iter(f"{W}p"):
                yield ("p", p)


def opens_passage(items, i):
    """Does the next passage begin after paragraph i, with nothing but plain paragraphs between them?"""
    for kind, el in items[i + 1:]:
        if kind == "tbl" or para_style(el).startswith("Heading"):
            return False
        runs = para_runs(el)
        text = plain(runs)
        if not text:
            continue
        if WORDS.label.match(text):
            return False
        if is_tamil_para(text) or (re.fullmatch(r"\d{1,4}[a-z]?\.?", text) and all_bold(runs)):
            return True
    return False


# the letters only a transliteration has (á, è, ñ and the like are in translations too)
ROMAN_TAMIL = re.compile(r"[āīūēōṅṭṇṉṟḷḻṛṣśḍḥṃ]", re.I)


def unlabelled_translations(book):
    """Tamil and translation line by line, without the label TRANSLATION (King Manu, "What Sin Have I Done?"):
    the italic line under each Tamil line was taken for a transliteration. The passage keeps its place and id."""
    for work in book.works:
        for section in work["sections"]:
            for p in section["blocks"]:
                if p["type"] == "passage" and not p["translation"] and not p["commentary"] \
                        and len(p["translit"]) == len(p["tamil"]) > 1 \
                        and sum(bool(ROMAN_TAMIL.search(x)) for x in p["translit"]) * 4 < len(p["translit"]):
                    p["translation"], p["translit"] = p["translit"], []


def table_rows(tbl):
    rows = []
    for tr in tbl.iter(f"{W}tr"):
        cells = []
        for tc in tr.findall(f"{W}tc"):
            paras = [to_html(para_runs(p)) for p in tc.iter(f"{W}p")]
            cells.append("<br>".join(x for x in paras if x))
        rows.append(cells)
    return rows


# ---------- titles ----------

class Casing:
    """Gives a heading printed in capitals its normal letters, for languages that do not write Titles Like This.

    First as the book's web page writes the same heading; else word by word, as the book's own text writes them.
    """

    def __init__(self, page, doc):
        key = self.key
        self.page = {}
        if page:
            for t in re.findall(r">([^<>]+)<", page.read_text(encoding="utf-8")):
                t = re.sub(r"\s+", " ", html.unescape(t)).strip()
                t = re.sub(r"^\d+\.\s*|\s*\($", "", t)
                if t and len(t) < 250 and t != t.upper():
                    self.page.setdefault(key(t), t)
        seen = {}
        for p in doc.iter(f"{W}p"):
            t = plain(para_runs(p))
            if t != t.upper():
                for m in re.finditer(r"(?<=[^\W\d_][ '’])[^\W\d_]+", t):  # not the first word of a sentence
                    if len(m[0]) == 1 or m[0] != m[0].upper():
                        forms = seen.setdefault(m[0].lower(), {})
                        forms[m[0]] = forms.get(m[0], 0) + 1
        self.words = {w: max(f, key=f.get) for w, f in seen.items()}
        self.guessed = []  # headings the web page does not have

    @staticmethod
    def key(t):
        return re.sub(r"\s+", " ", t.replace("’", "'")).strip().upper()

    def __call__(self, s):
        if self.key(s) in self.page:
            return self.page[self.key(s)]
        m = re.match(r"([^(]+)( \([^)]*[\u0B80-\u0BFF][^)]*\).*)$", s)  # NAME (Tamil name)
        if m:
            return self(m[1]) + m[2]
        out = re.sub(r"[^\W\d_]+", lambda m: self.words.get(m[0].lower(), m[0].lower()), s)
        out = re.sub(r"[^\W\d_]", lambda m: m[0].upper(), out, count=1)
        self.guessed.append(out)
        return out


CASING = None


def title_case(s):
    if not s or s != s.upper():
        return s
    if CASING:
        return CASING(s)
    words = s.lower().split(" ")
    out = []
    for i, w in enumerate(words):
        if i and w in SMALL and not out[-1].endswith((":", "–", "-")):
            out.append(w)
        else:
            out.append(re.sub(r"^([\"'“‘(]?)(\w)", lambda m: m.group(1) + m.group(2).upper(), w))
    s = " ".join(out)
    # keep roman numerals upper case
    return re.sub(r"\b(i{1,3}|iv|v|vi{0,3}|ix|x)\b", lambda m: m.group(1).upper(), s, flags=re.I)


def split_heading(text):
    """'001. THE TITLE - Translit - தமிழ்' -> number, title, translit, tamil."""
    text = text.replace("–", "-").strip()
    text = re.sub(rf"\s*-\s*{WORDS.introduction}\s*$", "", text, flags=re.I)
    parts = [x.strip() for x in re.split(r"\s+-\s+", text) if x.strip()]
    # Tamil in brackets inside an English part: "4. DWELLING IN IGNORANCE (அஞ்ஞானத்திற் பயின்று)"
    bracketed = []
    for i, x in enumerate(parts):
        m = re.search(r"\s*\(([^)]*[஀-௿][^)]*)\)\s*$", x)
        if m and LATIN.search(x[: m.start()]):
            bracketed.append(m.group(1).strip())
            parts[i] = x[: m.start()].strip()
    # "PART I - TITLE" and "SONGS OF GRACE - BOOK III" belong together
    if len(parts) > 1 and WORDS.part.fullmatch(parts[0]):
        part = title_case(parts[0]) if WORDS.own else re.sub(r"\b[ivxlc]+$", lambda m: m[0].upper(), parts[0].capitalize())
        parts[0:2] = [f"{part}: {title_case(parts[1])}"]
    elif len(parts) > 1 and WORDS.songs.match(parts[0]) and WORDS.book.match(parts[1]):
        parts[0:2] = [f"{WORDS.songs_title} {parts[1].split()[-1].upper()}"]
    tamil = " ".join([x for x in parts if TAMIL.search(x)] + bracketed)
    rest = [x for x in parts if not TAMIL.search(x)]
    number = ""
    if rest:
        m = re.match(r"^(\d+)\.\s*(.*)$", rest[0])
        if m:
            number, rest[0] = m.group(1), m.group(2)
    title = title_case(rest[0]) if rest else ""
    translit = " - ".join(rest[1:] if WORDS.own else [title_case(x) for x in rest[1:]])
    return number, title, translit, tamil


# ---------- the parser ----------

class Book:
    def __init__(self, meta):
        self.meta = meta
        self.intro = []      # [{title, paras:[html]}]
        self.works = []      # [{title, translit, tamil, sections:[...]}]
        self.glossary = []
        self.edition = None
        self.warnings = []


def parse(meta, path):
    doc = ET.fromstring(zipfile.ZipFile(path).read("word/document.xml"))
    book = Book(meta)

    state = "front"        # front | essay | work | glossary | end
    essay = None
    work = None
    section = None
    passage = None
    field = None           # where follow-on plain paragraphs go: translation | commentary | None

    def new_section(title_html, raw):
        nonlocal section, passage, field
        number, title, translit, tamil = split_heading(raw)
        section = {"id": str(len(work["sections"]) + 1), "number": number, "title": title or raw,
                   "translit": translit, "tamil": tamil, "blocks": []}
        work["sections"].append(section)
        passage, field = None, None

    def ensure_section():
        if section is None:
            new_section("", "")

    def new_passage(number=""):
        nonlocal passage, field
        ensure_section()
        if passage is not None and passage["note"] and not (passage["tamil"] or passage["translit"]
                                                            or passage["translation"] or passage["commentary"]):
            # an editor's note waiting for its verse: keep it on this passage
            passage["n"] = passage["n"] or number
            field = None
            return
        passage = {"n": number, "note": [], "tamil": [], "translit": [], "translation": [], "commentary": []}
        section["blocks"].append({"type": "passage", **passage})
        passage = section["blocks"][-1]
        field = None

    items = list(body_items(doc))
    for at, (kind, el) in enumerate(items):
        if state == "end":
            break
        if kind == "tbl":
            if state == "work":
                ensure_section()
                section["blocks"].append({"type": "table", "rows": table_rows(el)})
                passage, field = None, None
            continue

        p = el
        style = para_style(p)
        runs = para_runs(p)
        text = plain(runs)
        if not book.edition:
            m = WORDS.edition.search(text)
            if m:
                month = m.group(3)
                if WORDS.months:  # the data always says "Edition 0.9, December 2026"; the app writes it in its language
                    month = MONTHS[WORDS.months.index(month.lower())]
                book.edition = {"major": int(m.group(1)), "minor": int(m.group(2)), "date": f"{month} {m.group(4)}",
                                "line": text, "reviewDraft": WORDS.review in text.lower()}
        if style.startswith("TOC"):
            continue

        if style == "Heading1":
            if not text:
                continue
            if WORDS.end.match(text):
                state = "end"
                continue
            if WORDS.glossary.match(text):
                state = "glossary"
                continue
            if WORDS.skip.match(text):
                state = "front"
                continue
            number, title, translit, tamil = split_heading(text)
            is_intro = bool(re.search(rf"{WORDS.introduction}\s*$|{WORDS.context}", text, re.I))
            if is_intro:
                word = WORDS.introduction.capitalize()
                label = word if text.strip().upper() == WORDS.introduction else title_case(text.split(" - ")[0]) if WORDS.context in text.upper() else f"{word}: {title}"
                essay = {"title": label, "paras": []}
                book.intro.append(essay)
                state = "essay"
            else:
                work = {"id": str(len(book.works) + 1), "title": title or text, "translit": translit,
                        "tamil": tamil, "sections": []}
                book.works.append(work)
                section, passage, field = None, None, None
                state = "work"
            continue

        if state == "front":
            continue

        if state == "glossary":
            if not text:
                continue
            m = re.match(r"^(.+?)\s*\(([^)]*[஀-௿][^)]*)\)\s*[:–—-]\s*(.+)$", text)
            if m:
                book.glossary.append({"term": m.group(1).strip(), "tamil": m.group(2).strip(), "def": m.group(3).strip()})
            else:
                m = re.match(r"^(.+?)\s*[:–—]\s+(.+)$", text)
                if m and len(m.group(1)) < 60:
                    book.glossary.append({"term": m.group(1).strip(), "tamil": "", "def": m.group(2).strip()})
                elif book.glossary:
                    book.glossary[-1]["def"] += " " + text
            continue

        if state == "essay":
            if style == "Heading2" and text:
                essay["paras"].append(f"<h3>{html.escape(title_case(text))}</h3>")
            elif text:
                essay["paras"].append(to_html(runs))
            continue

        # ----- state == "work" -----
        if style == "Heading2":
            if text:
                new_section(text, text)
            continue
        if style.startswith("Heading"):  # Heading3+ inside a section
            if text:
                ensure_section()
                section["blocks"].append({"type": "heading", "html": html.escape(title_case(text))})
                passage, field = None, None
            continue
        if not text:
            continue

        # a verse number on its own line, in bold
        if re.fullmatch(r"\d{1,4}[a-z]?\.?", text) and all_bold(runs):
            new_passage(text.rstrip("."))
            continue

        # a note for the reader belongs to the passage after it, so that a link to the passage shows it too; between
        # two passages it would otherwise end up in the commentary before it, and be hidden with it
        if (passage is None or passage["translation"] or passage["commentary"]) \
                and WORDS.reader_note.match(text) and opens_passage(items, at):
            new_passage()
            passage["note"].append(to_html(runs))
            continue

        label = WORDS.label.match(text)
        if label:
            if passage is None:
                new_passage()
            kind_ = label.group(1).upper()
            body = to_html(runs, strip_label=True)
            if kind_ == WORDS.translation:
                field = "translation"
            elif kind_ == WORDS.commentary:
                field = "commentary"
            else:
                passage["note"].append(body)
                field = None
                continue
            if body:
                passage[field].append(body)
            continue

        if is_tamil_para(text):
            # Tamil starts a passage, or adds a line to the one being built
            if passage is None or passage["translation"] or passage["commentary"]:
                new_passage()
            passage["tamil"].append(html.escape(text))
            field = None
            continue

        if all_italic(runs) and passage is not None and passage["tamil"] and not passage["translation"] \
                and not passage["commentary"] and len(passage["translit"]) < len(passage["tamil"]) \
                and not WORDS.not_translit.match(text):
            passage["translit"].append(html.escape(text))
            continue

        line = to_html(runs)
        if style == "ListParagraph":
            line = "• " + line

        if field and passage is not None:
            passage[field].append(line)
            continue

        if all_italic(runs) and (passage is None or passage["translation"] or passage["commentary"]):
            # an editor's note or a letter's heading: belongs to the next passage
            new_passage()
            passage["note"].append(line)
            continue
        if passage is not None and not passage["translation"] and not passage["commentary"]:
            if passage["tamil"] and not passage["translit"] and text[0] in "\"“«":
                # his words quoted in an introduction: Tamil, then the translation in quotation marks, no label
                passage["translation"].append(line)
                passage, field = None, None
                continue
            passage["note"].append(line)
            continue

        ensure_section()
        section["blocks"].append({"type": "para", "html": line})
        passage, field = None, None

    unlabelled_translations(book)
    return book


# ---------- checks, output ----------

def check(book, path, allow_review=False):
    errs = []
    name = path.name
    if "DRAFT" in name.upper() and not book.meta.get("allowDraftName"):
        errs.append(f"file name says DRAFT: {name}")
    ed = book.edition
    if not ed:
        errs.append("no edition line found")
    elif (ed["major"] < 1 or ed["reviewDraft"]) and not allow_review:
        errs.append(f"not a published edition: {ed['line']}")
    return errs


def clean_work(book):
    """Drop empty sections and empty fields; number passages without a number."""
    stats = {"passages": 0, "noTranslation": 0, "noCommentary": 0, "noTamil": 0, "tables": 0}
    for work in book.works:
        work["sections"] = [s for s in work["sections"] if s["blocks"]]
        for s in work["sections"]:
            k = 0
            for b in s["blocks"]:
                if b["type"] == "table":
                    stats["tables"] += 1
                if b["type"] != "passage":
                    continue
                k += 1
                stats["passages"] += 1
                if not b["n"]:
                    b["n"] = ""
                b["id"] = f"{work['id']}.{s['id']}.{k}"
                if not b["translation"]:
                    stats["noTranslation"] += 1
                if not b["commentary"]:
                    stats["noCommentary"] += 1
                if not b["tamil"]:
                    stats["noTamil"] += 1
                for f in ("note", "translation", "commentary"):
                    if not b[f]:
                        del b[f]
                if not b["translit"]:
                    del b["translit"]
    book.works = [w for w in book.works if w["sections"]]
    return stats


TAG = re.compile(r"<[^>]+>")

# The verse of the day is read with no context, so skip passages that lean on what came before
# ("But he…", "This is why…") or that are only a date, an address or a signature.
LEANS = re.compile(r"^(but|and|so|or|nor|yet|then|thus|therefore|hence|for|this|that|these|those|such|he|she|it|they|them|his|her|its|their|here|there|again|also|likewise|the same|in the same way|as for|o friend|my friend|to |from |dear |chiranjeevi)", re.I)


def stands_alone(text):
    t = text.strip().lstrip("“\"'(")
    if LEANS.match(t) or re.search(r"(18|19)\d\d|the above|as said", t):
        return False
    return t[:1].isupper() and t.rstrip().endswith((".", "!", "?", "”", "’", "\""))


def strip(s):
    return html.unescape(TAG.sub("", s))


def write_json(path, data, **how):
    path.write_text(json.dumps(data, ensure_ascii=False, **(how or {"separators": (",", ":")})), encoding="utf-8")


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def passages(data):
    """{id: (section, passage)} of a book's data."""
    return {b["id"]: (s, b) for w in data["works"] for s in w["sections"] for b in s["blocks"] if b["type"] == "passage"}


def compare(ours, theirs):
    """Differences between a translated book and ours: (lines for the report, ids that now mean another passage)."""
    a, b = passages(ours), passages(theirs)
    out, moved = [], []
    for name, ids in (("only in our book", set(a) - set(b)), ("only in the translation", set(b) - set(a))):
        if ids:
            out.append(f"{name}: {', '.join(sorted(ids))}")
    letters = lambda p: "".join(TAMIL.findall(strip(" ".join(p["tamil"]))))
    for k in a:
        if k not in b:
            continue
        p, q = a[k][1], b[k][1]
        x, y = letters(p), letters(q)
        if x != y:
            same = SequenceMatcher(None, x, y, autojunk=False).ratio()
            lines = [d for d in ndiff(p["tamil"], q["tamil"]) if d[0] in "+-"]
            out.append(f"{k}: the Tamil differs ({same:.0%} the same; - ours, + the translation): {' / '.join(lines)[:400]}")
            if same < 0.6:
                moved.append(k)
        if p["n"] != q["n"]:
            out.append(f"{k}: verse number {p['n'] or 'none'} in our book, {q['n'] or 'none'} in the translation")
        for f in ("note", "translit", "translation", "commentary"):
            if len(p.get(f, [])) != len(q.get(f, [])):
                out.append(f"{k}: {f} has {len(p.get(f, []))} paragraph(s) in our book, {len(q.get(f, []))} in the translation")
    other = lambda d: {(w["id"], s["id"]): [x["type"] for x in s["blocks"] if x["type"] != "passage"] for w in d["works"] for s in w["sections"]}
    x, y = other(ours), other(theirs)
    for k in sorted(set(x) | set(y), key=lambda k: (int(k[0]), int(k[1]))):
        if x.get(k) != y.get(k):
            out.append(f"section {'.'.join(k)}: other blocks {x.get(k)} in our book, {y.get(k)} in the translation")
    for f in ("glossary", "intro"):
        if len(ours[f]) != len(theirs[f]):
            out.append(f"{f}: {len(ours[f])} entries in our book, {len(theirs[f])} in the translation")
    return out, moved


# Never the verse of the day: they need the book around them (recipes, conception, a list of names, an address).
NOT_FOR_THE_DAY = {
    ("upadesa-kurippugal", "1.32.2"),
    ("upadesa-kurippugal", "1.33.2"),
    ("upadesa-kurippugal", "1.14.4"),
    ("upadesa-kurippugal", "1.15.3"),
    ("upadesa-kurippugal", "1.17.9"),
    ("upadesa-kurippugal", "1.9.2"),
    ("personal-conduct", "4.11.1"),
    ("azhaippugal", "4.6.1"),
    ("azhaippugal", "11.9.1"),
}


def main():
    global WORDS, CASING
    ap = argparse.ArgumentParser(description="Word files of the books -> public/data (see the top of this file)")
    ap.add_argument("books", nargs="*", help="only these book ids (catalog, daily and search are then left alone)")
    ap.add_argument("--lang", help="translated books, listed in scripts/books.<lang>.json")
    ap.add_argument("--allow-review", action="store_true", help="also take a review edition (0.9); only with --lang")
    ap.add_argument("--pubs", type=Path, help="the 04 Publications folder")
    args = ap.parse_args()
    lang, only = args.lang, set(args.books)
    if args.allow_review and not lang:
        ap.error("--allow-review is only for translated books: ours are never exported below Edition 1.0")

    ours = read_json(ROOT / "scripts" / "books.json")
    manifest, pubs, out = ours, args.pubs or PUBS, OUT
    if lang:
        manifest = read_json(ROOT / "scripts" / f"books.{lang}.json")
        pubs, out = args.pubs or Path(manifest["folder"]), OUT / lang
        WORDS = Words(manifest["words"])
        order = [m["id"] for m in ours["books"]]
        base = {m["id"]: m for m in ours["books"]}
        manifest["books"] = sorted(({**{k: base[m["id"]][k] for k in ("collection", "tamilTitle", "romanTitle")}, **m}
                                    for m in manifest["books"]), key=lambda m: order.index(m["id"]))
    (out / "books").mkdir(parents=True, exist_ok=True)
    today = date.today().isoformat()
    catalog, daily, search, report, problems = [], [], [], [], []
    readable = {}  # every passage as it would stand in daily.json
    report.append(f"# Book export report{f' ({lang})' if lang else ''}, {today}\n")
    report.append(f"Source: `{pubs if lang else '..' + chr(92) + '04 Publications'}` (read only). Output: `public\\data\\{lang + chr(92) if lang else ''}`.\n")
    files = []  # written at the end, when every book is in order

    for meta in manifest["books"]:
        if only and meta["id"] not in only:
            continue
        if meta.get("pending"):
            report.append(f"- **{meta['title']}**: SKIPPED (pending: {meta['pending']})")
            continue
        path = pubs / meta["source"]
        if not path.exists():
            problems.append(f"- **{meta['title']}**: MISSING FILE `{meta['source']}`")
            continue
        if lang:
            page = next(iter(sorted((path.parent / "web").glob("*page.html"))), None)
            CASING = Casing(page, ET.fromstring(zipfile.ZipFile(path).read("word/document.xml")))
        book = parse(meta, path)
        errs = check(book, path, args.allow_review)
        if errs:
            problems.append(f"- **{meta['title']}**: REFUSED ({'; '.join(errs)})")
            continue
        stats = clean_work(book)
        data = {
            "id": meta["id"], "collection": meta["collection"], "title": meta["title"], "short": meta["short"],
            "tamilTitle": meta["tamilTitle"], "romanTitle": meta["romanTitle"], "page": meta["page"],
            "edition": f"Edition {book.edition['major']}.{book.edition['minor']}, {book.edition['date']}",
            "exported": today,
            "intro": book.intro, "works": book.works, "glossary": book.glossary,
        }
        if lang:
            data = {"lang": lang, **data}
        file = out / "books" / f"{meta['id']}.json"
        if file.exists():  # an unchanged book keeps its file as it is
            old = read_json(file)
            if {**old, "exported": today} == data:
                data["exported"] = old["exported"]
        files.append((file, data))

        toc = []
        for w in book.works:
            toc.append({"id": w["id"], "title": w["title"], "translit": w["translit"], "tamil": w["tamil"],
                        "sections": [{"id": s["id"], "number": s["number"], "title": s["title"], "translit": s["translit"], "tamil": s["tamil"],
                                      "count": sum(1 for b in s["blocks"] if b["type"] == "passage")} for s in w["sections"]]})
        catalog.append({k: data[k] for k in ("lang", "id", "collection", "title", "short", "tamilTitle", "romanTitle", "page", "edition") if k in data}
                       | {"passages": stats["passages"], "hasIntro": bool(book.intro), "glossary": len(book.glossary), "toc": toc})

        for w in book.works:
            for s in w["sections"]:
                for b in s["blocks"]:
                    if b["type"] != "passage":
                        continue
                    tr = strip(" ".join(b.get("translation", [])))
                    ref = f"{meta['short']}, {w['title'] if len(book.works) > 1 else ''}{' · ' if len(book.works) > 1 else ''}{s['title']}{(' ' + b['n']) if b['n'] else ''}"
                    search.append([meta["id"], b["id"], ref, tr, " ".join(strip(x) for x in b["tamil"])])
                    prose = meta["collection"] != "Thiru Arutpa"
                    first = b["id"].endswith(".1") and sum(1 for x in s["blocks"] if x["type"] == "passage") > 1
                    verse = {"book": meta["id"], "id": b["id"], "ref": ref, "tamil": b["tamil"],
                             "translit": b.get("translit", []), "translation": tr}
                    if lang:
                        verse = {"lang": lang, **verse}
                    if tr and b["tamil"]:
                        readable[(meta["id"], b["id"])] = verse
                    if ((meta["id"], b["id"]) not in NOT_FOR_THE_DAY and (b["tamil"] and (120 if prose else 60) <= len(tr) <= 420 and b.get("commentary")
                                and stands_alone(tr) and not (prose and first) and "[" not in tr
                                and not re.search(r"Tiruchitrambalam|Thiru Chitrambalam|Sivamayam|^Part |Commentary on", tr))):
                        daily.append(verse)

        report.append(f"- **{meta['title']}** ({data['edition']}): {len(book.works)} work(s), "
                      f"{sum(len(w['sections']) for w in book.works)} sections, {stats['passages']} passages, "
                      f"{stats['tables']} tables, {len(book.glossary)} glossary entries, {len(book.intro)} intro(s), "
                      f"{len(json.dumps(data, ensure_ascii=False, separators=(',', ':')).encode()) // 1024} KB. "
                      f"Without translation: {stats['noTranslation']}, without commentary: "
                      f"{stats['noCommentary']}, without Tamil: {stats['noTamil']}.")
        if lang:
            mine = read_json(OUT / "books" / f"{meta['id']}.json")
            lines, moved = compare(mine, data)
            report.append(f"  - Our book: {len(passages(mine))} passages ({mine['edition']}). " + ("Differences:" if lines else "Same passages, same Tamil."))
            report += [f"    - {x}" for x in lines]
            if CASING.guessed:
                report.append(f"    - capitals set word by word (not on the web page): {'; '.join(CASING.guessed)}")
            if moved:
                problems.append(f"- **{meta['title']}**: these ids would now open ANOTHER passage than in our book: "
                                f"{', '.join(moved[:20])}{' …' if len(moved) > 20 else ''}. A section or verse is missing or added in the Word file.")

    if problems:
        print("\n".join(report + ["", "NOTHING WAS WRITTEN:"] + problems))
        sys.exit(1)
    for file, data in files:
        write_json(file, data)
    if not only:
        write_json(out / "catalog.json", {"generated": today, "books": catalog}, indent=1)
        if lang:
            # the same passages on the same days as in our books; a book without a translation keeps our text
            spread = [readable.get((d["book"], d["id"]), d) for d in read_json(OUT / "daily.json")]
            done = {m["id"] for m in catalog}
            search += [r for r in read_json(OUT / "search.json") if r[0] not in done]
            left = [m["title"] for m in ours["books"] if m["id"] not in done]
            report.append(f"\nShown from our books, with a note: {', '.join(left) or 'none'}.")
        else:
            # an even spread across the books, so the verse of the day is not always from the longest one
            by_book = {}
            for d in daily:
                by_book.setdefault(d["book"], []).append(d)
            spread = []
            while any(by_book.values()):
                for k in list(by_book):
                    lst = by_book[k]
                    if lst:
                        step = max(1, len(lst) // 40)
                        spread.append(lst.pop(0))
                        del lst[:step - 1]
            # a new edition must not change which verse is shown on which day: the chosen ones keep their place
            old = out / "daily.json"
            chosen = [(d["book"], d["id"]) for d in read_json(old)] if old.exists() else []
            fit = {(d["book"], d["id"]) for d in daily}
            rest = [d for d in spread if (d["book"], d["id"]) not in set(chosen)]
            for k in chosen:
                if k not in fit:
                    report.append(f"\nVerse of the day {k[0]} {k[1]}: "
                                  + ("kept, but its new text no longer meets the rule (length, opening words)." if k in readable else "gone, replaced."))
            spread = [readable[k] if k in readable else rest.pop(0) for k in chosen] + rest
            spread = spread[:366]  # a year of days, balanced across the books
        write_json(out / "daily.json", spread)
        write_json(out / "search.json", search)
        report.append(f"\nVerse-of-the-day pool: {len(spread)} passages. Search index: {len(search)} passages, "
                      f"{(out / 'search.json').stat().st_size // 1024} KB.")
        if manifest.get("excluded"):
            report.append("\nLeft out on purpose (books.json \"excluded\"):")
            for k, v in manifest["excluded"].items():
                report.append(f"- {k}: {v}")
        (ROOT / "scripts" / f"export-report{'.' + lang if lang else ''}.md").write_text("\n".join(report) + "\n", encoding="utf-8")
    print("\n".join(report))
    if not lang:
        for f in sorted((ROOT / "scripts").glob("books.*.json")):
            code = f.name.split(".")[1]
            print(f"\nOur books changed? Then also: py -X utf8 scripts\\export_books.py --lang {code}   (see CLAUDE.md)")


if __name__ == "__main__":
    main()
