"""Read the actual server-side configuration of one project (read-only)."""

from __future__ import annotations

import os
import sys
from dataclasses import dataclass, field

from flagsmith_admin import (
    ApiError,
    FlagsmithAdmin,
    dependency_prereq_id,
    feature_state_feature_id,
)


@dataclass
class ServerEnv:
    id: int
    name: str
    api_key: str
    states: dict[str, dict] = field(default_factory=dict)  # feature name -> {id, enabled, value}
    edges: set[tuple[str, str]] = field(default_factory=set)
    edge_rows: list[tuple[str, str]] = field(default_factory=list)  # raw rows, to detect duplicates
    edge_read_errors: list[str] = field(default_factory=list)


@dataclass
class ServerProject:
    id: int
    name: str
    organisation_id: int | None
    features: dict[str, dict] = field(default_factory=dict)  # name -> raw feature
    feature_by_id: dict[int, str] = field(default_factory=dict)
    tags: dict[str, dict] = field(default_factory=dict)  # label -> raw tag
    tag_by_id: dict[int, str] = field(default_factory=dict)
    environments: dict[str, ServerEnv] = field(default_factory=dict)  # name -> env


def resolve_organisation(client: FlagsmithAdmin) -> int:
    env_org = os.environ.get("FLAGSMITH_ORGANISATION_ID")
    if env_org:
        return int(env_org)
    orgs = client.organisations()
    if len(orgs) == 1:
        return int(orgs[0]["id"])
    names = ", ".join(f"{o['id']}={o['name']}" for o in orgs)
    print(f"Multiple organisations ({names}); set FLAGSMITH_ORGANISATION_ID.", file=sys.stderr)
    raise SystemExit(2)


def find_project(client: FlagsmithAdmin, org_id: int, name: str) -> dict | None:
    matches = [p for p in client.projects(org_id) if p.get("name") == name]
    if len(matches) > 1:
        print(f"Found {len(matches)} projects named {name!r}; refusing to guess.", file=sys.stderr)
        raise SystemExit(2)
    return matches[0] if matches else None


def assert_not_protected(project_name: str, protected: list[str]) -> None:
    if project_name in protected:
        print(f"Refusing to mutate protected project {project_name!r}.", file=sys.stderr)
        raise SystemExit(3)


def read_project(client: FlagsmithAdmin, project: dict, *, with_states: bool = True,
                 with_edges: bool = True, env_names: list[str] | None = None) -> ServerProject:
    sp = ServerProject(id=project["id"], name=project["name"], organisation_id=project.get("organisation"))
    for t in client.tags(sp.id):
        sp.tags[t["label"]] = t
        sp.tag_by_id[t["id"]] = t["label"]
    for f in client.features(sp.id):
        sp.features[f["name"]] = f
        sp.feature_by_id[f["id"]] = f["name"]
    for e in client.environments(sp.id):
        if env_names and e["name"] not in env_names:
            continue
        env = ServerEnv(id=e["id"], name=e["name"], api_key=e["api_key"])
        sp.environments[e["name"]] = env
        if with_states:
            for row in client.environment_feature_states(env.api_key):
                fid = feature_state_feature_id(row)
                name = sp.feature_by_id.get(fid)
                if name:
                    env.states[name] = {"id": row["id"], "enabled": bool(row.get("enabled")),
                                        "value": row.get("feature_state_value")}
        if with_edges:
            for name, f in sp.features.items():
                try:
                    rows = client.dependencies(env.api_key, f["id"])
                except ApiError as err:
                    env.edge_read_errors.append(f"{name}: {err}")
                    continue
                for row in rows or []:
                    pid = dependency_prereq_id(row)
                    pname = sp.feature_by_id.get(pid) if pid is not None else None
                    if pname:
                        env.edges.add((name, pname))
                        env.edge_rows.append((name, pname))
                    else:
                        env.edge_read_errors.append(f"{name}: unrecognised dependency row {row!r}")
    return sp


def feature_tag_labels(sp: ServerProject, feature: dict) -> set[str]:
    out = set()
    for t in feature.get("tags", []) or []:
        tid = t if isinstance(t, int) else t.get("id")
        if tid in sp.tag_by_id:
            out.add(sp.tag_by_id[tid])
    return out
