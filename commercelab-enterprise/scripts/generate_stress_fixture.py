#!/usr/bin/env python3
"""Deterministically generate the medium (40) and large (200) scale fixtures.

Writes manifests/scale-40.json + scale-40.development.json and
manifests/stress-200.json + stress-200.development.json. Re-running produces identical files.

Fixture features are namespaced (s40_*, s200_*) and tagged simulated-demo. They are synthetic
stress-test data and must never be presented as real storefront functionality.

  python3 scripts/generate_stress_fixture.py
  python3 scripts/validate_manifest.py --manifest scale-40.json
  python3 scripts/provision.py --manifest scale-40.json --apply
"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "manifests"

DOMAINS_200 = [
    "payments", "checkout", "inventory", "shipping", "security", "marketing", "loyalty", "search",
    "reviews", "pricing", "tax", "returns", "notifications", "analytics", "b2b", "marketplace",
    "subscriptions", "gift_cards", "localization", "support",
]
DOMAINS_40 = ["payments", "checkout", "inventory", "shipping"]

FOUNDATION_TEMPLATES = [("core", "Core {d} platform capability"), ("data_platform", "{d} data and integration platform")]
DEPENDENT_TEMPLATES = [
    ("automation", "Automated {d} workflows"), ("insights", "{d} insights and reporting"),
    ("self_service", "Customer self-service for {d}"), ("notifications", "{d} event notifications"),
    ("api_v2", "Public API v2 for {d}"), ("bulk_actions", "Bulk operations for {d}"),
]
INDEPENDENT_TEMPLATES = [("ui_refresh", "Visual refresh of {d} screens"), ("help_content", "Help content for {d}")]


def build(prefix: str, project: str, domains: list[str], pattern: list[int], label: str, fname: str) -> tuple[dict, dict, str]:
    features = []
    foundations: list[list[str]] = []
    for d in domains:
        fd = []
        for slug, desc in FOUNDATION_TEMPLATES:
            name = f"{prefix}_{d}_{slug}"
            fd.append(name)
            features.append({"name": name, "domain": d, "role": "foundation", "implementation": "simulated-demo",
                             "extra_tags": ["internal-capability"], "prerequisites": [],
                             "description": f"{desc.format(d=d.replace('_', ' '))}. Synthetic {label} stress-test foundation."})
        foundations.append(fd)

    n_dom = len(domains)
    dep_index = 0
    for di, d in enumerate(domains):
        for ti, (slug, desc) in enumerate(DEPENDENT_TEMPLATES):
            count = pattern[dep_index % len(pattern)]
            # own-domain foundations first, then deterministic cross-domain foundations
            candidates = list(foundations[di])
            step = 1
            while len(candidates) < count:
                # cycles through every OTHER domain as step grows (never the own domain)
                other = foundations[(di + 1 + ((ti + step - 1) % (n_dom - 1))) % n_dom]
                for f in other:
                    if f not in candidates and len(candidates) < count:
                        candidates.append(f)
                step += 1
            prereqs = [foundations[di][ti % 2]] if count == 1 else candidates[:count]
            features.append({"name": f"{prefix}_{d}_{slug}", "domain": d, "role": "dependent",
                             "implementation": "simulated-demo", "extra_tags": [], "prerequisites": prereqs,
                             "description": f"{desc.format(d=d.replace('_', ' '))}. Synthetic {label} stress-test dependent."})
            dep_index += 1
        for slug, desc in INDEPENDENT_TEMPLATES:
            features.append({"name": f"{prefix}_{d}_{slug}", "domain": d, "role": "independent",
                             "implementation": "simulated-demo", "extra_tags": [], "prerequisites": [],
                             "description": f"{desc.format(d=d.replace('_', ' '))}. Synthetic {label} stress-test independent."})

    rels = sum(len(f["prerequisites"]) for f in features)
    env_file = f"{fname}.development.json"
    manifest = {
        "schema_version": 1,
        "project": project,
        "protected_projects": ["CommerceLab Store", "CommerceLab Enterprise"],
        "fixture": True,
        "environments": [{"key": "development", "name": "Development", "file": env_file}],
        "domains": domains,
        "roles": ["foundation", "dependent", "independent"],
        "implementations": ["storefront-live", "simulated-demo"],
        "extra_tag_vocabulary": ["critical-infrastructure", "experimental", "customer-facing", "internal-capability"],
        "targets": {
            "features": len(features),
            "per_domain": 10,
            "per_domain_roles": {"foundation": 2, "dependent": 6, "independent": 2},
            "foundation": 2 * n_dom, "dependent": 6 * n_dom, "independent": 2 * n_dom,
            "development_relationships": rels,
        },
        "features": features,
    }
    names_f = [f["name"] for f in features if f["role"] == "foundation"]
    names_d = [f["name"] for f in features if f["role"] == "dependent"]
    names_i = [f["name"] for f in features if f["role"] == "independent"]
    disabled = names_f[4::5] + names_d[6::7] + names_i[1::2]
    env = {"environment": "development", "name": "Development",
           "purpose": f"Synthetic {label} scale fixture for Flag Atlas performance testing. Not storefront functionality.",
           "default_enabled": True, "disabled": disabled, "values": {},
           "prerequisite_changes": {"add": [], "remove": []}}
    return manifest, env, env_file


def main() -> int:
    for prefix, project, domains, pattern, label, fname in (
        ("s40", "CommerceLab Scale 40", DOMAINS_40, [2, 3, 2, 2, 3, 1], "medium", "scale-40"),
        ("s200", "CommerceLab Stress 200", DOMAINS_200, [1, 2, 3, 4], "large", "stress-200"),
    ):
        manifest, env, env_file = build(prefix, project, domains, pattern, label, fname)
        (OUT / f"{fname}.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        (OUT / env_file).write_text(json.dumps(env, indent=2) + "\n", encoding="utf-8")
        print(f"{fname}: {len(manifest['features'])} features, "
              f"{manifest['targets']['development_relationships']} relationships -> manifests/{fname}.json, manifests/{env_file}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
