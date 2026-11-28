#!/usr/bin/env python3
"""Copy CommerceLab Store project flags into CommerceLab Enterprise (Development env).

Preserves name, type, project default_enabled, initial_value, and description from Store.
Creates missing features on Enterprise; patches project metadata when Store has non-empty
description or differing type/defaults. Syncs Development environment states for copied flags.

Does not read or mutate the CommerceLab Store project beyond GET.
"""

from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from flagsmith_admin import FlagsmithAdmin, feature_state_feature_id

STORE_PROJECT = "CommerceLab Store"
ENT_PROJECT = "CommerceLab Enterprise"
DEV_ENV_NAME = "Development"


def feature_by_name(admin: FlagsmithAdmin, pid: int) -> dict[str, dict]:
    return {f["name"]: f for f in admin.features(pid)}


def states_by_name(admin: FlagsmithAdmin, env_key: str, name_by_id: dict[int, str]) -> dict[str, dict]:
    out: dict[str, dict] = {}
    for row in admin.environment_feature_states(env_key):
        fid = feature_state_feature_id(row)
        if fid is None:
            continue
        name = name_by_id.get(fid)
        if name:
            out[name] = row
    return out


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    if not args.dry_run and not args.apply:
        print("Pass --dry-run or --apply", file=sys.stderr)
        return 2

    admin = FlagsmithAdmin.from_env(dry_run=not args.apply, verbose=False)
    org = admin.organisations()[0]["id"]
    projects = {p["name"]: p for p in admin.projects(org)}
    if STORE_PROJECT not in projects or ENT_PROJECT not in projects:
        print("Missing Store or Enterprise project", file=sys.stderr)
        return 1
    store_pid = projects[STORE_PROJECT]["id"]
    ent_pid = projects[ENT_PROJECT]["id"]

    store_env_key = next(e["api_key"] for e in admin.environments(store_pid) if e["name"] == DEV_ENV_NAME)
    ent_env_key = next(e["api_key"] for e in admin.environments(ent_pid) if e["name"] == DEV_ENV_NAME)

    store_feats = feature_by_name(admin, store_pid)
    ent_feats = feature_by_name(admin, ent_pid)
    store_id_name = {f["id"]: n for n, f in store_feats.items()}
    ent_id_name = {f["id"]: n for n, f in ent_feats.items()}

    store_states = states_by_name(admin, store_env_key, store_id_name)
    ent_states = states_by_name(admin, ent_env_key, ent_id_name)

    report = {
        "ran_at": datetime.now(timezone.utc).isoformat(),
        "store_feature_count": len(store_feats),
        "copied": [],
        "updated_metadata": [],
        "env_states_synced": [],
        "skipped": [],
        "errors": [],
    }

    for name in sorted(store_feats):
        src = store_feats[name]
        payload_create = {
            "name": name,
            "project": ent_pid,
            "type": src.get("type") or "STANDARD",
            "default_enabled": bool(src.get("default_enabled")),
        }
        if src.get("initial_value") is not None:
            payload_create["initial_value"] = src["initial_value"]
        if src.get("description"):
            payload_create["description"] = src["description"]

        if name not in ent_feats:
            admin.create_feature(ent_pid, payload_create)
            report["copied"].append(name)
            if args.apply:
                ent_feats = feature_by_name(admin, ent_pid)
        else:
            dst = ent_feats[name]
            patch: dict = {}
            if (dst.get("type") or "STANDARD") != (src.get("type") or "STANDARD"):
                patch["type"] = src.get("type") or "STANDARD"
            if dst.get("default_enabled") != src.get("default_enabled"):
                patch["default_enabled"] = bool(src.get("default_enabled"))
            if src.get("initial_value") is not None and dst.get("initial_value") != src.get("initial_value"):
                patch["initial_value"] = src["initial_value"]
            if src.get("description") and (dst.get("description") or "") != src["description"]:
                patch["description"] = src["description"]
            if patch:
                admin.update_feature(ent_pid, dst["id"], patch, name)
                report["updated_metadata"].append({"feature": name, "fields": list(patch)})
            else:
                report["skipped"].append({"feature": name, "reason": "already present on Enterprise"})

        if args.apply:
            ent_feats = feature_by_name(admin, ent_pid)
            ent_id_name = {f["id"]: n for n, f in ent_feats.items()}
            ent_states = states_by_name(admin, ent_env_key, ent_id_name)

        src_state = store_states.get(name)
        if not src_state:
            report["errors"].append(f"No Store Development state for {name}")
            continue
        ent_state = ent_states.get(name)
        if not ent_state:
            report["errors"].append(f"No Enterprise Development state for {name} after create")
            continue

        want_on = bool(src_state.get("enabled"))
        want_val = src_state.get("feature_state_value")
        patch_s: dict = {}
        if bool(ent_state.get("enabled")) != want_on:
            patch_s["enabled"] = want_on
        if want_val is not None and str(ent_state.get("feature_state_value") or "") != str(want_val):
            patch_s["feature_state_value"] = want_val
        elif want_val is None and ent_state.get("feature_state_value") not in (None, ""):
            patch_s["feature_state_value"] = None
        if patch_s:
            fs_id = ent_state["id"]
            admin.update_feature_state(
                ent_env_key,
                fs_id,
                patch_s,
                f"Enterprise Dev ← Store Dev for {name}: {patch_s}",
            )
            report["env_states_synced"].append({"feature": name, "patch": patch_s})

    out_dir = Path(__file__).resolve().parent.parent / "reports"
    out_dir.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
    out_path = out_dir / f"copy-store-flags-{stamp}.json"
    out_path.write_text(json.dumps(report, indent=2), encoding="utf-8")

    print(f"Store flags: {report['store_feature_count']}")
    print(f"Created on Enterprise: {len(report['copied'])} — {report['copied']}")
    print(f"Metadata updates: {len(report['updated_metadata'])}")
    print(f"Dev states synced: {len(report['env_states_synced'])}")
    if report["errors"]:
        print("Errors:", file=sys.stderr)
        for e in report["errors"]:
            print(f"  {e}", file=sys.stderr)
    print(f"Report: {out_path}")
    return 1 if report["errors"] and args.apply else 0


if __name__ == "__main__":
    raise SystemExit(main())