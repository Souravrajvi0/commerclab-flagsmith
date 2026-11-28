#!/usr/bin/env python3
"""Validate a CommerceLab fixture manifest offline and (optionally) write expected-state reports.

Usage:
  python3 scripts/validate_manifest.py                       # enterprise.json
  python3 scripts/validate_manifest.py --manifest scale-40.json
  python3 scripts/validate_manifest.py --write-reports       # writes reports/*.md + *.json

No network access. Exit code 0 = valid, 1 = invalid.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from manifest_lib import (  # noqa: E402
    REPORT_DIR,
    Manifest,
    dependents_map,
    effective_states,
    impact_of,
    load_manifest,
    prereq_map,
    summarize,
    validate,
)


def slug(s: str) -> str:
    return s.lower().replace(" ", "-")


def write_reports(m: Manifest) -> list[Path]:
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    prefix = slug(m.project)
    written: list[Path] = []

    # ---- catalog
    lines = [f"# {m.project} — feature catalog", "", f"{len(m.features)} features.", ""]
    for d in m.raw["domains"]:
        lines += [f"## {d}", "", "| Feature | Role | Implementation | Tags | Description |", "|---|---|---|---|---|"]
        for f in [x for x in m.features if x["domain"] == d]:
            lines.append(
                f"| `{f['name']}` | {f['role']} | {f['implementation']} | {', '.join(m.tags_for(f))} | {f['description']} |"
            )
        lines.append("")
    written.append(_write(REPORT_DIR / f"{prefix}-catalog.md", "\n".join(lines)))

    # ---- dependencies
    pm = prereq_map(m.base_edges)
    dm = dependents_map(m.base_edges)
    lines = [f"# {m.project} — baseline (Development) relationships", "", f"{len(m.base_edges)} relationships.", ""]
    lines += ["| # | Dependent | Prerequisite |", "|---|---|---|"]
    for i, (dep, pre) in enumerate(sorted(m.base_edges, key=lambda e: (m.by_name[e[0]]["domain"], e[0], e[1])), 1):
        lines.append(f"| {i} | `{dep}` | `{pre}` |")
    lines += ["", "## Foundations by dependent count", "", "| Foundation | Dependents |", "|---|---|"]
    for pre, deps in sorted(dm.items(), key=lambda kv: (-len(kv[1]), kv[0])):
        lines.append(f"| `{pre}` | {len(deps)} — {', '.join(deps)} |")
    if m.raw.get("adjustments"):
        lines += ["", "## Manifest adjustments vs. the supplied catalog", ""]
        for a in m.raw["adjustments"]:
            lines.append(f"- **{a['feature']}**: {a['change']}. {a['reason']}")
    written.append(_write(REPORT_DIR / f"{prefix}-dependencies.md", "\n".join(lines)))
    written.append(
        _write(
            REPORT_DIR / f"{prefix}-dependencies.json",
            json.dumps({"relationships": [{"feature": d, "prerequisite": p} for d, p in sorted(m.base_edges)],
                        "prerequisites": pm, "dependents": dm}, indent=2),
        )
    )

    # ---- environments + expected states
    env_json = {}
    lines = [f"# {m.project} — environments (expected)", ""]
    for key, env in m.environments.items():
        states = effective_states(env.enabled, env.edges)
        summary = summarize(m, env)
        env_json[key] = {"summary": summary, "states": states, "values": env.values,
                         "prerequisite_changes": {"add": env.added, "remove": env.removed}}
        lines += [f"## {env.name}", "", env.purpose, ""]
        for k in ("total_features", "connected_features", "relationships", "configured_enabled",
                  "configured_disabled", "effectively_enabled", "blocked"):
            lines.append(f"- {k.replace('_', ' ')}: **{summary[k]}**")
        lines.append(f"- prerequisite distribution: {summary['prerequisite_distribution']}")
        top5 = ", ".join("%s (%d)" % (t["feature"], t["dependents"]) for t in summary["top5_depended_on"])
        lines.append(f"- top 5 depended-on: {top5}")
        if env.added or env.removed:
            lines += ["", "Prerequisite differences from the baseline:", ""]
            for a in env.added:
                lines.append(f"- **add** `{a['feature']}` → `{a['prerequisite']}` — {a['reason']}")
            for r in env.removed:
                lines.append(f"- **remove** `{r['feature']}` → `{r['prerequisite']}` — {r['reason']}")
        lines += ["", "| Feature | Configured | Effective | Status | Unsatisfied prerequisites |", "|---|---|---|---|---|"]
        for n, s in states.items():
            lines.append(
                f"| `{n}` | {'on' if s['configured'] else 'off'} | {'on' if s['effective'] else 'off'} | {s['status']} | {', '.join(s['unsatisfied'])} |"
            )
        lines.append("")
    written.append(_write(REPORT_DIR / f"{prefix}-environments.md", "\n".join(lines)))
    written.append(_write(REPORT_DIR / f"{prefix}-expected-state.json", json.dumps(env_json, indent=2)))

    # ---- demo scenario expectations (Enterprise only)
    dev = m.environments.get("development")
    if dev and m.project == "CommerceLab Enterprise":
        scen = {
            "scenario_1_payment_v2_off": impact_of(dev.enabled, dev.edges, {"payment_v2": False}),
            "scenario_2_logistics_on": impact_of(dev.enabled, dev.edges, {"logistics_integration": True}),
            "scenario_2_logistics_and_warehouse_on": impact_of(
                dev.enabled, dev.edges, {"logistics_integration": True, "warehouse_management": True}),
            "scenario_4_same_day_delivery_prerequisites": prereq_map(dev.edges).get("same_day_delivery", []),
        }
        written.append(_write(REPORT_DIR / f"{prefix}-scenario-expectations.json", json.dumps(scen, indent=2)))
    return written


def _write(path: Path, text: str) -> Path:
    path.write_text(text + ("\n" if not text.endswith("\n") else ""), encoding="utf-8")
    return path


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--manifest", default="enterprise.json")
    ap.add_argument("--write-reports", action="store_true")
    args = ap.parse_args()

    m = load_manifest(args.manifest)
    errs = validate(m)
    print(f"Manifest: {m.path.name}  project={m.project!r}")
    print(f"  features={len(m.features)}  baseline relationships={len(m.base_edges)}")
    for key, env in m.environments.items():
        s = summarize(m, env)
        print(
            f"  [{env.name}] relationships={s['relationships']} connected={s['connected_features']} "
            f"configured_on={s['configured_enabled']} effective_on={s['effectively_enabled']} blocked={s['blocked']}"
        )
        print(f"      distribution={s['prerequisite_distribution']}")
    if errs:
        print(f"\nINVALID — {len(errs)} problem(s):")
        for e in errs:
            print(f"  - {e}")
        return 1
    print("\nVALID")
    if args.write_reports:
        for p in write_reports(m):
            print(f"  wrote {p.relative_to(p.parent.parent)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
