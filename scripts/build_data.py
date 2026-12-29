#!/usr/bin/env python3
"""Build the normalized data and media folder from the raw exports of the old app.

Usage (run from anywhere, Python 3.9+, no dependencies):

    python3 -I scripts/build_data.py --media ~/Desktop/SF/StudioFitness_exercise_media

Inputs
  private/raw/StudioFitness_exercise_media_catalog.json   exercise catalog (803 entries)
  private/raw/StudioFitness_workouts_export.json          student plans (135 plans)
  --media <dir>                                         extracted images, one folder per muscle group

Outputs (all rewritten on every run)
  media/exercises/<catalog id>.<webp|gif>   images renamed to the catalog id (ASCII, no spaces)
  data/catalog.json                          exercises with group and media path
  private/workouts.json                      plans with each "detalhe" parsed into fields
  data/exercise-aliases.json                 workout exercise names that don't match a catalog name
  data/missing-media.md                      catalog entries with no local image
  data/report.md                             counts and anything that didn't parse

--media is optional: without it the media folder is left as is and media paths are
taken from the files already in media/exercises/.
"""
import argparse
import json
import os
import re
import shutil
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PRIVATE = ROOT / "private"   # student data: ignored by git, never commit
RAW = PRIVATE / "raw"
MEDIA_OUT = ROOT / "media" / "exercises"


def nfc(s: str) -> str:
    return unicodedata.normalize("NFC", s)


def fold(s: str) -> str:
    """Key for loose name comparison: NFC, case-insensitive, single spaces."""
    return re.sub(r"\s+", " ", nfc(s)).strip().casefold()


# ---------------------------------------------------------------------------
# Media matching
# ---------------------------------------------------------------------------

def index_media(media_dir: Path) -> dict:
    """Map "/<group>/<file name>" (NFC) to the file's real path."""
    files = {}
    for root, _, names in os.walk(media_dir):
        for name in names:
            if name.startswith("."):
                continue
            full = Path(root) / name
            rel = "/" + nfc(str(full.relative_to(media_dir)))
            files[rel] = full
    return files


def match_media(entry: dict, files: dict):
    """Find the local file for a catalog entry. Returns (rel path, rule) or (None, None).

    Rules, in order (no fuzzy guessing: a near name is often a different exercise):
      id      file name carries the catalog id in parentheses, e.g. "Agachamento (3X7DIPJR1U).webp"
              (the extractor did this for the 5 names that appear twice in the catalog)
      exact   catalog photo path without the "_gm_optimized" suffix
      gif     same, but the file is a .gif
    """
    photo = nfc(entry["photo"])
    group = photo.split("/")[1]
    stem = photo.rsplit("/", 1)[1].replace("_gm_optimized", "").rsplit(".", 1)[0]
    for ext in ("webp", "gif"):
        p = f"/{group}/{stem} ({entry['id']}).{ext}"
        if p in files:
            return p, "id"
    p = f"/{group}/{stem}.webp"
    if p in files:
        return p, "exact"
    p = f"/{group}/{stem}.gif"
    if p in files:
        return p, "gif"
    return None, None


# ---------------------------------------------------------------------------
# "detalhe" parsing:  "<sets>x<reps> <technique> desc <rest seconds>"
# ---------------------------------------------------------------------------

TECHNIQUES = ["Normal", "Drop Set", "Rest-Pause", "Cluster Set", "Cadência Controlada"]
DETALHE_RE = re.compile(
    r"^\s*(?P<sets>\d+)?\s*[xX]\s*(?P<reps>.*?)\s*"
    r"(?P<technique>" + "|".join(re.escape(t) for t in TECHNIQUES) + r")"
    r"(?:\s+desc\s+(?P<rest>\d+))?\s*$"
)


def parse_detalhe(raw: str) -> dict:
    m = DETALHE_RE.match(raw or "")
    if not m:
        return {"sets": None, "reps": None, "technique": None, "rest_s": None, "parsed": False}
    reps = m.group("reps").strip() or None
    return {
        "sets": int(m.group("sets")) if m.group("sets") else None,
        # kept as text: "10-12", "MAX", "12 10 08", "15.12.10", "P-L", "30 SEG", "10+10 ISO"...
        "reps": reps,
        "technique": m.group("technique"),
        "rest_s": int(m.group("rest")) if m.group("rest") else None,
        "parsed": True,
    }


def plan_letter(dia: str):
    """'TREINO B' / 'Treino B - Peito' / 'b' -> 'B'. Free-form labels ('Segunda-Sexta') -> None."""
    m = re.match(r"^\s*(?:treino\s+)?([A-Ea-e])\b", dia, re.I)
    return m.group(1).upper() if m else None


# ---------------------------------------------------------------------------

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--media", type=Path, help="folder with the extracted images (one subfolder per group)")
    args = ap.parse_args()

    catalog_raw = json.loads((RAW / "StudioFitness_exercise_media_catalog.json").read_text())
    plans_raw = json.loads((RAW / "StudioFitness_workouts_export.json").read_text())

    # ---- media + catalog ---------------------------------------------------
    rules = Counter()
    missing = []
    catalog = []
    if args.media:
        files = index_media(args.media.expanduser())
        if MEDIA_OUT.exists():
            shutil.rmtree(MEDIA_OUT)
        MEDIA_OUT.mkdir(parents=True)
        used = set()
        for e in catalog_raw:
            rel, rule = match_media(e, files)
            media = None
            if rel:
                ext = rel.rsplit(".", 1)[1].lower()
                media = f"media/exercises/{e['id']}.{ext}"
                shutil.copy2(files[rel], ROOT / media)
                used.add(rel)
                rules[rule] += 1
            catalog.append((e, media, rel))
        unused = sorted(set(files) - used)
    else:
        existing = {p.stem: p.name for p in MEDIA_OUT.glob("*")} if MEDIA_OUT.exists() else {}
        for e in catalog_raw:
            name = existing.get(e["id"])
            catalog.append((e, f"media/exercises/{name}" if name else None, None))
        unused = []

    out_catalog = []
    for e, media, rel in catalog:
        if not media:
            missing.append(e)
        out_catalog.append({
            "id": e["id"],
            "name": nfc(e["name"]).strip(),
            "group": nfc(e["type"]),          # "target" and "type" are always equal in the export
            "media": media,
        })

    # ---- name resolution ---------------------------------------------------
    by_exact = defaultdict(list)
    by_fold = defaultdict(list)
    for c in out_catalog:
        by_exact[c["name"]].append(c["id"])
        by_fold[fold(c["name"])].append(c["id"])

    alias_file = ROOT / "data" / "exercise-aliases.json"
    aliases = json.loads(alias_file.read_text()) if alias_file.exists() else {}

    def resolve(name: str):
        name = nfc(name).strip()
        if name in by_exact:
            return by_exact[name][0], "exact"
        if fold(name) in by_fold:
            return by_fold[fold(name)][0], "case"
        a = aliases.get(name, {})
        if a.get("exercise_id"):
            return a["exercise_id"], "alias"
        return None, None

    # ---- workouts ------------------------------------------------------------
    unparsed = []
    unresolved = Counter()
    resolved_by = Counter()
    plan_counts = Counter(nfc(p["nome"]) for p in plans_raw)
    seen = Counter()
    out_plans = []
    for idx, p in enumerate(plans_raw):
        student = nfc(p["nome"]).strip()
        seen[student] += 1
        days = []
        for d_i, t in enumerate(p["treinos"]):
            exs = []
            for o, e in enumerate(t["exercicios"]):
                parsed = parse_detalhe(e.get("detalhe", ""))
                if not parsed["parsed"]:
                    unparsed.append(e.get("detalhe", ""))
                ex_id, how = resolve(e["exercicio"])
                if ex_id:
                    resolved_by[how] += 1
                else:
                    unresolved[nfc(e["exercicio"]).strip()] += 1
                exs.append({
                    "order": o + 1,
                    "exercise_id": ex_id,
                    "exercise_name": nfc(e["exercicio"]).strip(),
                    **{k: v for k, v in parsed.items() if k != "parsed"},
                    "raw": e.get("detalhe", ""),
                })
            days.append({
                "order": d_i + 1,
                "label": nfc(t["dia"]).strip(),
                "letter": plan_letter(t["dia"]),
                "exercises": exs,
            })
        out_plans.append({
            "plan_index": idx,                       # position in the raw export
            "student": student,                      # anonymized: first name + last initial, or "(sem cadastro · AL-xxx)"
            "student_plan_n": seen[student],         # 1st, 2nd... plan of this name in export order
            "student_plan_total": plan_counts[student],
            "days": days,
        })

    # ---- alias table: keep existing decisions, add new unresolved names ------
    for name in unresolved:
        aliases.setdefault(name, {"exercise_id": None, "note": "TODO: pick the catalog id or add the exercise"})
    alias_file.write_text(json.dumps(dict(sorted(aliases.items())), ensure_ascii=False, indent=2) + "\n")

    (ROOT / "data" / "catalog.json").write_text(json.dumps(out_catalog, ensure_ascii=False, indent=2) + "\n")
    (PRIVATE / "workouts.json").write_text(json.dumps(out_plans, ensure_ascii=False, indent=2) + "\n")

    # ---- missing media -------------------------------------------------------
    lines = [
        "# Catalog entries without a local image",
        "",
        f"{len(missing)} of {len(catalog_raw)} catalog entries had no file in the extracted media folder.",
        "The gym can provide a new image.",
        "Save it as `media/exercises/<id>.webp` and re-run `scripts/build_data.py` without `--media`.",
        "",
        "\"Used\" is how many exercise lines in the exported plans point to that exercise: fetch those first.",
        "",
        "| id | group | name | used |",
        "|---|---|---|---|",
    ]
    usage = Counter(e["exercise_id"] for p in out_plans for d in p["days"] for e in d["exercises"])
    for e in sorted(missing, key=lambda x: (-usage[x["id"]], nfc(x["type"]), nfc(x["name"]))):
        lines.append(f"| `{e['id']}` | {nfc(e['type'])} | {nfc(e['name'])} | {usage[e['id']]} |")
    (ROOT / "data" / "missing-media.md").write_text("\n".join(lines) + "\n")

    # ---- report --------------------------------------------------------------
    n_ex = sum(len(d["exercises"]) for p in out_plans for d in p["days"])
    rep = [
        "# Build report",
        "",
        "Generated by `scripts/build_data.py`.",
        "",
        "## Media",
        f"- Catalog entries: {len(catalog_raw)}",
        f"- With a local image: {len(catalog_raw) - len(missing)}" + (f" (match rule: {dict(rules)})" if rules else ""),
        f"- Missing: {len(missing)} (see `missing-media.md`)",
        f"- Local files not used by any catalog entry: {len(unused)}" + (f": {unused}" if unused else ""),
        "",
        "## Workouts",
        f"- Plans: {len(out_plans)}, distinct student names: {len(plan_counts)}",
        f"- Students with more than one plan: {sum(1 for v in plan_counts.values() if v > 1)}"
        f" (distribution {dict(sorted(Counter(plan_counts.values()).items()))}). The export has no dates,"
        " so it's unknown which plan is current; nothing was merged.",
        f"- Days (treinos): {sum(len(p['days']) for p in out_plans)},"
        f" with a free-form label instead of a letter: {sum(1 for p in out_plans for d in p['days'] if not d['letter'])}",
        f"- Exercise lines: {n_ex}",
        f"- Exercise names resolved to the catalog: {dict(resolved_by)}",
        f"- Unresolved exercise names: {len(unresolved)} names, {sum(unresolved.values())} lines (see `exercise-aliases.json`)",
        f"- \"detalhe\" that didn't parse: {len(unparsed)}" + (f": {sorted(set(unparsed))}" if unparsed else ""),
        "",
        "### Technique / rest / reps",
    ]
    tech = Counter(e["technique"] for p in out_plans for d in p["days"] for e in d["exercises"])
    rest = Counter(e["rest_s"] for p in out_plans for d in p["days"] for e in d["exercises"])
    reps = Counter(e["reps"] for p in out_plans for d in p["days"] for e in d["exercises"])
    rep += [
        f"- Techniques: {dict(tech.most_common())}",
        f"- Rest (s): {dict(sorted(rest.items(), key=lambda kv: (kv[0] is None, kv[0] or 0)))}",
        f"- Most common reps: {dict(reps.most_common(15))}",
        f"- Distinct reps values: {len(reps)}",
    ]
    (ROOT / "data" / "report.md").write_text("\n".join(rep) + "\n")
    print("\n".join(rep))


if __name__ == "__main__":
    main()
