#!/usr/bin/env python3
"""Demo helpers: inspect, change and restore CommerceLab Enterprise environment state.

All mutating subcommands are dry-run unless --apply is given, and only ever target the
manifest project (never the protected CommerceLab Store project).

  show            python3 scripts/reset_demo_scenario.py show --env Development payment_v2 express_checkout
  set             python3 scripts/reset_demo_scenario.py set --env Development payment_v2=off --apply
  add-edge        python3 scripts/reset_demo_scenario.py add-edge --env Development payment_help_center payment_v2 --apply
  remove-edge     python3 scripts/reset_demo_scenario.py remove-edge --env Development payment_help_center payment_v2 --apply
  reset           python3 scripts/reset_demo_scenario.py reset --env Development [--relationships] --apply
  isolation-test  python3 scripts/reset_demo_scenario.py isolation-test --apply
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from flagsmith_admin import FlagsmithAdmin  # noqa: E402
from manifest_lib import effective_states, load_manifest  # noqa: E402
from server_state import assert_not_protected, find_project, read_project, resolve_organisation  # noqa: E402

TRUE = {"on", "true", "1", "enabled", "yes"}
FALSE = {"off", "false", "0", "disabled", "no"}


def env_cfg(m, name):
    for e in m.environments.values():
        if e.name == name or e.key == name:
            return e
    raise SystemExit(f"environment {name!r} not in manifest")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("command", choices=["show", "set", "add-edge", "remove-edge", "reset", "isolation-test"])
    ap.add_argument("args", nargs="*")
    ap.add_argument("--env", default="Development")
    ap.add_argument("--manifest", default="enterprise.json")
    ap.add_argument("--relationships", action="store_true", help="reset: also restore relationships")
    ap.add_argument("--allow-baseline", action="store_true", help="remove-edge: allow removing a manifest edge")
    ap.add_argument("--apply", action="store_true")
    a = ap.parse_args()

    m = load_manifest(a.manifest)
    assert_not_protected(m.project, m.protected_projects)
    client = FlagsmithAdmin.from_env(dry_run=not a.apply)
    project = find_project(client, resolve_organisation(client), m.project)
    if not project:
        raise SystemExit(f"project {m.project!r} not found")
    assert_not_protected(project["name"], m.protected_projects)
    cfg = env_cfg(m, a.env)
    need_edges = a.command in ("show", "reset", "add-edge", "remove-edge", "isolation-test")
    env_names = None if a.command == "isolation-test" else [cfg.name]
    sp = read_project(client, project, with_states=True, with_edges=need_edges, env_names=env_names)
    senv = sp.environments.get(cfg.name)
    if not senv:
        raise SystemExit(f"environment {cfg.name!r} not found on server")
    fid = {n: f["id"] for n, f in sp.features.items()}

    if a.command == "show":
        configured = {n: s["enabled"] for n, s in senv.states.items()}
        calc = effective_states(configured, senv.edges)
        served = {r["feature"]["name"]: r["enabled"] for r in client.sdk_flags(senv.api_key)}
        names = a.args or sorted(configured)
        print(f"{'feature':34} {'configured':10} {'calculated':10} {'sdk':5} unsatisfied")
        for n in names:
            c = calc.get(n)
            if not c:
                print(f"{n:34} (unknown)")
                continue
            print(f"{n:34} {str(c['configured']):10} {c['status']:10} {str(served.get(n)):5} {','.join(c['unsatisfied'])}")
        return 0

    if a.command == "set":
        for item in a.args:
            n, _, v = item.partition("=")
            if n not in senv.states or v.lower() not in TRUE | FALSE:
                raise SystemExit(f"bad assignment {item!r} (feature=on|off)")
            want = v.lower() in TRUE
            if senv.states[n]["enabled"] == want:
                print(f"  unchanged {n}={want}")
                continue
            client.update_feature_state(senv.api_key, senv.states[n]["id"], {"enabled": want},
                                        describe=f"[{cfg.name}] {n} -> {'on' if want else 'off'}")
        return 0

    if a.command in ("add-edge", "remove-edge"):
        if len(a.args) != 2:
            raise SystemExit("usage: add-edge|remove-edge FEATURE PREREQUISITE")
        dep, pre = a.args
        if dep not in fid or pre not in fid:
            raise SystemExit("unknown feature")
        if a.command == "add-edge":
            if (dep, pre) in senv.edges:
                print("  already present")
                return 0
            client.add_dependency(senv.api_key, fid[dep], fid[pre], describe=f"[{cfg.name}] add {dep} -> {pre}")
        else:
            if (dep, pre) in cfg.edges and not a.allow_baseline:
                raise SystemExit("edge is part of the manifest baseline; pass --allow-baseline (restore with reset --relationships)")
            if (dep, pre) not in senv.edges:
                print("  not present")
                return 0
            client.remove_dependency(senv.api_key, fid[dep], fid[pre], describe=f"[{cfg.name}] remove {dep} -> {pre}")
        return 0

    if a.command == "reset":
        changed = 0
        for f in m.features:
            n = f["name"]
            cur = senv.states.get(n)
            if not cur:
                continue
            patch = {}
            if cur["enabled"] != cfg.enabled[n]:
                patch["enabled"] = cfg.enabled[n]
            v = cfg.values.get(n)
            if v is not None and str(cur["value"] or "") != str(v):
                patch["feature_state_value"] = v
            if patch:
                changed += 1
                client.update_feature_state(senv.api_key, cur["id"], patch, describe=f"[{cfg.name}] {n}: {patch}")
        if a.relationships:
            for dep, pre in sorted(cfg.edges - senv.edges):
                changed += 1
                client.add_dependency(senv.api_key, fid[dep], fid[pre], describe=f"[{cfg.name}] restore {dep} -> {pre}")
            for dep, pre in sorted(senv.edges - cfg.edges):
                changed += 1
                client.remove_dependency(senv.api_key, fid[dep], fid[pre], describe=f"[{cfg.name}] remove extra {dep} -> {pre}")
        else:
            extra = senv.edges ^ cfg.edges
            if extra:
                print(f"  {len(extra)} relationship difference(s) not touched; pass --relationships to restore")
        print(f"  {changed} change(s) {'applied' if a.apply else 'planned'}")
        return 0

    if a.command == "isolation-test":
        dep, pre = "payment_help_center", "payment_v2"
        others = [e for name, e in sp.environments.items() if name != cfg.name]
        if (dep, pre) in senv.edges:
            raise SystemExit(f"{dep} -> {pre} already exists in {cfg.name}; run reset --relationships first")
        if not a.apply:
            print(f"  [dry-run] would add {dep} -> {pre} in {cfg.name}, check {[o.name for o in others]}, then remove it")
            return 0
        client.add_dependency(senv.api_key, fid[dep], fid[pre], describe=f"[{cfg.name}] TEMP add {dep} -> {pre}")
        ok = True
        try:
            sp2 = read_project(client, project, with_states=False, with_edges=True)
            if (dep, pre) not in sp2.environments[cfg.name].edges:
                print(f"  FAIL: edge not visible in {cfg.name} after creation")
                ok = False
            for o in others:
                leaked = (dep, pre) in sp2.environments[o.name].edges
                print(f"  {o.name}: {'LEAKED (not isolated)' if leaked else 'unchanged (isolated)'}")
                ok &= not leaked
        finally:
            client.remove_dependency(senv.api_key, fid[dep], fid[pre], describe=f"[{cfg.name}] TEMP remove {dep} -> {pre}")
        print("ISOLATION OK" if ok else "ISOLATION FAILED")
        return 0 if ok else 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
