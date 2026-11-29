"""Build angielski/data/exams-data.js: per paper – tasks (points, crops), closed-item keys with options, transcripts.

Usage (from the site root):
    python3 -I scripts/build_ang_exams.py <bbox_dir> <layout_dir>
  <bbox_dir>:   `pdftotext -bbox`   output  <paper>-arkusz.html, <paper>-zasady.html
  <layout_dir>: `pdftotext -layout` output  <paper>-arkusz.txt,  <paper>-transkrypcja.txt
Needs angielski/img/crops.json from scripts/crop_ang.py.

Keys: the closed-item tables of the zasady oceniania – the row label "N.M." in the left column and the
answer letter(s) on the same line in the right-hand column(s); the first column = arkusz version A (the
published PDF; checked against the transcripts for every two-version paper). Every key was additionally
compared with a `-layout` text parse and with rendered images of the key tables.
"""
import html
import json
import re
import sys
from pathlib import Path

SPEAKER = re.compile(r"^(Man|Woman|Nick|Interviewer):\s")
LET = re.compile(r"^[A-HFT]$")
PAPERS = ["pp-2022-03-pokazowy", "pp-2023-05", "pp-2023-12-diagnostyczny", "pp-2024-05", "pp-2024-12-diagnostyczny",
          "pp-2025-05", "pp-2026-03-probny", "pp-2026-05", "pr-2023-05", "pr-2024-05", "pr-2024-12-diagnostyczny",
          "pr-2025-05", "pr-2026-05"]


def words_by_page(path):
    out = []
    for chunk in Path(path).read_text(encoding="utf-8").split("<page ")[1:]:
        out.append([(float(a), float(b), float(c), float(d), html.unescape(t)) for a, b, c, d, t in re.findall(
            r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', chunk)])
    return out


def keys_from_zasady(path):
    keys = {}
    for ws in words_by_page(path):
        for x0, y0, x1, y1, t in ws:
            if x0 < 130 and re.match(r"^\d+\.\d+\.$", t):
                yc = (y0 + y1) / 2
                row = sorted(w for w in ws if w[0] > 400 and abs((w[1] + w[3]) / 2 - yc) < 4 and LET.match(w[4]))
                if row:
                    keys.setdefault(t[:-1], row[0][4])  # version A column
    return keys


def points(path):
    pts = {}
    for ws in words_by_page(path):
        for i, w in enumerate(ws[:-2]):
            if w[4] == "Zadanie" and re.match(r"^\d+\.$", ws[i + 1][4]) and re.match(r"^\(0–\d+\)$", ws[i + 2][4]):
                pts[int(ws[i + 1][4][:-1])] = int(ws[i + 2][4][3:-1])
    return pts


def options_for(paper, layout_txt, keys):
    """Per closed item: list of answer options, from the task instructions in the arkusz."""
    parts = re.split(r"\n\s*Zadanie (\d+)\. \(0", layout_txt)
    regions = {int(parts[i]): re.sub(r"\s+", " ", parts[i + 1]) for i in range(1, len(parts), 2)}
    letters = lambda a, b: [chr(c) for c in range(ord(a), ord(b) + 1)]
    opts = {}
    tf_tasks = {int(i.split(".")[0]) for i, k in keys.items() if k == "T"}
    for item, k in keys.items():
        t, n = map(int, item.split("."))
        r = regions[t]
        kind = "c"
        if t in tf_tasks:
            o, kind = ["T", "F"], "tf"
        elif paper.startswith("pr") and t == 1:  # "W zadaniach 1.1. i 1.2. zakreśl jedną z liter: A, B albo C."
            o = letters("A", "C") if n <= 2 else letters("A", "D")
        else:
            m = re.search(r"\(([A-H])[–-]([A-H])\)|liter:? ((?:[A-H], )*[A-H]) albo ([A-H])", r)
            if not m:
                raise SystemExit(f"no options for {paper} {item}")
            o = letters(m.group(1), m.group(2)) if m.group(1) else m.group(3).split(", ") + [m.group(4)]
            kind = "m" if m.group(1) and t != 9 else "c"  # "(A–F)" = matching; PP zad. 9 "opcji (A–C)" is multiple choice
        if k not in o:
            raise SystemExit(f"key {k} not in options {o}: {paper} {item}")
        opts[item] = ("".join(o), kind)
    return opts


def transcripts(txt):
    """{task: html} from the transcript text, one paragraph per block, short labels in bold."""
    txt = txt.replace("\f", "\n")
    parts = re.split(r"\n\s*Zadanie (\d+)\.\s*\n", "\n" + txt)
    out = {}
    for i in range(1, len(parts), 2):
        paras, cur = [], []
        for line in parts[i + 1].splitlines():
            s = line.strip()
            if re.match(r"^Strona \d+ z \d+$", s):
                continue
            if not s:
                if cur:
                    paras.append(cur)
                    cur = []
                continue
            if cur and SPEAKER.match(s):  # dialogue: one paragraph per turn
                paras.append(cur)
                cur = []
            cur.append(s)
        if cur:
            paras.append(cur)
        h = []
        for p in paras:
            # a block may start with a label line ("One", "Text two", "Tekst 1.") – split it off
            while p and len(p) > 1 and re.match(r"^(One|Two|Three|Four|Five|Six|Text \w+|Tekst \d\.?.*|Extract \w+)$", p[0]) and len(p[0]) < 40:
                h.append(f"<p class=\"tl\"><b>{html.escape(p[0])}</b></p>")
                p = p[1:]
            text = " ".join(p)
            if text.startswith(("Na podstawie", "Tekst własny")) or (len(p) == 1 and len(text) < 90 and text.startswith("Na podstawie")):
                h.append(f"<p class=\"src\">{html.escape(text)}</p>")
            elif len(p) == 1 and len(text) < 40 and not text.endswith((".", "?", "!", "”")):
                h.append(f"<p class=\"tl\"><b>{html.escape(text)}</b></p>")
            else:
                # inline "Na podstawie:" at the end of a block
                m = re.search(r"\s(Na podstawie: .*|Tekst własny.*)$", text)
                src = ""
                if m:
                    src = f"<p class=\"src\">{html.escape(m.group(1))}</p>"
                    text = text[:m.start()]
                text = re.sub(r"^((?:Man|Woman|Nick|Interviewer):)\s+", r"<b>\1</b> ", html.escape(text))
                h.append(f"<p>{text}</p>{src}")
        out[int(parts[i])] = "".join(h)
    return out


def main(bbox_dir, layout_dir):
    B, L = Path(bbox_dir), Path(layout_dir)
    crops = json.loads(Path("angielski/img/crops.json").read_text())
    data = {}
    for paper in PAPERS:
        keys = keys_from_zasady(B / f"{paper}-zasady.html")
        lay = (L / f"{paper}-arkusz.txt").read_text(encoding="utf-8")
        opts = options_for(paper, lay, keys)
        pts = points(B / f"{paper}-arkusz.html")
        tr = transcripts((L / f"{paper}-transkrypcja.txt").read_text(encoding="utf-8"))
        tasks = []
        for nr in sorted(pts):
            c = crops[paper][str(nr)]
            items = sorted((k for k in keys if int(k.split(".")[0]) == nr), key=lambda s: int(s.split(".")[1]))
            t = {"nr": nr, "pts": pts[nr], "t": c["t"], "r": c.get("r")}
            if items:
                t["closed"] = [[k, keys[k], *opts[k]] for k in items]
            if nr in tr:
                t["tr"] = tr[nr]
            tasks.append(t)
        data[paper] = tasks
        print(paper, len(tasks), "tasks,", len(keys), "closed keys,", sum(p for p in pts.values()), "pts, transcripts", sorted(tr))
    js = ("/* Arkusze CKE (angielski) rozbite na zadania – wygenerowane przez scripts/build_ang_exams.py.\n"
          " * closed: [nr, klucz (wersja A), opcje, rodzaj m=dobieranie c=wybór tf=prawda/fałsz]; t/r: wymiary obrazków img/<arkusz>/z<N>.png i z<N>-r.png; tr: transkrypcja. */\n"
          "window.ANG_EXAMS = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
    Path("angielski/data/exams-data.js").write_text(js, encoding="utf-8")


if __name__ == "__main__":
    main(*sys.argv[1:])
