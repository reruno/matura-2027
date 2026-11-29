"""Crop every task (from arkusz) and its grading-key section (from zasady) into PNG images – maths.

Adapted from 2027-matura-mat-pod/cke/scripts/crop.py (which made the May 2023–2026 images, named
<year>-<nr>-t.png); this version takes any session id (2026-06, 2024-12-probna, …).

Usage (from matura-2027-site/):
  python3 -I scripts/crop_mat.py <bbox_dir> <pdf_dir> <out_dir> <session> [<session> …]
    <bbox_dir>  `pdftotext -bbox` output named <session>-arkusz.html / <session>-zasady.html
    <pdf_dir>   folder with <session>-arkusz.pdf / <session>-zasady.pdf (e.g. matematyka/pdf)
    <out_dir>   matematyka/img
Writes <out_dir>/<session>-<nr>-t.png (task) and <out_dir>/<session>-<nr>-r.png (solution) and
<out_dir>/crops-extra.json (task -> files + sizes). The PDFs are data only: rasterised with pdftoppm,
word boxes read from pdftotext output; nothing inside them is executed.
"""
import html
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

DPI = 130
SCALE = DPI / 72
NUM = re.compile(r"^(\d+(?:\.\d+)?)\.$")
PTS = re.compile(r"^\(0[–-]\d\)$")
NUM_BARE = re.compile(r"^(\d+(?:\.\d+)?)$")  # "Zadanie 13.1 (0–1)" – typo in a few older keys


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
        page["footer"] = footer_ys(page)
        # "Wypełnia egzaminator" score table under the answer grid (older papers) – not task content
        page["boxes"] = [w[1] for w in words if w[4] == "Wypełnia"]
        pages.append(page)
    return pages


def find_heads(pages):
    """Return [(page, y, nr, has_points)] for every 'Zadanie N.' heading, in reading order."""
    heads = []
    for pi, p in enumerate(pages):
        ws = p["words"]
        for i, (x0, y0, x1, y1, t) in enumerate(ws):
            if t != "Zadanie" or i + 1 >= len(ws):
                continue
            m = NUM.match(ws[i + 1][4])
            has_pts = i + 2 < len(ws) and PTS.match(ws[i + 2][4]) is not None
            if not m and has_pts:
                m = NUM_BARE.match(ws[i + 1][4])
            if not m or abs(ws[i + 1][1] - y0) > 3:
                continue
            heads.append((pi, y0, m.group(1), has_pts))
    return heads


def footer_ys(page):
    ws = page["words"]
    return [w[1] for i, w in enumerate(ws)
            if w[4] == "Strona" and i + 1 < len(ws) and ws[i + 1][4].isdigit()]


def is_noise(word, page):
    x0, y0, x1, y1, t = word
    if x0 > page["w"] * 0.84 or x1 < 62:  # examiner score boxes in the margins
        return True
    if y1 < 48 or any(abs(y0 - fy) < 4 for fy in page["footer"]):  # header / "Strona x z y"
        return True
    if x0 > 190 and any(-12 < y0 - by < 30 for by in page.get("boxes", ())):
        return True
    return False


# two-word headings that start the dyscalculia appendix at the end of a zasady document
TAIL = {("Ocena", "prac"), ("ZASADY", "OCENIANIA"), ("Ogólne", "zasady"), ("OGÓLNE", "ZASADY")}


def stop_y(page, y_from, y_to):
    """Cut the region at 'Brudnopis' / 'BRUDNOPIS' or the dyscalculia appendix if it appears inside it."""
    ws = page["words"]
    for i, (x0, y0, x1, y1, t) in enumerate(ws):
        if not y_from < y0 < y_to:
            continue
        nxt = ws[i + 1][4] if i + 1 < len(ws) else ""
        if t.upper().startswith("BRUDNOPIS") or (t, nxt) in TAIL:
            y_to = min(y_to, y0 - 4)
    return y_to


def segments(pages, start, end, first_word=None):
    """Yield (page, top, bottom) pieces between start=(page,y) and end=(page,y) holding content."""
    (sp, sy), (ep, ey) = start, end
    for pi in range(sp, ep + 1):
        p = pages[pi]
        top = sy - 6 if pi == sp else 50
        bot = ey - 4 if pi == ep else min(p["footer"] or [p["h"] - 45]) - 6
        full = bot
        bot = stop_y(p, top + 1, bot)
        stopped = bot < full
        content = [w for w in p["words"] if top <= w[1] < bot and not is_noise(w, p)]
        if pi == sp and first_word:  # skip everything before e.g. 'Zasady oceniania'
            later = [w for w in content if w[4] == first_word]
            if later:
                top = later[0][1] - 6
                content = [w for w in content if w[1] >= top]
        if not content:
            if stopped:
                return
            continue
        yield pi, top, min(bot, max(w[3] for w in content) + 14)
        if stopped:  # scratch area reached: the task is over (also skips back-cover pages)
            return


def render(pdf, outdir):
    subprocess.run(["pdftoppm", "-r", str(DPI), "-gray", "-png", pdf, f"{outdir}/p"], check=True)
    files = sorted(Path(outdir).glob("p-*.png"), key=lambda f: int(f.stem.split("-")[1]))
    return [Image.open(f) for f in files]


RIGHT = {"arkusz": 536, "zasady": 565}


def stack(images, pieces, right=565):
    crops = []
    for pi, top, bot in pieces:
        img = images[pi]
        crops.append(img.crop((int(60 * SCALE), int(top * SCALE), int(right * SCALE), int(bot * SCALE))))
    if not crops:
        return None
    w = max(c.width for c in crops)
    gap = 18
    out = Image.new("L", (w, sum(c.height for c in crops) + gap * (len(crops) - 1)), 255)
    y = 0
    for c in crops:
        out.paste(c, (0, y))
        y += c.height + gap
    return out


def save(img, path):
    img.quantize(colors=16).save(path, optimize=True)


def main(bbox_dir, pdf_dir, out_dir, sessions):
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    idx_path = out / "crops-extra.json"
    index = json.loads(idx_path.read_text(encoding="utf-8")) if idx_path.exists() else {}
    for sess in sessions:
        for kind in ("arkusz", "zasady"):
            pages = load_words(Path(bbox_dir) / f"{sess}-{kind}.html")
            heads = find_heads(pages)
            with tempfile.TemporaryDirectory() as tmp:
                images = render(f"{pdf_dir}/{sess}-{kind}.pdf", tmp)
                group_intro = {}
                seen = set()
                for i, (pi, y, nr, has_pts) in enumerate(heads):
                    nxt = heads[i + 1] if i + 1 < len(heads) else (len(pages) - 1, pages[-1]["h"] - 45, None, None)
                    if kind == "zasady" and (nr in seen or not has_pts):
                        continue  # later repeats = dyscalculia variant
                    if kind == "arkusz" and nr in seen:
                        continue
                    seen.add(nr)
                    pieces = list(segments(pages, (pi, y), (nxt[0], nxt[1]),
                                           first_word="Zasady" if kind == "zasady" else None))
                    img = stack(images, pieces, RIGHT[kind])
                    if img is None:
                        continue
                    if kind == "arkusz" and not has_pts:
                        group_intro[nr] = img  # shared intro for subtasks nr.1, nr.2 ...
                        continue
                    if kind == "arkusz" and "." in nr and nr.split(".")[0] in group_intro:
                        img = _vcat(group_intro[nr.split(".")[0]], img)
                    suffix = "t" if kind == "arkusz" else "r"
                    name = f"{sess}-{nr}-{suffix}.png"
                    save(img, out / name)
                    index.setdefault(f"{sess}|{nr}", {})[suffix] = [name, img.width, img.height]
        print(sess, sum(1 for k in index if k.startswith(sess + "|")), "tasks")
    idx_path.write_text(json.dumps(index, indent=0, sort_keys=True), encoding="utf-8")


def _vcat(a, b):
    gap = 18
    out = Image.new("L", (max(a.width, b.width), a.height + b.height + gap), 255)
    out.paste(a, (0, 0))
    out.paste(b, (0, a.height + gap))
    return out


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:])
