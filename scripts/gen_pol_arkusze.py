"""Build polski/data/arkusze.js from the manifest written by crop_pol.py.

Usage (from matura-2027-site/):  python3 -I scripts/gen_pol_arkusze.py <manifest.json> polski/data/arkusze.js

Open test tasks (zasady list "Przykładowe odpowiedzi") get a "Sprawdź z AI" task whose text,
source and criteria come from the text extracted out of the same PDF regions as the images.
"""
import json
import re
import sys
from pathlib import Path

META = {  # id: (view, name, date, file prefix)
    "2026-05": ("rok-2026", "Maj 2026", "4 maja 2026", "2026-05"),
    "2025-05": ("rok-2025", "Maj 2025", "5 maja 2025", "2025-05"),
    "2024-05": ("rok-2024", "Maj 2024", "7 maja 2024", "2024-05"),
    "2023-05": ("rok-2023", "Maj 2023", "4 maja 2023", "2023-05"),
    "2026-03": ("rok-2026-03", "Marzec 2026 (próbny)", "4 marca 2026", "2026-03-probny"),
    "2024-12": ("rok-2024-12", "Grudzień 2024 (diagnostyczny)", "9 grudnia 2024", "2024-12-diagnostyczny"),
    "2023-12": ("rok-2023-12", "Grudzień 2023 (diagnostyczny)", "6 grudnia 2023", "2023-12-diagnostyczny"),
}
# tasks whose answer depends on a picture (poster, painting, stamp...) – checked by hand
IMAGE = re.compile(r"reprodukcj|plakat|znaczk|zdjęci|okładk|mural|rzeźb", re.I)
SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹"


def body(text):
    """Drop the 'Zadanie N. (0–x)' heading line."""
    lines = text.split("\n")
    if lines and lines[0].startswith("Zadanie"):
        lines = lines[1:]
    return "\n".join(lines).strip()


def split_key(keytext):
    t = re.sub(r"(Przykładow\w+ odpowied\w+)[" + SUPS + r"\d ]*\n", r"\1\n", keytext)
    t = re.sub(r"\n•[ \t]*(?=\n)", "", t)  # bullets orphaned by a page break (their text follows later)
    i = t.find("Przykładow")
    return (t[:i].strip(), t[i:].strip()) if i > 0 else (t.strip(), "")


def main(manifest, out):
    m = json.loads(Path(manifest).read_text(encoding="utf-8"))
    exams, ai, texts = [], {}, {}
    for pid, (view, name, date, file) in META.items():
        d = m[pid]
        texts[pid] = "TEKSTY DO CZĘŚCI 1. ARKUSZA (Tekst 1. i Tekst 2.):\n" + "\n\n".join(t["text"] for t in d["texts"])
        items = []
        done_intro = set()
        bynr = {t["nr"]: t for t in d["tasks"]}
        for t in d["tasks"]:
            nr = t["nr"]
            grp = nr.split(".")[0] if "." in nr else None
            if grp and grp in d["intros"] and grp not in done_intro:
                it = d["intros"][grp]
                items.append({"type": "intro", "nr": grp, "img": it["img"], "wh": it["wh"], "part": t["part"]})
                done_intro.add(grp)
            notatka = t["pts"] == 4 and t["part"] == 1
            # open = short written answer; table-filling tasks are skipped (their key text does not survive extraction)
            is_open = "Przykładow" in t["keytext"] and not notatka and "Uzupełnij tabelę" not in t["text"]
            item = {"type": "task", "nr": nr, "pts": t["pts"], "part": t["part"], "img": t["img"], "wh": t["wh"],
                    "key": t["key"], "keywh": t["keywh"]}
            if notatka:
                item["notatka"] = "n-" + pid
            if is_open:
                aid = f"x-{pid}-z{nr.replace('.', '-')}"
                task_txt = body(t["text"])
                src = ""
                if t["part"] == 1:
                    src = "@texts1"  # filled in at runtime from POL_EXAM_TEXTS (kept once per paper)
                elif grp and grp in d["intros"]:
                    src = f"Tekst do zadań {grp}.1–{grp}.x (wspólny wstęp do zadania {grp}.):\n" + body(d["intros"][grp]["text"])
                elif grp and not nr.endswith(".1") and f"{grp}.1" in bynr:
                    src = f"Tekst z zadania {grp}.1:\n" + body(bynr[f"{grp}.1"]["text"])
                crit, model = split_key(t["keytext"])
                extra = ""
                if IMAGE.search(task_txt + ("" if src == "@texts1" else src)):
                    extra = ("UWAGA: to zadanie odnosi się do ilustracji (plakat / obraz / zdjęcie / znaczek), której nie widzisz – "
                             "w tekście zadania jest tylko jej podpis. Oceniaj na podstawie zasad oceniania i przykładowych odpowiedzi CKE; "
                             "jeśli uczeń opisuje elementy ilustracji, przyjmij je za prawdziwe, o ile nie przeczą przykładowym odpowiedziom.")
                    item["img_dep"] = True
                ai[aid] = {
                    "subject": "pol", "kind": "short", "max": t["pts"],
                    "label": f"Sprawdź z AI – zadanie {nr} ({name})",
                    "placeholder": "Wpisz swoją odpowiedź tak, jak w arkuszu (krótko, własnymi słowami).",
                    "task": f"Matura z języka polskiego PP – {name}, arkusz 1. (testy), zadanie {nr}. (0–{t['pts']} pkt)\n{task_txt}",
                    "source": src, "criteria": crit, "model": model, "extra": extra,
                }
                item["ai"] = aid
            items.append(item)
        exams.append({"id": pid, "view": view, "name": name, "date": date, "file": file,
                      "texts": [{"img": t["img"], "wh": t["wh"]} for t in d["texts"]], "items": items})
    js = ("/* Pełne arkusze 1. (testy) – wygenerowane przez scripts/gen_pol_arkusze.py z wycinków PDF (scripts/crop_pol.py).\n"
          "   Nie edytuj ręcznie. Treść arkuszy i zasad oceniania: © CKE. */\n"
          "window.POL_EXAMS = " + json.dumps(exams, ensure_ascii=False, separators=(",", ":")) + ";\n"
          "window.POL_EXAM_TEXTS = " + json.dumps(texts, ensure_ascii=False, indent=0) + ";\n"
          "window.POL_EXAM_AI = " + json.dumps(ai, ensure_ascii=False, indent=0) + ";\n")
    Path(out).write_text(js, encoding="utf-8")
    print(len(exams), "papers,", sum(len([i for i in e["items"] if i["type"] == "task"]) for e in exams), "tasks,",
          len(ai), "AI boxes;", sum(1 for v in ai.values() if v["extra"]), "image-dependent")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
