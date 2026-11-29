"""Crop every task of the English CKE papers (arkusz) and its grading section (zasady) into PNGs.

Adapted from 2027-matura-mat-pod/cke/scripts/crop.py.

Usage (from the site root):
    python3 -I scripts/crop_ang.py <bbox_dir> angielski/pdf angielski/img
  <bbox_dir> holds `pdftotext -bbox` output named <paper>-arkusz.html / <paper>-zasady.html
  (PDFs are treated as data only: text positions + rendered pixels).
Writes angielski/img/<paper>/z<N>.png (task) and z<N>-r.png (grading key / rules),
plus angielski/img/crops.json  {paper: {N: {"t": [w, h], "r": [w, h]}}}.
"""
import html
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageOps

DPI = 130
SCALE = DPI / 72
NUM = re.compile(r"^(\d+)\.$")
PTS = re.compile(r"^\(0–\d+\)$")
SECTION_TITLES = {"Rozumienie ze słuchu", "Rozumienie tekstów pisanych", "Znajomość środków językowych",
                  "Wypowiedź pisemna"}
PAPERS = ["pp-2022-03-pokazowy", "pp-2023-05", "pp-2023-12-diagnostyczny", "pp-2024-05", "pp-2024-12-diagnostyczny",
          "pp-2025-05", "pp-2026-03-probny", "pp-2026-05", "pr-2023-05", "pr-2024-05", "pr-2024-12-diagnostyczny",
          "pr-2025-05", "pr-2026-05"]


def load_words(path):
    pages = []
    for chunk in Path(path).read_text(encoding="utf-8").split("<page ")[1:]:
        w, h = map(float, re.search(r'width="([\d.]+)" height="([\d.]+)"', chunk).groups())
        words = [(float(a), float(b), float(c), float(d), html.unescape(t)) for a, b, c, d, t in re.findall(
            r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', chunk)]
        foot = [wd[1] for i, wd in enumerate(words) if wd[4] == "Strona" and i + 1 < len(words) and words[i + 1][4].isdigit()]
        pages.append({"w": w, "h": h, "words": words, "foot": min(foot) if foot else h - 50})
    return pages


def lines_of(page):
    """Group words into text lines: [(y0, y1, text)]."""
    out = []
    for x0, y0, x1, y1, t in sorted(page["words"], key=lambda w: (round(w[1]), w[0])):
        if out and abs(out[-1][0] - y0) < 3:
            out[-1][2].append(t)
            out[-1][1] = max(out[-1][1], y1)
        else:
            out.append([y0, y1, [t]])
    return [(a, b, " ".join(c)) for a, b, c in out]


def find_heads(pages):
    """[(page, y, N, has_points)] for every top-level 'Zadanie N.' heading."""
    heads = []
    for pi, p in enumerate(pages):
        ws = p["words"]
        for i, (x0, y0, x1, y1, t) in enumerate(ws):
            if t != "Zadanie" or i + 1 >= len(ws) or x0 > 120:
                continue
            m = NUM.match(ws[i + 1][4])
            if not m or abs(ws[i + 1][1] - y0) > 3:
                continue
            has_pts = i + 2 < len(ws) and PTS.match(ws[i + 2][4]) is not None
            heads.append((pi, y0, int(m.group(1)), has_pts))
    return heads


def find_line(pages, start, pred):
    """First (page, y) at/after start=(page, y) whose line text satisfies pred."""
    sp, sy = start
    for pi in range(sp, len(pages)):
        for y0, y1, txt in lines_of(pages[pi]):
            if (pi > sp or y0 > sy + 2) and pred(txt):
                return pi, y0
    return None


def page_band(img, top, bot, x0, x1):
    """Trim [top, bot) (pixels) of a page image to rows that hold ink between x0 and x1."""
    region = ImageOps.invert(img.crop((x0, top, x1, bot)))
    bb = region.point(lambda v: 255 if v > 40 else 0).getbbox()
    if not bb:
        return None
    return top + max(0, bb[1] - 8), top + min(bot - top, bb[3] + 10)


def pieces_for(pages, images, start, end, x0, x1, word_bottom=False):
    (sp, sy), (ep, ey) = start, end
    out = []
    for pi in range(sp, ep + 1):
        p = pages[pi]
        top = sy - 8 if pi == sp else 50
        bot = ey - 4 if pi == ep else p["foot"] - 12
        if bot <= top + 4:
            continue
        if word_bottom:
            ws = [w for w in p["words"] if top <= w[1] < bot and not re.fullmatch(r"[.…_]+", w[4])]
            if not ws:
                continue
            bot = max(w[3] for w in ws) + 8
        band = page_band(images[pi], int(top * SCALE), int(bot * SCALE), int(x0 * SCALE), int(x1 * SCALE))
        if band:
            out.append(images[pi].crop((int(x0 * SCALE), band[0], int(x1 * SCALE), band[1])))
    return out


def stack(crops):
    if not crops:
        return None
    w = max(c.width for c in crops)
    gap = 14
    out = Image.new("L", (w, sum(c.height for c in crops) + gap * (len(crops) - 1)), 255)
    y = 0
    for c in crops:
        out.paste(c, (0, y))
        y += c.height + gap
    # trim white side margins (keep 10 px)
    bb = ImageOps.invert(out).point(lambda v: 255 if v > 40 else 0).getbbox()
    if bb:
        out = out.crop((max(0, bb[0] - 10), 0, min(out.width, bb[2] + 10), out.height))
    return out


def render(pdf, tmp):
    subprocess.run(["pdftoppm", "-r", str(DPI), "-gray", "-png", str(pdf), f"{tmp}/p"], check=True)
    files = sorted(Path(tmp).glob("p-*.png"), key=lambda f: int(f.stem.split("-")[1]))
    return [Image.open(f).convert("L") for f in files]


def save(img, path):
    img.quantize(colors=16, dither=Image.Dither.NONE).save(path, optimize=True)


def crop_paper(paper, bbox_dir, pdf_dir, out_dir):
    res = {}
    odir = Path(out_dir) / paper
    odir.mkdir(parents=True, exist_ok=True)
    last = 12 if paper.startswith("pp") else 10
    for kind in ("arkusz", "zasady"):
        pages = load_words(Path(bbox_dir) / f"{paper}-{kind}.html")
        heads = find_heads(pages)
        if kind == "arkusz":
            heads = [h for h in heads if h[3]]
        else:  # first occurrence of each task, except the writing task: its topic-specific (last) section
            first = {}
            for h in heads:
                if h[2] == last or h[2] not in first:
                    first[h[2]] = h
            heads = sorted(first.values(), key=lambda h: (h[0], h[1]))
        x0, x1 = (40, 555) if kind == "arkusz" else (40, 575)
        with tempfile.TemporaryDirectory() as tmp:
            images = render(Path(pdf_dir) / f"{paper}-{kind}.pdf", tmp)
            for i, (pi, y, nr, _) in enumerate(heads):
                if i + 1 < len(heads):
                    end = heads[i + 1][:2]
                else:
                    end = (len(pages) - 1, pages[-1]["foot"])
                word_bottom = False
                if kind == "arkusz" and nr == last:
                    # the writing task: keep its first page only (instructions + start of the text), no lined pages
                    end = (pi, pages[pi]["foot"])
                    word_bottom = True
                    cz = find_line(pages, (pi, y), lambda t: t.startswith("CZYSTOPIS") or t.startswith("BRUDNOPIS"))
                    if cz and cz[0] == pi and paper.startswith("pr"):
                        end = cz
                if kind == "arkusz":
                    stop = find_line(pages, (pi, y), lambda t: t.lower().startswith(("pusta strona", "brudnopis", "zadania egzaminacyjne")))
                    if stop and tuple(stop) < tuple(end):
                        end = stop
                if kind == "zasady":
                    if nr == last:
                        sp = find_line(pages, (pi, y), lambda t: t.startswith("Spójność i logika wypowiedzi"))
                        if sp:
                            end = sp
                    title = find_line(pages, (pi, y), lambda t: t.strip() in SECTION_TITLES)
                    if title and (title[0], title[1]) < tuple(end):
                        end = title
                crops = pieces_for(pages, images, (pi, y), end, x0, x1, word_bottom)
                img = stack(crops)
                if img is None:
                    print("EMPTY", paper, kind, nr)
                    continue
                suffix = "" if kind == "arkusz" else "-r"
                save(img, odir / f"z{nr}{suffix}.png")
                res.setdefault(str(nr), {})["t" if kind == "arkusz" else "r"] = [img.width, img.height]
    return res


def main(bbox_dir, pdf_dir, out_dir, *only):
    idx_path = Path(out_dir) / "crops.json"
    index = json.loads(idx_path.read_text()) if idx_path.exists() else {}
    for paper in PAPERS:
        if only and paper not in only:
            continue
        index[paper] = crop_paper(paper, bbox_dir, pdf_dir, out_dir)
        print(paper, len(index[paper]), "tasks")
    idx_path.write_text(json.dumps(index, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main(*sys.argv[1:])
