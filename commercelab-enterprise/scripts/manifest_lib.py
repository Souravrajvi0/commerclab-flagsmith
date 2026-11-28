"""Manifest loading, validation and expected-state calculation for CommerceLab fixtures.

Pure standard library. No network access. The same code is used by the validator,
the provisioner (to compute the plan) and the verifier (to compute expectations).
"""

from __future__ import annotations

import json
import re
from collections import Counter, defaultdict
from dataclasses import dataclass, field
from pathlib import Path
from typing import Iterable

ROOT = Path(__file__).resolve().parent.parent
MANIFEST_DIR = ROOT / "manifests"
REPORT_DIR = ROOT / "reports"

NAME_RE = re.compile(r"^[a-z0-9][a-z0-9_]*$")

Edge = tuple[str, str]  # (dependent, prerequisite)


@dataclass
class EnvironmentConfig:
    key: str
    name: str
    purpose: str
    enabled: dict[str, bool]
    values: dict[str, str]
    edges: set[Edge]
    added: list[dict]
    removed: list[dict]


@dataclass
class Manifest:
    path: Path
    raw: dict
    features: list[dict]
    by_name: dict[str, dict]
    base_edges: set[Edge]
    environments: dict[str, EnvironmentConfig] = field(default_factory=dict)
    errors: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)

    @property
    def project(self) -> str:
        return self.raw["project"]

    @property
    def protected_projects(self) -> list[str]:
        return list(self.raw.get("protected_projects", ["CommerceLab Store"]))

    def names_by_role(self, role: str) -> list[str]:
        return [f["name"] for f in self.features if f["role"] == role]

    def tags_for(self, feature: dict) -> list[str]:
        tags = [feature["domain"], feature["role"], feature["implementation"]]
        tags += feature.get("extra_tags", [])
        seen: list[str] = []
        for t in tags:
            if t not in seen:
                seen.append(t)
        return seen

    def all_tags(self) -> list[str]:
        out: list[str] = []
        for f in self.features:
            for t in self.tags_for(f):
                if t not in out:
                    out.append(t)
        return out


# --------------------------------------------------------------------------- loading


def load_manifest(path: str | Path | None = None) -> Manifest:
    p = Path(path) if path else MANIFEST_DIR / "enterprise.json"
    if not p.is_absolute() and not p.exists():
        p = MANIFEST_DIR / p
    raw = json.loads(p.read_text(encoding="utf-8"))
    features = raw.get("features", [])
    by_name: dict[str, dict] = {}
    m = Manifest(path=p, raw=raw, features=features, by_name=by_name, base_edges=set())
    for f in features:
        if f["name"] in by_name:
            m.errors.append(f"duplicate feature name: {f['name']}")
        by_name[f["name"]] = f
        for pre in f.get("prerequisites", []):
            if (f["name"], pre) in m.base_edges:
                m.errors.append(f"duplicate edge {f['name']} -> {pre}")
            m.base_edges.add((f["name"], pre))

    for env in raw.get("environments", []):
        env_path = p.parent / env["file"]
        if not env_path.exists():
            m.errors.append(f"environment file missing: {env_path.name}")
            continue
        m.environments[env["key"]] = _load_env(m, env, json.loads(env_path.read_text(encoding="utf-8")))
    return m


def _load_env(m: Manifest, env_meta: dict, data: dict) -> EnvironmentConfig:
    key = env_meta["key"]
    default = bool(data.get("default_enabled", False))
    enabled = {f["name"]: default for f in m.features}
    for listname, state in (("enabled", True), ("disabled", False)):
        items = data.get(listname, [])
        dupes = [n for n, c in Counter(items).items() if c > 1]
        for d in dupes:
            m.errors.append(f"[{key}] '{d}' listed twice in {listname}")
        for n in items:
            if n not in m.by_name:
                m.errors.append(f"[{key}] unknown feature in {listname}: {n}")
            else:
                enabled[n] = state
    both = set(data.get("enabled", [])) & set(data.get("disabled", []))
    for n in both:
        m.errors.append(f"[{key}] '{n}' is in both enabled and disabled")

    values = {}
    for n, v in (data.get("values") or {}).items():
        if n not in m.by_name:
            m.errors.append(f"[{key}] value for unknown feature {n}")
        values[n] = v
    for f in m.features:
        if f["name"] not in values and f.get("initial_value") is not None:
            values[f["name"]] = f["initial_value"]

    edges = set(m.base_edges)
    changes = data.get("prerequisite_changes") or {}
    added = changes.get("add", []) or []
    removed = changes.get("remove", []) or []
    for ch in added:
        e = (ch["feature"], ch["prerequisite"])
        if e in edges:
            m.errors.append(f"[{key}] add of existing edge {e[0]} -> {e[1]}")
        if not ch.get("reason"):
            m.errors.append(f"[{key}] add {e[0]} -> {e[1]} has no documented reason")
        edges.add(e)
    for ch in removed:
        e = (ch["feature"], ch["prerequisite"])
        if e not in edges:
            m.errors.append(f"[{key}] remove of non-existent edge {e[0]} -> {e[1]}")
        if not ch.get("reason"):
            m.errors.append(f"[{key}] remove {e[0]} -> {e[1]} has no documented reason")
        edges.discard(e)

    return EnvironmentConfig(
        key=key,
        name=env_meta.get("name", data.get("name", key)),
        purpose=data.get("purpose", ""),
        enabled=enabled,
        values=values,
        edges=edges,
        added=added,
        removed=removed,
    )


# --------------------------------------------------------------------------- graph helpers


def prereq_map(edges: Iterable[Edge]) -> dict[str, list[str]]:
    out: dict[str, list[str]] = defaultdict(list)
    for dep, pre in sorted(edges):
        out[dep].append(pre)
    return out


def dependents_map(edges: Iterable[Edge]) -> dict[str, list[str]]:
    out: dict[str, list[str]] = defaultdict(list)
    for dep, pre in sorted(edges):
        out[pre].append(dep)
    return out


def find_cycle(edges: Iterable[Edge]) -> list[str] | None:
    graph = prereq_map(edges)
    WHITE, GREY, BLACK = 0, 1, 2
    color: dict[str, int] = defaultdict(int)
    stack: list[str] = []

    def visit(n: str) -> list[str] | None:
        color[n] = GREY
        stack.append(n)
        for nxt in graph.get(n, []):
            if color[nxt] == GREY:
                return stack[stack.index(nxt):] + [nxt]
            if color[nxt] == WHITE:
                r = visit(nxt)
                if r:
                    return r
        stack.pop()
        color[n] = BLACK
        return None

    for node in list(graph):
        if color[node] == WHITE:
            r = visit(node)
            if r:
                return r
    return None


# --------------------------------------------------------------------------- validation


def validate_edges(m: Manifest, edges: set[Edge], label: str) -> list[str]:
    errs: list[str] = []
    for dep, pre in sorted(edges):
        if dep not in m.by_name:
            errs.append(f"[{label}] edge from unknown feature {dep}")
            continue
        if pre not in m.by_name:
            errs.append(f"[{label}] edge to unknown feature {pre}")
            continue
        if dep == pre:
            errs.append(f"[{label}] self-dependency on {dep}")
        if m.by_name[pre]["role"] != "foundation":
            errs.append(f"[{label}] {dep} -> {pre}: prerequisite target must be a foundation (is {m.by_name[pre]['role']})")
        if m.by_name[dep]["role"] != "dependent":
            errs.append(f"[{label}] {dep} -> {pre}: only dependent features may have prerequisites (is {m.by_name[dep]['role']})")
    pm = prereq_map(edges)
    # nested chain: a prerequisite that itself has prerequisites (native one-layer rule)
    for dep, pre in sorted(edges):
        if pm.get(pre):
            errs.append(f"[{label}] nested chain: {dep} -> {pre} -> {pm[pre]}")
    cyc = find_cycle(edges)
    if cyc:
        errs.append(f"[{label}] cycle: {' -> '.join(cyc)}")
    for name in m.names_by_role("dependent"):
        if not pm.get(name):
            errs.append(f"[{label}] dependent {name} has no prerequisites")
    return errs


def validate(m: Manifest) -> list[str]:
    errs = list(m.errors)
    raw = m.raw
    domains = raw.get("domains", [])
    roles = raw.get("roles", ["foundation", "dependent", "independent"])
    impls = raw.get("implementations", ["storefront-live", "simulated-demo"])
    vocab = set(raw.get("extra_tag_vocabulary", []))
    targets = raw.get("targets", {})

    for f in m.features:
        n = f.get("name", "")
        if not NAME_RE.match(n):
            errs.append(f"invalid feature name: {n!r}")
        if f.get("domain") not in domains:
            errs.append(f"{n}: unknown domain {f.get('domain')}")
        if f.get("role") not in roles:
            errs.append(f"{n}: unknown role {f.get('role')}")
        if f.get("implementation") not in impls:
            errs.append(f"{n}: unknown implementation {f.get('implementation')}")
        for t in f.get("extra_tags", []):
            if vocab and t not in vocab:
                errs.append(f"{n}: extra tag {t} not in vocabulary")
        if not (f.get("description") or "").strip() or len(f["description"]) < 20:
            errs.append(f"{n}: description missing or too short")
        if f.get("role") in ("foundation", "independent") and f.get("prerequisites"):
            errs.append(f"{n}: {f['role']} features must not have prerequisites in the baseline")
        if "critical-infrastructure" in f.get("extra_tags", []) and f.get("role") != "foundation":
            errs.append(f"{n}: critical-infrastructure is reserved for foundations")

    role_counts = Counter(f["role"] for f in m.features)
    if "features" in targets and len(m.features) != targets["features"]:
        errs.append(f"expected {targets['features']} features, found {len(m.features)}")
    for role in roles:
        if role in targets and role_counts[role] != targets[role]:
            errs.append(f"expected {targets[role]} {role} features, found {role_counts[role]}")
    if "per_domain" in targets:
        dc = Counter(f["domain"] for f in m.features)
        for d in domains:
            if dc[d] != targets["per_domain"]:
                errs.append(f"domain {d}: expected {targets['per_domain']} features, found {dc[d]}")
    if "per_domain_roles" in targets:
        drc = Counter((f["domain"], f["role"]) for f in m.features)
        for d in domains:
            for role, want in targets["per_domain_roles"].items():
                if drc[(d, role)] != want:
                    errs.append(f"domain {d}: expected {want} {role}, found {drc[(d, role)]}")

    errs += validate_edges(m, m.base_edges, "baseline")

    if "development_relationships" in targets and len(m.base_edges) != targets["development_relationships"]:
        errs.append(f"expected {targets['development_relationships']} baseline relationships, found {len(m.base_edges)}")
    rng = targets.get("development_relationships_range")
    if rng and not (rng[0] <= len(m.base_edges) <= rng[1]):
        errs.append(f"baseline relationships {len(m.base_edges)} outside range {rng}")
    if "prerequisite_distribution" in targets:
        dist = distribution(m.base_edges)
        want = {int(k): v for k, v in targets["prerequisite_distribution"].items()}
        if dist != want:
            errs.append(f"prerequisite distribution {dist} != target {want}")

    deps_of = dependents_map(m.base_edges)
    for name in m.names_by_role("foundation"):
        if not deps_of.get(name):
            errs.append(f"foundation {name} has no dependents (would break the connected count)")
    for name in m.names_by_role("independent"):
        if any(name in e for e in m.base_edges):
            errs.append(f"independent {name} participates in a relationship")

    for key, env in m.environments.items():
        errs += validate_edges(m, env.edges, key)

    integ_path = m.path.parent / "storefront-integrations.json"
    if raw.get("project") == "CommerceLab Enterprise" and integ_path.exists():
        integ = json.loads(integ_path.read_text(encoding="utf-8"))
        live_manifest = {f["name"] for f in m.features if f["implementation"] == "storefront-live"}
        live_integ = {i["feature"] for i in integ.get("integrations", [])}
        for n in sorted(live_manifest - live_integ):
            errs.append(f"{n} is tagged storefront-live but has no entry in storefront-integrations.json")
        for n in sorted(live_integ - live_manifest):
            errs.append(f"{n} is in storefront-integrations.json but not tagged storefront-live")
    return errs


def distribution(edges: Iterable[Edge]) -> dict[int, int]:
    counts = Counter(len(v) for v in prereq_map(edges).values())
    return dict(sorted(counts.items()))


# --------------------------------------------------------------------------- effective state


def effective_states(enabled: dict[str, bool], edges: Iterable[Edge]) -> dict[str, dict]:
    """Expected effective state given configured states and prerequisite edges.

    A feature is effectively enabled when it is configured enabled AND every
    prerequisite is effectively enabled. Works for any acyclic depth even though
    the native model is one layer.
    """
    pm = prereq_map(edges)
    memo: dict[str, bool] = {}

    def eff(n: str, trail: tuple = ()) -> bool:
        if n in memo:
            return memo[n]
        if n in trail:
            raise ValueError(f"cycle at {n}")
        ok = bool(enabled.get(n, False)) and all(eff(p, trail + (n,)) for p in pm.get(n, []))
        memo[n] = ok
        return ok

    out = {}
    for n in enabled:
        e = eff(n)
        unsatisfied = [p for p in pm.get(n, []) if not eff(p)]
        if not enabled[n]:
            status = "disabled"
        elif e:
            status = "enabled"
        else:
            status = "blocked"
        out[n] = {
            "configured": bool(enabled[n]),
            "effective": e,
            "status": status,
            "prerequisites": pm.get(n, []),
            "unsatisfied": unsatisfied,
        }
    return out


def impact_of(enabled: dict[str, bool], edges: set[Edge], changes: dict[str, bool]) -> dict:
    before = effective_states(enabled, edges)
    after_cfg = dict(enabled)
    after_cfg.update(changes)
    after = effective_states(after_cfg, edges)
    newly_blocked, newly_enabled, already_disabled, still_blocked = [], [], [], []
    for n in sorted(enabled):
        if n in changes:
            continue
        b, a = before[n], after[n]
        if b["effective"] and not a["effective"]:
            newly_blocked.append(n)
        elif not b["effective"] and a["effective"]:
            newly_enabled.append(n)
        elif b["status"] == "disabled" and _touches(n, changes, edges):
            already_disabled.append(n)
        elif b["status"] == "blocked" and a["status"] == "blocked" and _touches(n, changes, edges):
            still_blocked.append({"feature": n, "unsatisfied_after": a["unsatisfied"]})
    return {
        "changes": changes,
        "newly_blocked": newly_blocked,
        "newly_enabled": newly_enabled,
        "already_disabled_dependents": already_disabled,
        "still_blocked_dependents": still_blocked,
    }


def _touches(n: str, changes: dict[str, bool], edges: set[Edge]) -> bool:
    return any((n, c) in edges for c in changes)


def summarize(m: Manifest, env: EnvironmentConfig) -> dict:
    states = effective_states(env.enabled, env.edges)
    deps_of = dependents_map(env.edges)
    connected = {d for d, _ in env.edges} | {p for _, p in env.edges}
    top5 = sorted(deps_of.items(), key=lambda kv: (-len(kv[1]), kv[0]))[:5]
    c = Counter(s["status"] for s in states.values())
    return {
        "environment": env.name,
        "total_features": len(m.features),
        "connected_features": len(connected),
        "unconnected_features": len(m.features) - len(connected),
        "relationships": len(env.edges),
        "foundations": len(m.names_by_role("foundation")),
        "dependents": len(m.names_by_role("dependent")),
        "independents": len(m.names_by_role("independent")),
        "prerequisite_distribution": distribution(env.edges),
        "top5_depended_on": [{"feature": k, "dependents": len(v)} for k, v in top5],
        "configured_enabled": sum(1 for s in states.values() if s["configured"]),
        "configured_disabled": sum(1 for s in states.values() if not s["configured"]),
        "effectively_enabled": c["enabled"],
        "blocked": c["blocked"],
        "blocked_features": sorted(n for n, s in states.items() if s["status"] == "blocked"),
        "unknown": 0,
    }
