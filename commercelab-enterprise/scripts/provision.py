#!/usr/bin/env python3
"""Manifest-driven, idempotent provisioning of a CommerceLab fixture project in Flagsmith.

Modes
  --dry-run (default)   read the server, print the plan, change nothing
  --apply               create missing configuration (project, envs, tags, features, states of NEW
                        features/envs, missing relationships). Reports drift, never deletes.
  --apply-states        with --apply: also set configured states/values of EXISTING features to the
                        manifest baseline (use after an interrupted first run, or to restore a demo)
  --reconcile           with --apply: additionally replace tag sets exactly and REMOVE relationships
                        not in the manifest. Requires --i-understand-reconcile. Never deletes features.
  --probe               read-only: print response shapes of every endpoint used, then exit

Examples
  python3 scripts/provision.py --probe
  python3 scripts/provision.py --dry-run
  python3 scripts/provision.py --apply
  python3 scripts/provision.py --manifest stress-200.json --apply

The protected project (CommerceLab Store) can never be targeted.
"""

from __future__ import annotations

import argparse
import json
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from flagsmith_admin import ApiError, FlagsmithAdmin  # noqa: E402
from manifest_lib import REPORT_DIR, effective_states, load_manifest, summarize, validate  # noqa: E402
from server_state import (  # noqa: E402
    assert_not_protected,
    feature_tag_labels,
    find_project,
    read_project,
    resolve_organisation,
)

TAG_COLORS = {
    "payments": "#0AADDF", "checkout": "#3D4DB6", "inventory": "#8B5CF6", "shipping": "#F59E0B",
    "security": "#EF4444", "marketing": "#EC4899", "customer-experience": "#10B981", "discovery": "#06B6D4",
    "foundation": "#1F2937", "dependent": "#6B7280", "independent": "#A3A3A3",
    "storefront-live": "#16A34A", "simulated-demo": "#9CA3AF",
    "critical-infrastructure": "#B91C1C", "experimental": "#D97706",
    "customer-facing": "#2563EB", "internal-capability": "#4B5563",
}
DEFAULT_TAG_COLOR = "#64748B"


def log(stage: str, msg: str = "") -> None:
    print(f"\n== {stage} {msg}".rstrip())


def probe(client: FlagsmithAdmin, project_name: str) -> int:
    def shape(x):
        if isinstance(x, list):
            return f"list[{len(x)}] first keys={sorted(x[0].keys()) if x and isinstance(x[0], dict) else x[:1]}"
        if isinstance(x, dict):
            return f"dict keys={sorted(x.keys())}"
        return repr(x)[:200]

    orgs = client.organisations()
    print("organisations:", [(o["id"], o["name"]) for o in orgs])
    org_id = resolve_organisation(client)
    projects = client.projects(org_id)
    print("projects:", [(p["id"], p["name"]) for p in projects])
    proj = next((p for p in projects if p["name"] == project_name), None)
    if not proj:
        print(f"target project {project_name!r} not found (will be created on --apply)")
        proj = next((p for p in projects if p["name"] == "CommerceLab Store"), None)
        if proj:
            print("probing READ-ONLY shapes using 'CommerceLab Store'")
    if not proj:
        return 0
    envs = client.environments(proj["id"])
    print("environments:", [(e["id"], e["name"]) for e in envs])
    feats = client.features(proj["id"])
    print("features:", len(feats), shape(feats))
    print("tags:", shape(client.tags(proj["id"])))
    if envs:
        key = envs[0]["api_key"]
        print("feature states:", shape(client.environment_feature_states(key)))
        for f in feats:
            try:
                deps = client.dependencies(key, f["id"])
            except ApiError as e:
                print(f"dependencies({f['name']}): ERROR {e}")
                break
            if deps:
                print(f"dependencies({f['name']}):", json.dumps(deps, indent=1)[:800])
                break
        else:
            print("no feature with dependencies found in first environment")
        flags = client.sdk_flags(key)
        print("sdk flags:", shape(flags))
        if isinstance(flags, list) and flags:
            print("  sample:", json.dumps(flags[0])[:400])
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--manifest", default="enterprise.json")
    ap.add_argument("--project", help="override project name from manifest")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--apply-states", action="store_true")
    ap.add_argument("--reconcile", action="store_true")
    ap.add_argument("--i-understand-reconcile", action="store_true")
    ap.add_argument("--probe", action="store_true")
    ap.add_argument("--skip-sdk-check", action="store_true")
    ap.add_argument("--verbose", action="store_true")
    args = ap.parse_args()

    if args.apply and args.dry_run:
        ap.error("choose --dry-run or --apply")
    if args.reconcile and not (args.apply and args.i_understand_reconcile):
        ap.error("--reconcile requires --apply and --i-understand-reconcile")

    started = time.time()
    # 1. validate
    log("1. validate manifest")
    m = load_manifest(args.manifest)
    errs = validate(m)
    if errs:
        for e in errs:
            print("  -", e)
        print("Manifest invalid; nothing done.")
        return 1
    project_name = args.project or m.project
    assert_not_protected(project_name, m.protected_projects)
    print(f"  ok: {len(m.features)} features, {len(m.base_edges)} baseline relationships, project {project_name!r}")

    # 2. authenticate
    log("2. authenticate")
    client = FlagsmithAdmin.from_env(dry_run=not args.apply, verbose=args.verbose)
    if args.probe:
        return probe(client, project_name)
    org_id = resolve_organisation(client)
    print(f"  organisation {org_id}; mode={'APPLY' if args.apply else 'DRY-RUN'}")

    report: dict = {"manifest": m.path.name, "project": project_name, "mode": "apply" if args.apply else "dry-run",
                    "started": datetime.now(timezone.utc).isoformat(), "created": {}, "drift": {}, "errors": []}

    # 3. project
    log("3. project")
    project = find_project(client, org_id, project_name)
    if not project:
        try:
            project = client.create_project(project_name, org_id)
        except ApiError as e:
            print(f"  Project creation refused: {e}")
            print("  STOP. Do not fall back to the protected project. Report this limitation.")
            report["errors"].append(f"project creation refused: {e}")
            _save_report(report, project_name)
            return 4
        report["created"]["project"] = project_name
        if project is None:  # dry run
            _plan_from_scratch(m)
            return 0
    else:
        print(f"  found project {project['id']} {project['name']!r}")
    assert_not_protected(project["name"], m.protected_projects)
    pid = project["id"]

    # read current state (states/edges read after envs exist)
    sp = read_project(client, project, with_states=False, with_edges=False)

    # 4. environments
    log("4. environments")
    new_envs: set[str] = set()
    for key, env in m.environments.items():
        if env.name in sp.environments:
            print(f"  exists: {env.name}")
            continue
        created = client.create_environment(env.name, pid)
        new_envs.add(env.name)
        report["created"].setdefault("environments", []).append(env.name)

    # 5. tags
    log("5. tags")
    for label in m.all_tags():
        if label not in sp.tags:
            client.create_tag(pid, label, TAG_COLORS.get(label, DEFAULT_TAG_COLOR))
            report["created"].setdefault("tags", []).append(label)
    if args.apply:
        sp = read_project(client, project, with_states=False, with_edges=False)
    tag_id = {label: t["id"] for label, t in sp.tags.items()}

    # 6/7. features + descriptions/tags
    log("6. features", f"({len(m.features)} in manifest, {len(sp.features)} on server)")
    new_features: set[str] = set()
    for f in m.features:
        want_tags = [tag_id[t] for t in m.tags_for(f) if t in tag_id]
        if f["name"] not in sp.features:
            payload = {"name": f["name"], "description": f["description"], "project": pid, "type": "STANDARD",
                       "default_enabled": False, "tags": want_tags}
            if f.get("initial_value") is not None:
                payload["initial_value"] = f["initial_value"]
            client.create_feature(pid, payload)
            new_features.add(f["name"])
            continue
        server_f = sp.features[f["name"]]
        have_labels = feature_tag_labels(sp, server_f)
        want_labels = set(m.tags_for(f))
        patch: dict = {}
        if (server_f.get("description") or "") != f["description"]:
            patch["description"] = f["description"]
        if args.reconcile and have_labels != want_labels:
            patch["tags"] = want_tags
        elif not want_labels <= have_labels:
            patch["tags"] = sorted({tag_id[t] for t in want_labels | have_labels if t in tag_id})
        if patch:
            client.update_feature(pid, server_f["id"], patch, f["name"])
            report["drift"].setdefault("feature_metadata", []).append({"feature": f["name"], "fields": list(patch)})
        extra = have_labels - want_labels
        if extra and not args.reconcile:
            report["drift"].setdefault("extra_tags", []).append({"feature": f["name"], "tags": sorted(extra)})
    report["created"]["features"] = sorted(new_features)
    manifest_names = {f["name"] for f in m.features}
    unexpected = sorted(set(sp.features) - manifest_names)
    if unexpected:
        print(f"  NOTE: {len(unexpected)} server features not in manifest (left untouched): {unexpected}")
        report["drift"]["unexpected_features"] = unexpected

    if not args.apply:
        if new_features or new_envs:
            print(f"\n  dry-run: {len(new_features)} features / {len(new_envs)} environments would be created;"
                  " state and relationship plan for them is implied by the manifest.")
    sp = read_project(client, project, with_states=True, with_edges=True) if (args.apply or not new_envs) else sp

    # 8. environment states
    log("8. environment feature states")
    for key, env in m.environments.items():
        senv = sp.environments.get(env.name)
        if not senv:
            continue
        force = args.apply_states or args.reconcile or env.name in new_envs
        for f in m.features:
            n = f["name"]
            cur = senv.states.get(n)
            if not cur:
                if n in sp.features:
                    report["errors"].append(f"[{env.name}] no environment feature state for {n}")
                continue
            want_on = env.enabled[n]
            want_val = env.values.get(n)
            patch = {}
            if cur["enabled"] != want_on:
                patch["enabled"] = want_on
            if want_val is not None and str(cur["value"] or "") != str(want_val):
                patch["feature_state_value"] = want_val
            if not patch:
                continue
            if force or n in new_features:
                client.update_feature_state(senv.api_key, cur["id"], patch,
                                            describe=f"[{env.name}] {n}: {patch}")
            else:
                report["drift"].setdefault("states", []).append({"environment": env.name, "feature": n,
                                                                 "server": cur, "manifest": patch})
    if report["drift"].get("states"):
        print(f"  {len(report['drift']['states'])} state drift(s) reported, not changed (use --apply-states).")

    # 9/10. relationships
    log("10. prerequisite relationships")
    for key, env in m.environments.items():
        senv = sp.environments.get(env.name)
        if not senv:
            continue
        if senv.edge_read_errors:
            print(f"  [{env.name}] {len(senv.edge_read_errors)} dependency read error(s); first: {senv.edge_read_errors[0]}")
            report["errors"] += [f"[{env.name}] {e}" for e in senv.edge_read_errors]
        missing = sorted(env.edges - senv.edges)
        extra = sorted(senv.edges - env.edges)
        print(f"  [{env.name}] manifest={len(env.edges)} server={len(senv.edges)} missing={len(missing)} extra={len(extra)}")
        for dep, pre in missing:
            if dep not in sp.features or pre not in sp.features:
                continue
            try:
                client.add_dependency(senv.api_key, sp.features[dep]["id"], sp.features[pre]["id"],
                                      describe=f"[{env.name}] {dep} -> {pre}")
            except ApiError as e:
                report["errors"].append(f"[{env.name}] add {dep} -> {pre}: {e}")
                print(f"    ERROR {e}")
        report["created"].setdefault("relationships", {})[env.name] = len(missing)
        if extra:
            report["drift"].setdefault("extra_relationships", {})[env.name] = [list(e) for e in extra]
            if args.reconcile:
                for dep, pre in extra:
                    client.remove_dependency(senv.api_key, sp.features[dep]["id"], sp.features[pre]["id"],
                                             describe=f"[{env.name}] REMOVE {dep} -> {pre}")

    # 11-13. verify
    if args.apply:
        log("11. verify server-side configuration")
        sp = read_project(client, project, with_states=True, with_edges=True)
        report["verification"] = {}
        for key, env in m.environments.items():
            senv = sp.environments.get(env.name)
            if not senv:
                continue
            exp = effective_states(env.enabled, env.edges)
            v = {
                "relationships_server": len(senv.edges),
                "relationships_expected": len(env.edges),
                "missing": [list(e) for e in sorted(env.edges - senv.edges)],
                "unexpected": [list(e) for e in sorted(senv.edges - env.edges)],
                "state_mismatches": [n for n in exp if senv.states.get(n, {}).get("enabled") != exp[n]["configured"]],
                "summary": summarize(m, env),
            }
            if not args.skip_sdk_check:
                try:
                    flags = client.sdk_flags(senv.api_key)
                    served = {r["feature"]["name"]: bool(r["enabled"]) for r in flags}
                    v["sdk_effective_mismatches"] = [
                        {"feature": n, "expected": exp[n]["effective"], "served": served.get(n)}
                        for n in exp if served.get(n) != exp[n]["effective"]
                    ]
                except ApiError as e:
                    v["sdk_effective_mismatches"] = f"SDK check failed: {e}"
            report["verification"][env.name] = v
            sdk = v.get("sdk_effective_mismatches")
            sdk_txt = sdk if isinstance(sdk, str) else f"{len(sdk)} SDK effective mismatch(es)" if sdk is not None else "skipped"
            print(f"  [{env.name}] relationships {v['relationships_server']}/{v['relationships_expected']}, "
                  f"missing {len(v['missing'])}, unexpected {len(v['unexpected'])}, "
                  f"state mismatches {len(v['state_mismatches'])}, {sdk_txt}")

    report["finished"] = datetime.now(timezone.utc).isoformat()
    report["seconds"] = round(time.time() - started, 1)
    report["requests"] = client.request_count
    report["mutations"] = len(client.mutations)
    path = _save_report(report, project_name)
    print(f"\nReport: {path}")
    if args.apply:
        from export_snapshot import export  # noqa: E402

        snap = export(client, project, m)
        print(f"Snapshot: {snap}")
    return 1 if report["errors"] else 0


def _plan_from_scratch(m) -> None:
    print("\n  dry-run plan for a new project:")
    print(f"    environments: {[e.name for e in m.environments.values()]}")
    print(f"    tags: {len(m.all_tags())}")
    print(f"    features: {len(m.features)}")
    for key, env in m.environments.items():
        on = sum(env.enabled.values())
        print(f"    [{env.name}] states: {on} on / {len(env.enabled) - on} off; relationships: {len(env.edges)}")


def _save_report(report: dict, project_name: str) -> Path:
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    ts = datetime.now().strftime("%Y%m%d-%H%M%S")
    path = REPORT_DIR / f"provision-{project_name.lower().replace(' ', '-')}-{ts}.json"
    path.write_text(json.dumps(report, indent=2, default=str), encoding="utf-8")
    return path


if __name__ == "__main__":
    raise SystemExit(main())
