#!/usr/bin/env python3
"""Export a non-secret snapshot of a project's actual server configuration.

Writes snapshots/<project>-<timestamp>.json with features, tags, descriptions, per-environment
configured states and prerequisite relationships. Environment API keys and tokens are NOT written.

  python3 scripts/export_snapshot.py                    # project from enterprise.json
  python3 scripts/export_snapshot.py --project "CommerceLab Stress 200"
"""

from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from flagsmith_admin import FlagsmithAdmin  # noqa: E402
from manifest_lib import ROOT, load_manifest  # noqa: E402
from server_state import feature_tag_labels, find_project, read_project, resolve_organisation  # noqa: E402

SNAP_DIR = ROOT / "snapshots"


def export(client: FlagsmithAdmin, project: dict, manifest=None) -> Path:
    sp = read_project(client, project, with_states=True, with_edges=True)
    data = {
        "exported_at": datetime.now(timezone.utc).isoformat(),
        "project": {"id": sp.id, "name": sp.name},
        "features": [
            {"id": f["id"], "name": n, "description": f.get("description"),
             "tags": sorted(feature_tag_labels(sp, f))}
            for n, f in sorted(sp.features.items())
        ],
        "environments": {
            name: {
                "id": env.id,
                "states": {n: {"enabled": s["enabled"], "value": s["value"]} for n, s in sorted(env.states.items())},
                "relationships": sorted([list(e) for e in env.edges]),
                "relationship_count": len(env.edges),
                "edge_read_errors": env.edge_read_errors,
            }
            for name, env in sp.environments.items()
        },
    }
    SNAP_DIR.mkdir(parents=True, exist_ok=True)
    ts = datetime.now().strftime("%Y%m%d-%H%M%S")
    path = SNAP_DIR / f"{sp.name.lower().replace(' ', '-')}-{ts}.json"
    path.write_text(json.dumps(data, indent=2, default=str), encoding="utf-8")
    return path


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--manifest", default="enterprise.json")
    ap.add_argument("--project")
    args = ap.parse_args()
    name = args.project or load_manifest(args.manifest).project
    client = FlagsmithAdmin.from_env(dry_run=True)
    project = find_project(client, resolve_organisation(client), name)
    if not project:
        print(f"Project {name!r} not found", file=sys.stderr)
        return 1
    print(export(client, project))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
