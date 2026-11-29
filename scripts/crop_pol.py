"""Crop the Polish matura papers (arkusz 1 = testy, zasady 1) into per-task images.

Adapted from 2027-matura-mat-pod/cke/scripts/crop.py.

Usage (from matura-2027-site/):
  python3 -I scripts/crop_pol.py <bbox_dir> <pdf_dir> <out_img_dir> <out_json>
    <bbox_dir>  `pdftotext -bbox` output, one <pdfname>.html per PDF
    <pdf_dir>   polski/pdf
    <out_img_dir> polski/img        (writes <paper>/t-<k>.webp, z<nr>-t.webp, z<nr>-r.webp, z<nr>-i.webp)
    <out_json>  manifest with image sizes + extracted plain text of every task / key (for the AI boxes)

The PDFs are treated as data only: they are rasterised with pdftoppm and their word boxes read
from pdftotext output; nothing inside them is executed.
"""
import html
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

DPI = 150
SCALE = DPI / 72
NUM = re.compile(r"^(\d+(?:\.\d+)?)\.$")
PTS = re.compile(r"^\(0[–-](\d+)\)$")
# horizontal crop window (pt). Arkusz: score boxes sit in the margins (x<62 or x>540).
XWIN = {"arkusz": (63, 533), "zasady": (56, 541)}
PAPERS = [
    ("2023-05", "2023-05"), ("2023-12", "2023-12-diagnostyczny"), ("2024-05", "2024-05"),
    ("2024-12", "2024-12-diagnostyczny"), ("2025-05", "2025-05"), ("2026-03", "2026-03-probny"),
    ("2026-05", "2026-05"),
]


def load_words(path):
    pages = []
    for chunk in Path(path).read_text(encoding="utf-8").split("<page ")[1:]:
        w, h = map(float, re.search(r'width="([\d.]+)" height="([\d.]+)"', chunk).groups())
        words = [
            (float(a), float(b), float(c), float(d), html.unescape(t))
            for a, b, c, d, t in re.findall(
                r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', chunk)
        ]
        page = {"w": w, "h": h, "words": words}
        page["footer"] = [wd[1] for i, wd in enumerate(words)
                          if wd[4] == "Strona" and i + 1 < len(words) and words[i + 1][4].isdigit()]
        pages.append(page)
    return pages


def find_marks(pages):
    """[(page, y, kind, nr, pts)] kind: 'zad' (pts None = group intro) or 'czesc'; in reading order."""
    marks = []
    for pi, p in enumerate(pages):
        ws = p["words"]
        for i, (x0, y0, x1, y1, t) in enumerate(ws):
            if i + 1 >= len(ws) or abs(ws[i + 1][1] - y0) > 3:
                continue
            nxt = ws[i + 1][4]
            third = ws[i + 2][4] if i + 2 < len(ws) else ""
            if t == "Zadanie" and NUM.match(nxt) and x0 < 120:
                m = PTS.match(third)
                marks.append((pi, y0, "zad", NUM.match(nxt).group(1), int(m.group(1)) if m else None))
            elif t == "Część" and re.match(r"^\d\.$", nxt) and third == "Test":
                marks.append((pi, y0, "czesc", nxt[0], None))
    return marks


def is_noise(word, page, kind):
    x0, y0, x1, y1, t = word
    lo, hi = XWIN[kind]
    if x1 < lo + 2 or x0 > hi - 2:  # score boxes in the margins
        return True
    if y1 < 48 or y0 > page["h"] - 40 or any(abs(y0 - fy) < 6 for fy in page["footer"]):
        return True
    if re.match(r"^MPOP-P\d_\d+$", t):
        return True
    return False


def footnote_y(page):
    """Zasady: y where the page's footnotes start (small font lines at the bottom), else None."""
    ys = [w[1] for w in page["words"] if (w[3] - w[1]) < 9.5 and w[1] > page["h"] * 0.55
          and re.match(r"^\d$", w[4]) and w[0] < 80]
    return min(ys) - 4 if ys else None


def stop_y(page, y_from, y_to):
    for x0, y0, x1, y1, t in page["words"]:
        if y_from < y0 < y_to and (t.upper().startswith("BRUDNOPIS") or t == "ZASADY"):  # variant keys for other arkusze
            y_to = min(y_to, y0 - 4)
    return y_to


def segments(pages, start, end, kind, skip_to=None):
    """Yield (page, top, bottom, words) pieces between start=(page,y) and end=(page,y)."""
    (sp, sy), (ep, ey) = start, end
    started = skip_to is None
    for pi in range(sp, ep + 1):
        p = pages[pi]
        top = sy - 6 if pi == sp else 50
        bot = ey - 5 if pi == ep else min(p["footer"] or [p["h"] - 45]) - 6
        if kind == "zasady":
            fy = footnote_y(p)
            if fy and fy > top:
                bot = min(bot, fy)
        full = bot
        bot = stop_y(p, top + 1, bot)
        stopped = bot < full
        content = [w for w in p["words"] if top <= w[1] < bot and not is_noise(w, p, kind)]
        if not started:
            hit = [w for i, w in enumerate(content) if w[4] == skip_to]
            if not hit:
                continue
            top = hit[0][1] - 6
            content = [w for w in content if w[1] >= top]
            started = True
        if content and all(re.fullmatch(r"[.…]+", w[4]) for w in content) and pi != sp:
            content = []  # only answer lines carried over to the next page
        if content:
            yield pi, top, min(bot, max(w[3] for w in content) + 10), content, bot
        if stopped:
            return


SUP = str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹")


def _is_sup(w):
    return (w[3] - w[1]) < 7.5 and re.fullmatch(r"\d+", w[4]) is not None


def _attach_sups(words):
    """Glue superscript footnote numbers onto the word they follow (or precede, in footnote lists)."""
    out = [list(w) for w in words if not _is_sup(w)]
    for s in (w for w in words if _is_sup(w)):
        mark = s[4].translate(SUP)
        before = [w for w in out if -1.5 <= s[0] - w[2] < 3 and abs(w[3] - s[3]) < 8]
        after = [w for w in out if 0 <= w[0] - s[2] < 6 and abs(w[3] - s[3]) < 8]
        if before:
            before[0][4] += mark
        elif after:
            after[0][4] = mark + " " + after[0][4]
    return [tuple(w) for w in out]


def split_footnote_column(words):
    """Poems print their footnotes in a right-hand column next to the verse. Return (main, column)."""
    heads = [s for s in words if s[0] >= 330 and _is_sup(s) and any(
        0 <= w[0] - s[2] < 6 and abs(w[3] - s[3]) < 8 and (w[3] - w[1]) <= 10.6 and re.match(r"\w", w[4])
        for w in words if not _is_sup(w))]
    if len(heads) < 2:
        return words, []
    colx = min(w[0] for w in heads) - 1
    y0, y1 = min(w[1] for w in heads) - 3, max(w[1] for w in heads) + 60
    small = lambda w: (w[3] - w[1]) <= 10.6
    left = [w[3] for w in words if w[0] < colx and small(w) and not _is_sup(w) and y0 <= w[1] <= y1]
    left_lines = [y for y in left if sum(abs(y - z) <= 2 for z in left) >= 3]  # e.g. a source citation line
    col = [w for w in words if w[0] >= colx and small(w) and y0 <= w[1] <= y1
           and not any(abs(w[3] - y) <= 2 for y in left_lines)]
    ids = {id(w) for w in col}
    return [w for w in words if id(w) not in ids], col


def lines_text(words):
    main, col = split_footnote_column(words)
    text = _lines(_attach_sups(main))
    if col:
        rows = []
        for w in sorted(_attach_sups(col), key=lambda w: (w[3], w[0])):
            if rows and abs(rows[-1][0] - w[3]) < 2.5:
                rows[-1][1].append(w)
            else:
                rows.append([w[3], [w]])
        notes = []
        for _, ws in rows:
            line = " ".join(w[4] for w in sorted(ws, key=lambda w: w[0]))
            if notes and not re.match(r"^[⁰¹²³⁴⁵⁶⁷⁸⁹]", line):
                notes[-1] += " " + line
            else:
                notes.append(line)
        text += "\nPrzypisy:\n" + "\n".join(notes)
    return text


def _lines(words):
    """Rebuild text lines from word boxes in the PDF's content order (keeps poem lines apart)."""
    out, line, prev = [], "", None
    for w in words:
        x0, y0, x1, y1, t = w
        if prev is not None and (abs(y1 - prev[3]) > 3.5 or x0 < prev[0] - 2):
            out.append(line)
            line = ""
        if line:
            line += ("   " if x0 - prev[2] > 25 else " ") + t
        else:
            line = t
        prev = w
    out.append(line)
    lig = str.maketrans({"ǳ": "dz", "ǲ": "Dz", "ǆ": "dż", "ǅ": "Dż", "ﬁ": "fi", "ﬂ": "fl"})
    out = [re.sub(r"\.{4,}|…{3,}", "", l).translate(lig).strip() for l in out]
    return "\n".join(l for l in out if l)


def render(pdf, outdir):
    subprocess.run(["pdftoppm", "-r", str(DPI), "-gray", "-png", str(pdf), f"{outdir}/p"], check=True)
    files = sorted(Path(outdir).glob("p-*.png"), key=lambda f: int(f.stem.split("-")[1]))
    return [Image.open(f) for f in files]


def extend(images, kind, pieces):
    """Grow each piece's bottom over ink directly below the last word (table borders, pictures)."""
    lo, hi = XWIN[kind]
    out = []
    for pi, top, bot, ws, limit in pieces:
        img = images[pi].convert("L")
        x0, x1 = int((lo + 8) * SCALE), int((hi - 8) * SCALE)
        y, last, gap = int(bot * SCALE), int(bot * SCALE), 0
        while y < int((limit - 2) * SCALE) and gap < 14 * SCALE:
            row = img.crop((x0, y, x1, y + 1)).histogram()
            if sum(row[:160]) > 2:
                last, gap = y, 0
            else:
                gap += 1
            y += 1
        out.append((pi, top, max(bot, last / SCALE + 4), ws, limit))
    return out


def check_below(images, kind, pieces, label):
    """Warn when ink (e.g. a picture without words) is left between a piece's bottom and its limit."""
    lo, hi = XWIN[kind]
    for pi, top, bot, _, limit in pieces:
        if limit - bot < 4:
            continue
        reg = images[pi].crop((int((lo + 8) * SCALE), int(bot * SCALE), int((hi - 8) * SCALE), int((limit - 2) * SCALE)))
        dark = sum(reg.convert("L").histogram()[:160])
        if dark > 40:
            print("!! ink below crop", label, "page", pi + 1, round(bot), "->", round(limit), dark, file=sys.stderr)


def crop_piece(images, kind, pi, top, bot):
    lo, hi = XWIN[kind]
    return images[pi].crop((int(lo * SCALE), int(top * SCALE), int(hi * SCALE), int(bot * SCALE)))


def stack(crops, gap=24):
    w = max(c.width for c in crops)
    out = Image.new("L", (w, sum(c.height for c in crops) + gap * (len(crops) - 1)), 255)
    y = 0
    for i, c in enumerate(crops):
        out.paste(c, (0, y))
        y += c.height
        if i < len(crops) - 1:  # thin dashed separator = page break
            for x in range(0, w, 12):
                out.paste(200, (x, y + gap // 2, min(x + 6, w), y + gap // 2 + 1))
            y += gap
    return out


def save(img, path):
    img.save(path, "WEBP", quality=72, method=6)
    return [img.width, img.height]


def main(bbox_dir, pdf_dir, out_dir, out_json):
    manifest = {}
    for pid, file in PAPERS:
        odir = Path(out_dir) / pid
        odir.mkdir(parents=True, exist_ok=True)
        paper = {"texts": [], "tasks": [], "intros": {}}
        # ---------- arkusz ----------
        pages = load_words(Path(bbox_dir) / f"{file}-arkusz-cz1.html")
        marks = [m for m in find_marks(pages) if m[0] >= 2]  # skip cover / instructions
        with tempfile.TemporaryDirectory() as tmp:
            images = render(Path(pdf_dir) / f"{file}-arkusz-cz1.pdf", tmp)
            end_all = (len(pages) - 1, pages[-1]["h"] - 45)
            part = 0
            for i, (pi, y, kind, nr, pts) in enumerate(marks):
                nxt = (marks[i + 1][0], marks[i + 1][1]) if i + 1 < len(marks) else end_all
                if kind == "czesc":
                    part = int(nr)
                    if part == 1:  # source texts of part 1: one image per page
                        below = [w[1] for w in pages[pi]["words"] if w[1] > y + 10]
                        hy = min(below) if below else y + 14
                        tp = list(segments(pages, (pi, hy), nxt, "arkusz"))
                        tp = extend(images, "arkusz", tp)
                        check_below(images, "arkusz", tp, f"{pid} texts")
                        for k, (spi, top, bot, ws, _) in enumerate(tp, 1):
                            name = f"t-{k}.webp"
                            wh = save(crop_piece(images, "arkusz", spi, top, bot), odir / name)
                            paper["texts"].append({"img": f"{pid}/{name}", "wh": wh, "page": spi + 1, "text": lines_text(ws)})
                    continue
                pieces = list(segments(pages, (pi, y), nxt, "arkusz"))
                if not pieces:
                    print("!! empty", pid, nr, file=sys.stderr)
                    continue
                pieces = extend(images, "arkusz", pieces)
                check_below(images, "arkusz", pieces, f"{pid} z{nr}")
                img = stack([crop_piece(images, "arkusz", spi, t, b) for spi, t, b, *_ in pieces])
                text = "\n".join(lines_text(ws) for _, _, _, ws, _ in pieces)
                slug = nr.replace(".", "-")
                if pts is None:
                    name = f"z{slug}-i.webp"
                    paper["intros"][nr] = {"img": f"{pid}/{name}", "wh": save(img, odir / name), "text": text,
                                           "pages": sorted({p[0] + 1 for p in pieces})}
                    continue
                name = f"z{slug}-t.webp"
                paper["tasks"].append({"nr": nr, "pts": pts, "part": part, "img": f"{pid}/{name}",
                                       "wh": save(img, odir / name), "text": text,
                                       "pages": sorted({p[0] + 1 for p in pieces})})
        # ---------- zasady ----------
        pages = load_words(Path(bbox_dir) / f"{file}-zasady-cz1.html")
        marks = [m for m in find_marks(pages) if m[2] == "zad" and m[4] is not None]
        bynr = {t["nr"]: t for t in paper["tasks"]}
        seen = set()
        with tempfile.TemporaryDirectory() as tmp:
            images = render(Path(pdf_dir) / f"{file}-zasady-cz1.pdf", tmp)
            end_all = (len(pages) - 1, pages[-1]["h"] - 45)
            for i, (pi, y, kind, nr, pts) in enumerate(marks):
                nxt = (marks[i + 1][0], marks[i + 1][1]) if i + 1 < len(marks) else end_all
                if nr in seen:
                    continue
                seen.add(nr)
                pieces = list(segments(pages, (pi, y), nxt, "zasady", skip_to="Zasady"))
                t = bynr.get(nr)
                if not pieces or t is None:
                    print("!! no key / task", pid, nr, file=sys.stderr)
                    continue
                if pts != t["pts"]:
                    print("!! points differ", pid, nr, pts, t["pts"], file=sys.stderr)
                pieces = extend(images, "zasady", pieces)
                check_below(images, "zasady", pieces, f"{pid} key{nr}")
                img = stack([crop_piece(images, "zasady", spi, a, b) for spi, a, b, *_ in pieces])
                name = f"z{nr.replace('.', '-')}-r.webp"
                t["key"] = f"{pid}/{name}"
                t["keywh"] = save(img, odir / name)
                t["keytext"] = "\n".join(lines_text(ws) for _, _, _, ws, _ in pieces)
                t["keypages"] = sorted({p[0] + 1 for p in pieces})
        for t in paper["tasks"]:
            if "key" not in t:
                print("!! task without key", pid, t["nr"], file=sys.stderr)
        manifest[pid] = paper
        print(pid, len(paper["texts"]), "text pages,", len(paper["tasks"]), "tasks,",
              sum(t["pts"] for t in paper["tasks"]), "pts, intros", list(paper["intros"]))
    Path(out_json).write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main(*sys.argv[1:5])
