#!/usr/bin/env python3
"""Validate GovAI Delivery Kit JSON data.

Standard library only. Exits non-zero if referential integrity, required
fields, or basic source hygiene checks fail.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

REQUIRED = {
    "sources.json": ["sources"],
    "controls.json": ["families", "controls"],
    "levers.json": ["levers"],
    "risks.json": ["groups", "risks"],
    "domains.json": ["scale", "domains"],
    "cases.json": ["cases"],
}

ALLOWED_NIST = {"GOVERN", "MAP", "MEASURE", "MANAGE"}
URL_RE = re.compile(r"^https?://", re.I)
PLACEHOLDER_RE = re.compile(r"\b(TODO|TBD|FIXME|LOREM IPSUM)\b", re.I)


def load(name: str):
    path = DATA / name
    if not path.exists():
        raise AssertionError(f"missing data file: {path}")
    with path.open(encoding="utf-8") as fh:
        return json.load(fh)


def assert_unique(items, key, label, errors):
    seen = set()
    for item in items:
        ident = item.get(key)
        if not ident:
            errors.append(f"{label}: item without {key}: {item!r}")
            continue
        if ident in seen:
            errors.append(f"{label}: duplicate id {ident}")
        seen.add(ident)
    return seen


def check_refs(owner_id, field, values, valid, errors):
    if not isinstance(values, list):
        errors.append(f"{owner_id}: {field} must be a list")
        return
    for value in values:
        if value not in valid:
            errors.append(f"{owner_id}: dangling {field} reference '{value}'")


def main() -> int:
    errors: list[str] = []
    warnings: list[str] = []

    loaded = {}
    for filename, keys in REQUIRED.items():
        try:
            doc = load(filename)
            loaded[filename] = doc
            for key in keys:
                if key not in doc:
                    errors.append(f"{filename}: missing top-level key '{key}'")
        except (json.JSONDecodeError, AssertionError) as exc:
            errors.append(str(exc))

    if errors:
        for warning in warnings:
            print(f"WARNING: {warning}")
        for error in errors:
            print(f"ERROR: {error}")
        return 1

    sources = loaded["sources.json"]["sources"]
    families = loaded["controls.json"]["families"]
    controls = loaded["controls.json"]["controls"]
    levers = loaded["levers.json"]["levers"]
    groups = loaded["risks.json"]["groups"]
    risks = loaded["risks.json"]["risks"]
    domains = loaded["domains.json"]["domains"]
    cases = loaded["cases.json"]["cases"]

    source_ids = assert_unique(sources, "id", "source", errors)
    family_ids = assert_unique(families, "id", "control family", errors)
    control_ids = assert_unique(controls, "id", "control", errors)
    lever_ids = assert_unique(levers, "id", "lever", errors)
    group_ids = assert_unique(groups, "id", "risk group", errors)
    risk_ids = assert_unique(risks, "id", "risk", errors)
    domain_ids = assert_unique(domains, "id", "domain", errors)
    case_ids = assert_unique(cases, "id", "case", errors)

    for src in sources:
        sid = src.get("id", "?")
        if not src.get("title") or not src.get("publisher"):
            errors.append(f"source {sid}: title and publisher are required")
        url = src.get("url")
        if url is not None and not URL_RE.match(url):
            errors.append(f"source {sid}: url must be http(s) or null")
        if not src.get("verification"):
            errors.append(f"source {sid}: verification status is required")
        if PLACEHOLDER_RE.search(json.dumps(src, ensure_ascii=False)):
            errors.append(f"source {sid}: placeholder text found")

    for ctl in controls:
        cid = ctl.get("id", "?")
        if ctl.get("family_id") not in family_ids:
            errors.append(f"control {cid}: unknown family_id {ctl.get('family_id')}")
        for field in ("name", "description", "evidence_artifacts"):
            if not ctl.get(field):
                errors.append(f"control {cid}: missing {field}")
        check_refs(cid, "source_ids", ctl.get("source_ids", []), source_ids, errors)

    for lever in levers:
        lid = lever.get("id", "?")
        if not lever.get("evidence_status"):
            errors.append(f"lever {lid}: evidence_status is required")
        if not lever.get("actions"):
            errors.append(f"lever {lid}: actions must not be empty")

    for risk in risks:
        rid = risk.get("id", "?")
        if risk.get("group_id") not in group_ids:
            errors.append(f"risk {rid}: unknown group_id {risk.get('group_id')}")
        if not risk.get("warning_signals"):
            errors.append(f"risk {rid}: warning_signals must not be empty")
        check_refs(rid, "control_ids", risk.get("control_ids", []), control_ids, errors)
        check_refs(rid, "lever_ids", risk.get("lever_ids", []), lever_ids, errors)
        for func in risk.get("nist_functions", []):
            if func not in ALLOWED_NIST:
                errors.append(f"risk {rid}: invalid NIST function '{func}'")

    for domain in domains:
        did = domain.get("id", "?")
        levels = domain.get("levels")
        if not isinstance(levels, list) or len(levels) != 4:
            errors.append(f"domain {did}: levels must contain exactly four maturity descriptions")
        if not domain.get("evidence_prompts"):
            errors.append(f"domain {did}: evidence_prompts must not be empty")
        check_refs(did, "control_ids", domain.get("control_ids", []), control_ids, errors)
        check_refs(did, "lever_ids", domain.get("lever_ids", []), lever_ids, errors)

    for case in cases:
        cid = case.get("id", "?")
        check_refs(cid, "source_ids", case.get("source_ids", []), source_ids, errors)
        for index, fact in enumerate(case.get("facts", []), start=1):
            fid = f"{cid}.fact{index}"
            if not fact.get("text") or not fact.get("verification"):
                errors.append(f"{fid}: text and verification are required")
            check_refs(fid, "source_ids", fact.get("source_ids", []), source_ids, errors)
        if not case.get("practices"):
            errors.append(f"case {cid}: practices must not be empty")
        if not case.get("limits"):
            warnings.append(f"case {cid}: no explicit limitations listed")

    # Coverage: every control should help at least one risk or domain.
    used_controls = set()
    for risk in risks:
        used_controls.update(risk.get("control_ids", []))
    for domain in domains:
        used_controls.update(domain.get("control_ids", []))
    for cid in control_ids - used_controls:
        warnings.append(f"control {cid} is not mapped to any risk or domain")

    for warning in warnings:
        print(f"WARNING: {warning}")
    for error in errors:
        print(f"ERROR: {error}")
    if not errors:
        print(
            "OK: "
            f"{len(sources)} sources, "
            f"{len(controls)} controls, "
            f"{len(levers)} levers, "
            f"{len(risks)} risks, "
            f"{len(domains)} domains, "
            f"{len(cases)} cases."
        )
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
