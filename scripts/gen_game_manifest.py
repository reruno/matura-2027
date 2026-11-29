"""Build shared/game-manifest.js – every progress key of the site with its feather value (gamification, shared/game.js).

Usage (from matura-2027-site/):  python3 -I scripts/gen_game_manifest.py
Rerun after adding a new CKE paper (or new lektury / oral questions / drills) – otherwise the new keys still count
(shared/game.js has a fallback rule by key prefix) but the subject totals and the full-paper bonus will not know them.

Reads the section data files (no data is changed):
  matematyka/data/maj.js, extra.js, meta.js      tasks mat:<sesja>:<nr> (pkt + level bonus), papers
  polski/data/arkusze.js, wypracowania.js, notatki.js, lektury.js, ustny.js, rok.js
  angielski/data/exams-data.js, exams.js, writing.js, drills.js, app.js, index.html
Writes shared/game-manifest.js:
  window.M27_GAME_MANIFEST = { <subj>: { items: [[key, feathers, kind]], papers: [{id, label, keys}],
                                         karta?: {<panel>: {<nr>: answer}}, total } }
  (papers[].keys = all tasks of a paper → +10 when all ticked; karta = English answer-sheet keys, 1 per correct
  item once the sheet was checked; total = every key + every karta item + 10 per paper)
  kind: t = past-paper task (CKE points), e = essay / writing / notatka / oral task, c = lektura card / jawne
        question, g = grammar topic, o = other checkbox, d = drill item (1 when answered correctly), k = answer-sheet item
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "shared" / "game-manifest.js"

PTS = {"e": 5, "c": 2, "g": 2, "o": 1, "d": 1, "k": 1}
LEVEL_BONUS = {3: 1, 4: 2}  # maths: harder tasks give a little extra
PAPER_BONUS = 10


def text(rel):
    return (ROOT / rel).read_text(encoding="utf-8")


def js_json(rel, name):
    """Value of `window.NAME = <JSON>` in a data file (only for files that hold plain JSON)."""
    src = text(rel)
    m = re.search(r"window\." + re.escape(name) + r"\s*=\s*", src)
    if not m:
        raise SystemExit(f"{rel}: window.{name} not found")
    val, _ = json.JSONDecoder().raw_decode(src, m.end())
    return val


def block(rel, name):
    """Source text of `window.NAME = [...]` / `{...}` (for JS-literal files that are not JSON)."""
    src = text(rel)
    m = re.search(r"window\." + re.escape(name) + r"\s*=\s*([\[{])", src)
    if not m:
        raise SystemExit(f"{rel}: window.{name} not found")
    open_c = m.group(1)
    close_c = "]" if open_c == "[" else "}"
    depth, i, q = 0, m.start(1), None
    while i < len(src):
        c = src[i]
        if q:
            if c == "\\":
                i += 1
            elif c == q:
                q = None
        elif c in "\"'`":
            q = c
        elif c == open_c:
            depth += 1
        elif c == close_c:
            depth -= 1
            if depth == 0:
                return src[m.start(1):i + 1]
        i += 1
    raise SystemExit(f"{rel}: unbalanced window.{name}")


class Subject:
    def __init__(self):
        self.items, self.seen, self.papers = [], set(), []

    def add(self, key, feathers, kind, paper=""):
        if key in self.seen:
            return
        self.seen.add(key)
        self.items.append([key, feathers, kind])

    def paper(self, pid, label, keys):
        self.papers.append({"id": pid, "label": label, "keys": keys})

    def out(self, **extra):
        total = sum(i[1] for i in self.items) + PAPER_BONUS * len(self.papers)
        total += PTS["k"] * sum(len(v) for v in extra.get("karta", {}).values())
        return dict(items=self.items, papers=self.papers, total=total, **extra)


def static_keys(rel, subj, kind_of):
    for k in re.findall(r'data-done="([\w:.\-]+)"', text(rel)):
        kd = kind_of(k)
        subj.add(k, PTS[kd], kd)


# ---------------- matematyka ----------------
def maths():
    s = Subject()
    names = dict(re.findall(r'S\("([^"]+)",\s*"[^"]+",\s*"([^"]+)"', text("matematyka/data/meta.js")))
    tasks = [dict(s=f"{t['y']}-05", nr=t["nr"], pkt=t["pkt"], lvl=t["lvl"]) for t in js_json("matematyka/data/maj.js", "TASKS")]
    tasks += [dict(s=t["s"], nr=t["nr"], pkt=t["pkt"], lvl=t["lvl"]) for t in js_json("matematyka/data/extra.js", "MAT_EXTRA")]
    by = {}
    for t in tasks:
        key = f"mat:{t['s']}:{t['nr']}"
        s.add(key, t["pkt"] + LEVEL_BONUS.get(t["lvl"], 0), "t", t["s"])
        by.setdefault(t["s"], []).append(key)
    for sid, name in names.items():
        if sid in by:
            s.paper(sid, name, by[sid])
        s.add(f"mat:arkusz:{sid}", PTS["o"], "o")
    static_keys("matematyka/index.html", s, lambda k: "o")
    return s.out()


# ---------------- polski ----------------
def polish():
    s = Subject()
    for e in js_json("polski/data/arkusze.js", "POL_EXAMS"):
        pfx = "pol:rok:" + (e["id"][:4] if e["id"].endswith("-05") else e["id"]) + ":"
        keys = []
        for it in e["items"]:
            if it["type"] == "task":
                s.add(pfx + "z" + it["nr"], it["pts"], "t", e["id"])
                keys.append(pfx + "z" + it["nr"])
        s.add(pfx + "wyp", PTS["e"], "e", e["id"])
        keys.append(pfx + "wyp")
        s.paper(e["id"], e["name"], keys)
    papers = block("polski/data/wypracowania.js", "POL_PAPERS")
    for pid in re.findall(r'\bid:\s*"([^"]+)"', papers):
        s.add("pol:arkusz:" + pid, PTS["o"], "o")
    for eid in re.findall(r'\bid:\s*"(w-[^"]+)"', block("polski/data/wypracowania.js", "POL_ESSAYS")):
        s.add("pol:wyp:" + eid, PTS["e"], "e")
    for nid in re.findall(r'"?\bid"?:\s*"([^"]+)"', block("polski/data/notatki.js", "POL_NOTATKI")):
        s.add("pol:notatka:" + nid, PTS["e"], "e")
    for lid in re.findall(r'^\{\s*id:\s*"([^"]+)"', block("polski/data/lektury.js", "POL_LEKTURY"), re.M):
        s.add("pol:lektury:" + lid, PTS["c"], "c")
    for nums in re.findall(r'\[\s*"[^"]+",\s*"[^"]*",\s*\[([\d,\s]+)\]\s*\]', block("polski/data/ustny.js", "POL_JAWNE_GROUPS")):
        for n in re.findall(r"\d+", nums):
            s.add(f"pol:ustny:j{n}", PTS["c"], "c")
    for zid in re.findall(r'\bid:\s*"([^"]+)"', block("polski/data/ustny.js", "POL_NIEJAWNE")):
        s.add("pol:ustny2:" + zid, PTS["e"], "e")
    static_keys("polski/index.html", s, lambda k: "o")
    return s.out()


# ---------------- angielski ----------------
def english():
    s = Subject()
    meta = re.findall(r'"(p[pr]-[^"]+)":\s*\{\s*key:\s*"([^"]+)",\s*view:\s*"[^"]+",\s*label:\s*"([^"]+)"', text("angielski/data/exams.js"))
    exams = js_json("angielski/data/exams-data.js", "ANG_EXAMS")
    karta = {}
    for paper, key, label in meta:
        keys = []
        for t in exams.get(paper, []):
            k = f"ang:rok:{key}:z{t['nr']}"
            s.add(k, t["pts"], "t", key)
            keys.append(k)
            for c in t.get("closed") or []:
                karta.setdefault(key, {})[c[0]] = c[1]
        if keys:
            s.paper(key, label, keys)
    w = js_json("angielski/data/writing.js", "ANG_WRITING")
    for t in w["pp"]:
        s.add("ang:pisz-pp:" + t["paper"], PTS["e"], "e")
    for t in w["pr"]:
        s.add(f"ang:pisz-pr:{t['paper']}-t{t['topic']}", PTS["e"], "e")
    for z in w["oral"]:
        for n in (1, 2, 3):
            s.add(f"ang:ust:{z['id']}-t{n}", PTS["e"], "e")
    for pid in re.findall(r'\{\s*id:\s*"(p[pr]-[^"]+)"', text("angielski/data/app.js")):
        s.add("ang:arkusz:" + pid, PTS["o"], "o")
    for p in js_json("angielski/data/drills.js", "ANG_DRILL_PAPERS"):
        for st in p["sets"]:
            for i, it in enumerate(st["items"]):
                s.add(f"drill:{p['paper']}-z{st['task']}:{it.get('id', i)}", PTS["d"], "d")
    static_keys("angielski/index.html", s, lambda k: "g" if k.startswith("ang:gram:") else "o")
    return s.out(karta=karta)


def main():
    man = {"mat": maths(), "pol": polish(), "ang": english()}
    body = json.dumps(man, ensure_ascii=False, separators=(",", ":"))
    OUT.write_text("/* Feathers per progress key – generated by scripts/gen_game_manifest.py, do not edit by hand.\n"
                   "   Rerun the script after adding a new CKE paper. */\n"
                   f"window.M27_GAME_MANIFEST = {body};\n", encoding="utf-8")
    for k, v in man.items():
        kinds = {}
        for it in v["items"]:
            kinds[it[2]] = kinds.get(it[2], 0) + it[1]
        if "karta" in v:
            kinds["k"] = sum(len(x) for x in v["karta"].values())
        print(f"{k}: {len(v['items'])} keys, {len(v['papers'])} papers, total {v['total']} feathers  {kinds}")
    print(f"wrote {OUT.relative_to(ROOT)} ({OUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
