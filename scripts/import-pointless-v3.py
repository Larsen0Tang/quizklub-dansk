#!/usr/bin/env python3
"""Import the user-supplied Danish factual packs without running their code.

Usage: python scripts/import-pointless-v3.py [--primary PACK.zip]
       [--supplement PACK.zip] [--repo PATH]

The 1,000-question export is authoritative. v2 contributes registry aliases and
attribution only: its older source/scoring version must not be mixed into play.
Only JSON and attribution text are read from the ZIPs; nothing is extracted or
executed. Existing app manifest/attribution files are updated in place.
"""

import argparse
import collections
import copy
import hashlib
import json
import re
import zipfile
from pathlib import Path, PurePosixPath


MIN_ANSWERS = 12
PRIMARY_STEM = "pointless_dansk_1000"
SUPPLEMENT_STEM = "pointless_dansk_v2"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def read_member(archive, name, max_bytes=30_000_000):
    info = archive.getinfo(name)
    require(info.file_size <= max_bytes, f"Oversized archive member: {name}")
    return archive.read(info).decode("utf-8-sig")


def load_pack(path, stem):
    with zipfile.ZipFile(path) as archive:
        bank = json.loads(read_member(archive, stem + "_spil.json"))
        registry = json.loads(read_member(archive, "facitregister.json"))
        names = sorted(name for name in archive.namelist()
                       if not name.endswith("/") and
                       (re.search(r"licen[cs]|copyright", PurePosixPath(name).name,
                                  re.IGNORECASE) or
                        PurePosixPath(name).name.upper() == "KILDEUDTRAEK.TXT"))
        notices = [(name, read_member(archive, name)) for name in names]
    require(isinstance(bank.get("questions"), list), f"Missing questions: {path}")
    entities = registry.get("entities")
    require(isinstance(entities, (dict, list)), f"Missing entity registry: {path}")
    with path.open("rb") as source_file:
        archive_hash = hashlib.file_digest(source_file, "sha256").hexdigest()
    return {"stem": stem, "filename": path.name,
            "sha256": archive_hash,
            "bank": bank, "registry": entities, "notices": notices}


def text_aliases(entity):
    values = [entity.get("text"), entity.get("name_da"), entity.get("name_en")]
    aliases = entity.get("aliases", [])
    require(isinstance(aliases, list), f"Aliases must be a list: {entity.get('id')}")
    values.extend(aliases)
    require(all(isinstance(value, str) for value in values if value is not None),
            f"Non-text alias: {entity.get('id')}")
    return list(dict.fromkeys(value for value in values if value and value.strip()))


def build_registry(packs):
    """Primary canonical names win; preserve aliases from both full universes."""
    entities = {}
    for pack in packs:
        registry = pack["registry"]
        rows = registry.items() if isinstance(registry, dict) else ((None, e) for e in registry)
        for key, entity in rows:
            entity_id = entity.get("id", key)
            require(isinstance(entity_id, str) and entity_id, "Missing entity ID")
            require(key is None or key == entity_id, f"Registry key mismatch: {key}")
            aliases = text_aliases(entity)
            require(aliases, f"Entity without name: {entity_id}")
            if entity_id not in entities:
                entities[entity_id] = {"id": entity_id, "text": aliases[0], "aliases": []}
            entities[entity_id]["aliases"] = list(dict.fromkeys(
                entities[entity_id]["aliases"] + aliases))

    # Game exports may have extra documented title aliases or explicitly declared
    # ambiguity tokens. Keep them even for questions excluded from the game bank.
    ambiguity_pairs = set()
    ambiguity_aliases_added = 0
    for pack in packs:
        for question in pack["bank"]["questions"]:
            for answer in question["answers"]:
                require(answer["id"] in entities, f"Unregistered answer: {answer['id']}")
                entity = entities[answer["id"]]
                entity["aliases"] = list(dict.fromkeys(entity["aliases"] + text_aliases(answer)))
            for alias, ids in question.get("global_ambiguities", {}).items():
                require(isinstance(alias, str) and alias, "Invalid ambiguity alias")
                for entity_id in ids:
                    require(entity_id in entities, f"Unregistered ambiguity: {entity_id}")
                    ambiguity_pairs.add((alias, entity_id))
                    if alias not in entities[entity_id]["aliases"]:
                        entities[entity_id]["aliases"].append(alias)
                        ambiguity_aliases_added += 1
    return list(entities.values()), {
        "declared_ambiguity_aliases": len({alias for alias, _ in ambiguity_pairs}),
        "declared_ambiguity_alias_entity_pairs": len(ambiguity_pairs),
        "declared_ambiguity_aliases_added_to_registry": ambiguity_aliases_added,
    }


def answer_signature(question):
    return tuple(sorted({answer["id"] for answer in question["answers"]}))


def validate_question(question, known_ids, strict_zero_cap):
    prefix = question["id"]
    answers = question["answers"]
    ids = [answer["id"] for answer in answers]
    require(len(ids) == len(set(ids)), f"Duplicate answer ID: {prefix}")
    require(all(isinstance(i, str) and i and i in known_ids for i in ids),
            f"Invalid/unregistered answer ID: {prefix}")
    require(question["answer_count"] == len(ids), f"Answer count mismatch: {prefix}")
    require(question.get("answer_set_complete") is True, f"Incomplete answer set: {prefix}")
    require(isinstance(question.get("scope"), str) and question["scope"].strip(),
            f"Missing exact scope: {prefix}")
    zeros = []
    for answer in answers:
        require(answer.get("entity_id", answer["id"]) == answer["id"],
                f"Entity ID mismatch: {prefix}/{answer['id']}")
        require(isinstance(answer.get("text"), str) and answer["text"].strip(),
                f"Missing answer text: {prefix}/{answer['id']}")
        text_aliases(answer)
        for field in ("score", "estimated_score"):
            value = answer.get(field)
            require(type(value) is int and 0 <= value <= 100,
                    f"Invalid {field}: {prefix}/{answer['id']}")
        require(type(answer.get("zero_reviewed")) is bool,
                f"Missing zero review marker: {prefix}/{answer['id']}")
        require(isinstance(answer.get("popularity"), dict),
                f"Missing scoring provenance: {prefix}/{answer['id']}")
        if answer["score"] == 0:
            require(answer["zero_reviewed"] is True, f"Unreviewed zero: {prefix}/{answer['id']}")
            zeros.append(answer["id"])
    cap = len(answers) // 50 if strict_zero_cap else max(1, len(answers) // 50)
    require(len(zeros) <= cap, f"Zero cap exceeded: {prefix}")
    require(question["simulated_zero_count"] == len(zeros), f"Zero count mismatch: {prefix}")
    require(set(question["zero_answer_ids"]) == set(zeros), f"Zero IDs mismatch: {prefix}")
    require(question["lowest_score"] == min(a["score"] for a in answers),
            f"Lowest score mismatch: {prefix}")


def select_questions(primary, supplement, entities):
    known_ids = {entity["id"] for entity in entities}
    selected, seen, counts = [], set(), collections.Counter()
    for source in primary["bank"]["questions"]:
        if source.get("answer_set_complete") is not True:
            counts["primary_incomplete"] += 1
            continue
        signature = answer_signature(source)
        if len(signature) < MIN_ANSWERS:
            counts["primary_below_12"] += 1
            continue
        validate_question(source, known_ids, strict_zero_cap=False)
        if signature in seen:
            counts["primary_duplicate_sets"] += 1
            continue
        seen.add(signature)
        question = copy.deepcopy(source)
        question.update({"id": "pointless3:" + source["id"], "sourceId": source["id"],
                         "pack": primary["stem"], "kind": "rarity", "needsReview": False,
                         "family": "pointless-set:" + hashlib.sha256(
                             compact(signature).encode("utf-8")).hexdigest()})
        adjusted = [answer for answer in question["answers"]
                    if len(signature) < 50 and answer["score"] == 0]
        if adjusted:
            for field in ("zero_answer_ids", "simulated_zero_count", "lowest_score"):
                question["source_" + field] = copy.deepcopy(question[field])
            for answer in adjusted:
                answer.update({"source_score": answer["score"],
                               "source_estimated_score": answer["estimated_score"],
                               "source_zero_reviewed": answer["zero_reviewed"],
                               "score_adjustment": "zero_pool_below_50",
                               "score": 1, "estimated_score": 1, "zero_reviewed": False})
                counts["zero_pool_below_50_adjustments"] += 1
            question["zero_answer_ids"] = [a["id"] for a in question["answers"] if a["score"] == 0]
            question["simulated_zero_count"] = len(question["zero_answer_ids"])
            question["lowest_score"] = min(a["score"] for a in question["answers"])
        validate_question(question, known_ids, strict_zero_cap=True)
        selected.append(question)
    legacy_unique = []
    for question in supplement["bank"]["questions"]:
        if question.get("answer_set_complete") is True and len(answer_signature(question)) >= MIN_ANSWERS:
            if answer_signature(question) in seen:
                counts["legacy_duplicate_sets"] += 1
            else:
                legacy_unique.append(question["id"])
    counts["primary_selected"] = len(selected)
    counts["legacy_unique_sets_skipped_superseded_version"] = len(legacy_unique)
    require(len({q["id"] for q in selected}) == len(selected), "Duplicate output question IDs")
    require(len({q["family"] for q in selected}) == len(selected), "Duplicate output families")
    return selected, dict(counts), legacy_unique


def source_document(packs, report):
    sections = [
        "POINTLESS — KILDER, LICENSER OG IMPORTPROVENIENS\n\n"
        "Quizklub bruger den brugerleverede pointless_dansk_1000-pakkes nyere faktabank. "
        "v2 bruges kun til supplerende navne/aliaser for samme kanoniske entitets-id og kildeangivelse. "
        "Spørgsmål med færre end 12 forskellige gyldige svar er udeladt. "
        "Fuldstændighed er kildens erklæring inden for spørgsmålets præcise, gemte scope, ikke et "
        "uafhængigt faktatjek. Spørgsmål, scope, kilde-id'er, versioner, facit og pointproveniens er bevaret.\n\n"
        "Point er redaktionelle spilestimater, ikke målte svarprocenter eller dokumentation for en "
        "undersøgelse af 100 danskere. Der er ikke tilføjet undersøgelsesdata. "
        f"Quizklubs tilpasning: {report['selection'].get('zero_pool_below_50_adjustments', 0)} kildesvar "
        "med 0 point i facit med færre end 50 svar er sat til 1 point, "
        "så højst floor(0,02 × facitstørrelse) svar kan give nul. Originalværdierne er bevaret som "
        "source_score, source_estimated_score og source_zero_reviewed; score_adjustment forklarer ændringen. "
        "Øvrige point er uændrede. Nul er en redaktionelt vurderet sjælden svarmulighed, ikke målt hyppighed.\n\n"
        "Tekniske tilpasninger: spørgsmåls-id'er har præfikset pointless3:; sourceId bevarer det oprindelige id. "
        "family er SHA-256 af det sorterede, komplette sæt svar-id'er; prompt_family bevares særskilt. "
        "Entitetsregistret indeholder hele kildeuniverset, også entiteter uden for de valgte spørgsmål, "
        "og kun id, kanonisk tekst og dokumenterede aliaser. Deklarerede globale tvetydigheder bevares. "
        "Indeholdt kildekode er ikke udført. Ingen ProtoQA-svar er med i denne bank.\n\n"
        "De oprindelige kilde- og licenstekster nedenfor er gengivet fuldt ud. "
        "De enkelte kilders licenser og vilkår gælder fortsat; pakken har ingen fælles CC0-licens.\n\n"
        "IMPORTRESULTAT\n" + json.dumps(report, ensure_ascii=False, indent=2) + "\n"
    ]
    for pack in packs:
        sections.append(f"\n{'=' * 72}\nPAKKE: {pack['filename']}\nSHA-256: {pack['sha256']}\n"
                        f"Spileksport: {pack['stem']}_spil.json\n"
                        f"Schema: {pack['bank'].get('metadata', {}).get('schema_version', 'ikke angivet')}\n")
        for name, notice in pack["notices"]:
            sections.append(f"\n--- ORIGINAL FIL: {name} ---\n" + notice + "\n")
        sections.append("\n--- ORIGINALT KILDEREGISTER: sources ---\n" +
                        json.dumps(pack["bank"].get("sources", []), ensure_ascii=False, indent=2) + "\n")
    return "".join(sections)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    downloads = Path.home() / "Downloads"
    parser.add_argument("--primary", type=Path, default=downloads / (PRIMARY_STEM + "_pakke.zip"))
    parser.add_argument("--supplement", type=Path, default=downloads / (SUPPLEMENT_STEM + "_pakke.zip"))
    parser.add_argument("--repo", type=Path, default=Path(__file__).resolve().parents[1])
    args = parser.parse_args()
    primary = load_pack(args.primary, PRIMARY_STEM)
    supplement = load_pack(args.supplement, SUPPLEMENT_STEM)
    entities, ambiguity_report = build_registry([primary, supplement])
    questions, selection, legacy_unique = select_questions(primary, supplement, entities)
    data_dir = args.repo / "dist" / "data"
    manifest_path = data_dir / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8-sig"))
    pack = next(p for p in manifest["packs"] if p["id"] == "pointless")
    categories = collections.Counter(q["category"] for q in questions)
    pack.update({"count": len(questions), "defaultCount": len(questions), "reviewCount": 0,
                 "categories": [{"name": name, "count": count}
                                for name, count in sorted(categories.items())]})
    manifest["total"] = sum(p["count"] for p in manifest["packs"])
    manifest["defaultTotal"] = sum(p["defaultCount"] for p in manifest["packs"])
    used_ids = {a["id"] for q in questions for a in q["answers"]}
    report = {"selection": selection, "legacy_unique_sets_not_imported": legacy_unique,
              "questions": len(questions), "answer_memberships": sum(len(q["answers"]) for q in questions),
              "entities": len(entities), "entities_outside_selected_answers": len(entities) - len(used_ids),
              "registry_schema": "Array<{id:string,text:string,aliases:Array<string>}>",
              "registry_source_schema": "entities object keyed by canonical ID",
              "zero_memberships": sum(a["score"] == 0 for q in questions for a in q["answers"]),
              "questions_with_zero": sum(q["simulated_zero_count"] > 0 for q in questions),
              "questions_with_declared_global_ambiguities": sum(bool(q.get("global_ambiguities")) for q in questions),
              **ambiguity_report, "categories": dict(sorted(categories.items())),
              "manifest_total": manifest["total"], "manifest_default_total": manifest["defaultTotal"]}
    attribution_path = data_dir / "ATTRIBUTION.txt"
    attribution = attribution_path.read_text(encoding="utf-8-sig")
    section = f"""POINTLESS / FAKTABANK
Brugerleveret: pointless_dansk_1000_pakke.zip, suppleret med dokumenterede aliaser fra pointless_dansk_v2_pakke.zip.
{len(questions)} komplette spørgsmål med mindst {MIN_ANSWERS} forskellige gyldige svar i det angivne kilde-scope. Ældre v2-spørgsmål og point er ikke blandet ind i den nyere bank.
Spørgsmål, scope, kilde-id'er, versioner og svar er bevaret; id-præfiks, sætbaserede familier og kompakt entitetsregister er tilføjet.
Point er redaktionelle estimater, ikke målte procenttal eller en dokumenteret dansk spørgeskemaundersøgelse.
Quizklub-tilpasning: {selection.get('zero_pool_below_50_adjustments', 0)} redaktionelle nulpointssvar i facit med færre end 50 svar giver 1 point; originalværdier og begrundelse er bevaret i data. Øvrige point er uændrede. {report['zero_memberships']} vurderede nulpointssvar er bevaret fordelt på {report['questions_with_zero']} spørgsmål.
Kilderne har forskellige vilkår, bl.a. ODbL 1.0, CC BY, CC BY-SA, CC0, Unicode License v3 og BSD-3-Clause. Samlingen er ikke generelt CC0.
Fuld kildeangivelse, originale licenstekster fra begge pakker og importproveniens: [POINTLESS-SOURCES.txt](POINTLESS-SOURCES.txt).
"""
    pattern = r"(?m)^(?:PROTOQA / POINTLESS|POINTLESS / FAKTABANK)\r?\n[\s\S]*\Z"
    if re.search(pattern, attribution):
        attribution = re.sub(pattern, lambda _: section, attribution)
    else:
        attribution = attribution.rstrip() + "\n\n" + section
    outputs = {
        data_dir / "pointless.json": compact(questions) + "\n",
        args.repo / "dist" / "pointless-entities.js": "// Complete canonical source universe; see data/POINTLESS-SOURCES.txt.\nexport const POINTLESS_ENTITIES=" + compact(entities) + ";\n",
        manifest_path: json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        data_dir / "POINTLESS-SOURCES.txt": source_document([primary, supplement], report),
        attribution_path: attribution,
    }
    for path, content in outputs.items():
        path.write_text(content, encoding="utf-8", newline="\n")
    report["output_bytes"] = {str(path.relative_to(args.repo)): path.stat().st_size for path in outputs}
    print(json.dumps(report, ensure_ascii=True, indent=2))


if __name__ == "__main__":
    main()
