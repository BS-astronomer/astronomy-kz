#!/usr/bin/env python3
"""Термин кестесінен (xlsx) src/data/terms.json жасайды.

    python3 scripts/build_terms.py <Астрономия_терминдері_...xlsx>

Кестенің өзі репозиторийге салынбайды, тек осы JSON салынады.
"""
import json, pathlib, re, sys
import openpyxl

TR = dict(zip("абвгдеёжзийклмнопрстуфхцчшщъыьэюя" "әғқңөұүһі",
              "a b v g d e yo zh z i i k l m n o p r s t u f kh ts ch sh shch _ y _ e yu ya "
              "a g q n o u u h i".split()))
TR["ъ"] = TR["ь"] = ""

def slugify(s):
    s = "".join(TR.get(c, c) for c in s.lower())
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")

def clean(v):
    v = re.sub(r"\s+", " ", str(v)).strip() if v is not None else ""
    return "" if v in ("–", "-", "—") else v

def main(path):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    rows = list(wb["Ұсынылатын терминдер"].iter_rows(values_only=True))
    col = {n: i for i, n in enumerate(rows[0])}
    out, used = [], set()

    def add(t):
        base = slug = slugify(t["kk"]) or "termin"
        n = 2
        while slug in used:
            slug, n = f"{base}-{n}", n + 1
        used.add(slug)
        out.append({"slug": slug, **{k: v for k, v in t.items() if v}})

    for r in rows[1:]:
        g = lambda n: clean(r[col[n]])
        flag = g("Тексеріңіз").lower()
        literal = "сөзбе-сөз" in flag   # орныққан баламасы табылмаған тіл көрсетілмейді
        add({
            "kk": g("Қазақша"), "ru": g("Орысша"), "en": g("Ағылшынша"),
            "de": "" if literal and "немісше" in flag else g("Неміс тілінде"),
            "tr": "" if literal and "түрікше" in flag else g("Түрік тілінде"),
            "uz": "" if literal and "өзбекше" in flag else g("Өзбек тілінде"),
            "def": g("Анықтама"), "etym": g("Этимологиясы"), "syn": g("Синонимдік қатары"),
            "approved": g("Бекітілген нұсқасы"), "topic": g("Тақырып"), "status": "usynylgan",
        })
    approved = list(wb["Алынып тасталғандар"].iter_rows(values_only=True))[1:]
    names = [clean(r[2]).lower() for r in approved]
    for r in approved:
        if clean(r[5]) != "Бекітілген, өзгертілмейді":
            continue
        kk = clean(r[2])
        if not kk:
            print("қазақша атауы жоқ, өткізіп жіберілді:", clean(r[1]))
            continue
        # жылы көрсетілмеген қайталанған жол ("Жер орбитасы" екі рет жазылған)
        if not clean(r[4]) and names.count(kk.lower()) > 1:
            print("қайталанған, өткізіп жіберілді:", kk, "/", clean(r[1]))
            continue
        add({"kk": kk, "ru": clean(r[1]), "en": clean(r[3]),
             "years": clean(r[4]), "status": "bekitilgen"})
    dst = pathlib.Path(__file__).parent.parent / "src/data/terms.json"
    dst.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
    print(len(out), "термин,", sum(t["status"] == "usynylgan" for t in out), "ұсынылған ->", dst)

main(sys.argv[1])
