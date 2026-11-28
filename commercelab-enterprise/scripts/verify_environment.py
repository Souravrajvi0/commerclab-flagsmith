#!/usr/bin/env python3
"""Independently verify the server-side configuration of a fixture project against its manifest.

Read-only. Retrieves features, tags, descriptions, environments, configured states and actual
prerequisite relationships, then compares them with the manifest and with what the SDK
(/api/v1/flags/) actually serves (= effective evaluation, including native prerequisites).

  python3 scripts/verify_environment.py
  python3 scripts/verify_environment.py --manifest stress-200.json
  python3 scripts/verify_environment.py --env Development

Writes reports/verification-<project>-<timestamp>.{json,md}. Exit 0 only if everything matches.
"""

from __future__ import annotations

import argparse
import json
import sys
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from flagsmith_admin import ApiError, FlagsmithAdmin  # noqa: E402
from manifest_lib import REPORT_DIR, dependents_map, distribution, effective_states, load_manifest  # noqa: E402
from server_state import feature_tag_labels, find_project, read_project, resolve_organisation  # noqa: E402


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--manifest", default="enterprise.json")
    ap.add_argument("--env", action="append", help="environment name(s) to verify (default: all in manifest)")
    args = ap.parse_args()

    m = load_manifest(args.manifest)
    client = FlagsmithAdmin.from_env(dry_run=True)
    project = find_project(client, resolve_organisation(client), m.project)
    if not project:
        print(f"Project {m.project!r} not found", file=sys.stderr)
        return 1
    t0 = datetime.now(timezone.utc)
    sp = read_project(client, project, with_states=True, with_edges=True, env_names=args.env)

    problems: list[str] = []
    out: dict = {"project": {"id": sp.id, "name": sp.name}, "verified_at": t0.isoformat(), "environments": {}}

    # ---- project-level
    names = set(sp.features)
    want = {f["name"] for f in m.features}
    out["feature_count"] = {"server": len(names), "manifest": len(want),
                            "missing": sorted(want - names), "unexpected": sorted(names - want)}
    if names != want:
        problems.append(f"feature inventory differs: missing={sorted(want - names)} unexpected={sorted(names - want)}")
    tag_problems, desc_problems = [], []
    for f in m.features:
        sf = sp.features.get(f["name"])
        if not sf:
            continue
        have = feature_tag_labels(sp, sf)
        if have != set(m.tags_for(f)):
            tag_problems.append({"feature": f["name"], "server": sorted(have), "manifest": m.tags_for(f)})
        if (sf.get("description") or "") != f["description"]:
            desc_problems.append(f["name"])
    out["tag_mismatches"] = tag_problems
    out["description_mismatches"] = desc_problems
    if tag_problems:
        problems.append(f"{len(tag_problems)} tag mismatch(es)")
    if desc_problems:
        problems.append(f"{len(desc_problems)} description mismatch(es)")

    # ---- per environment
    for key, env in m.environments.items():
        if args.env and env.name not in args.env:
            continue
        senv = sp.environments.get(env.name)
        if not senv:
            problems.append(f"environment {env.name} missing")
            continue
        exp = effective_states(env.enabled, env.edges)
        dupes = [list(e) for e, c in Counter(senv.edge_rows).items() if c > 1]
        configured = {n: s["enabled"] for n, s in senv.states.items() if n in want}
        server_eff = effective_states({n: configured.get(n, False) for n in want}, senv.edges)
        connected = {d for d, _ in senv.edges} | {p for _, p in senv.edges}
        deps_of = dependents_map(senv.edges)
        try:
            flags = client.sdk_flags(senv.api_key)
            served = {r["feature"]["name"]: bool(r["enabled"]) for r in flags}
        except ApiError as e:
            served = None
            problems.append(f"[{env.name}] SDK flags fetch failed: {e}")
        sdk_vs_server_calc = None if served is None else [
            {"feature": n, "served": served.get(n), "calculated_from_server_config": server_eff[n]["effective"]}
            for n in sorted(want) if served.get(n) != server_eff[n]["effective"]
        ]
        state_mismatch = [{"feature": n, "server": configured.get(n), "manifest": env.enabled[n]}
                          for n in sorted(want) if configured.get(n) != env.enabled[n]]
        value_mismatch = [{"feature": n, "server": senv.states.get(n, {}).get("value"), "manifest": v}
                          for n, v in env.values.items() if str(senv.states.get(n, {}).get("value") or "") != str(v)]
        status_counts = Counter(s["status"] for s in server_eff.values())
        e_out = {
            "environment_id": senv.id,
            "total_features": len(want & names),
            "connected_features": len(connected),
            "independent_features": len((want & names) - connected),
            "relationships": len(senv.edges),
            "relationships_expected": len(env.edges),
            "duplicate_relationships": dupes,
            "missing_relationships": [list(e) for e in sorted(env.edges - senv.edges)],
            "unexpected_relationships": [list(e) for e in sorted(senv.edges - env.edges)],
            "edge_read_errors": senv.edge_read_errors,
            "foundations_used_as_prerequisite": len(deps_of),
            "dependents_with_prerequisites": len({d for d, _ in senv.edges}),
            "prerequisite_distribution": distribution(senv.edges),
            "top5_depended_on": [{"feature": k, "dependents": len(v)}
                                 for k, v in sorted(deps_of.items(), key=lambda kv: (-len(kv[1]), kv[0]))[:5]],
            "configured_enabled": sum(1 for v in configured.values() if v),
            "configured_disabled": sum(1 for v in configured.values() if not v),
            "effectively_enabled_calculated": status_counts["enabled"],
            "blocked_calculated": status_counts["blocked"],
            "blocked_features": sorted(n for n, s in server_eff.items() if s["status"] == "blocked"),
            "effectively_enabled_served_by_sdk": None if served is None else sum(1 for n in want if served.get(n)),
            "unknown_states": sorted(n for n in want if n not in configured),
            "configured_state_mismatches": state_mismatch,
            "value_mismatches": value_mismatch,
            "sdk_vs_calculated_effective_mismatches": sdk_vs_server_calc,
            "manifest_expected_blocked": sorted(n for n, s in exp.items() if s["status"] == "blocked"),
        }
        out["environments"][env.name] = e_out
        for label, items in (("duplicate relationships", dupes), ("missing relationships", e_out["missing_relationships"]),
                             ("unexpected relationships", e_out["unexpected_relationships"]),
                             ("configured state mismatches", state_mismatch), ("value mismatches", value_mismatch),
                             ("edge read errors", senv.edge_read_errors), ("unknown states", e_out["unknown_states"])):
            if items:
                problems.append(f"[{env.name}] {len(items)} {label}")
        if sdk_vs_server_calc:
            problems.append(f"[{env.name}] SDK serves {len(sdk_vs_server_calc)} flag(s) differently from the "
                            "native-prerequisite calculation — native enforcement NOT verified for these")

    # ---- isolation (structural): each env's server edges must equal its own manifest edges
    envs_present = [e for e in m.environments.values() if e.name in out["environments"]]
    out["isolation"] = {
        e.name: {"matches_own_manifest": not out["environments"][e.name]["missing_relationships"]
                 and not out["environments"][e.name]["unexpected_relationships"]}
        for e in envs_present
    }

    out["problems"] = problems
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    ts = datetime.now().strftime("%Y%m%d-%H%M%S")
    stem = REPORT_DIR / f"verification-{sp.name.lower().replace(' ', '-')}-{ts}"
    stem.with_suffix(".json").write_text(json.dumps(out, indent=2, default=str), encoding="utf-8")
    stem.with_suffix(".md").write_text(_markdown(out), encoding="utf-8")

    print(f"Project {sp.name} (id {sp.id}): {len(names)} features on server")
    for name, e in out["environments"].items():
        print(f"  [{name}] relationships {e['relationships']}/{e['relationships_expected']} connected={e['connected_features']} "
              f"configured_on={e['configured_enabled']} blocked={e['blocked_calculated']} "
              f"sdk_on={e['effectively_enabled_served_by_sdk']} dist={e['prerequisite_distribution']}")
    print(f"\nReport: {stem}.md")
    if problems:
        print("\nPROBLEMS:")
        for p in problems:
            print("  -", p)
        return 1
    print("\nALL CHECKS PASSED")
    return 0


def _markdown(out: dict) -> str:
    lines = [f"# Verification — {out['project']['name']} (id {out['project']['id']})", "",
             f"Verified at {out['verified_at']}", "",
             f"- features on server: {out['feature_count']['server']} (manifest {out['feature_count']['manifest']})",
             f"- tag mismatches: {len(out['tag_mismatches'])}", f"- description mismatches: {len(out['description_mismatches'])}", ""]
    for name, e in out["environments"].items():
        lines += [f"## {name}", "", "| Metric | Value |", "|---|---|"]
        for k in ("total_features", "connected_features", "independent_features", "relationships", "relationships_expected",
                  "prerequisite_distribution", "configured_enabled", "configured_disabled",
                  "effectively_enabled_calculated", "effectively_enabled_served_by_sdk", "blocked_calculated"):
            lines.append(f"| {k.replace('_', ' ')} | {e[k]} |")
        lines.append(f"| top 5 depended-on | {', '.join('%s (%d)' % (t['feature'], t['dependents']) for t in e['top5_depended_on'])} |")
        lines.append(f"| blocked features | {', '.join(e['blocked_features'])} |")
        for k in ("duplicate_relationships", "missing_relationships", "unexpected_relationships",
                  "configured_state_mismatches", "value_mismatches", "sdk_vs_calculated_effective_mismatches"):
            lines.append(f"| {k.replace('_', ' ')} | {len(e[k]) if isinstance(e[k], list) else e[k]} |")
        lines.append("")
    lines += ["## Problems", ""] + ([f"- {p}" for p in out["problems"]] or ["None."])
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    raise SystemExit(main())
