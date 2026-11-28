#!/usr/bin/env python3
"""Idempotent Flagsmith bootstrap for CommerceLab Ultimate (isolated envs only)."""

from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.error
import urllib.request

FLAGS = [
    "payment_v2",
    "new_checkout",
    "cart_persistence",
    "saved_addresses",
    "inventory_reservation_v2",
    "shipping_quotes_v2",
    "promotions_engine_v2",
    "recommendations_v2",
    "loyalty_program",
    "reviews_enabled",
    "flash_sale_mode",
    "gift_options",
    "express_checkout",
    "one_click_checkout",
    "flash_sale_checkout",
    "gift_checkout",
    "premium_recommendations",
    "smart_bundle_discounts",
    "member_free_shipping",
    "coupon_stacking",
    "review_rewards",
    "checkout_upsell",
    "cart_validation_v2",
    "address_validation_v2",
    "delivery_quote_stage_v2",
    "tax_calculation_v2",
    "payment_authorization_v2",
    "order_placement_v2",
    "wishlist",
    "product_search_v2",
    "homepage_headline",
    "shipping_free_threshold",
    "max_cart_items",
    "checkout_cta_copy",
    "dark_mode",
]

# Native one-level edges (dependent -> single prerequisite each call)
NATIVE_EDGES = [
    ("express_checkout", "new_checkout"),
    ("express_checkout", "payment_v2"),
    ("one_click_checkout", "new_checkout"),
    ("one_click_checkout", "payment_v2"),
    ("gift_checkout", "gift_options"),
    ("gift_checkout", "payment_v2"),
    ("flash_sale_checkout", "flash_sale_mode"),
    ("flash_sale_checkout", "payment_v2"),
    ("premium_recommendations", "recommendations_v2"),
    ("member_free_shipping", "loyalty_program"),
    ("checkout_upsell", "new_checkout"),
    ("legacy_checkout", "payment_v2"),
]

ULTIMATE_ENVS = ["Ultimate Development", "Ultimate Staging"]


def api(method: str, url: str, token: str, data=None):
    headers = {"Authorization": f"Token {token}", "Accept": "application/json", "Content-Type": "application/json"}
    body = json.dumps(data).encode() if data is not None else None
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            raw = resp.read().decode()
            return resp.status, json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        raw = e.read().decode()
        try:
            return e.code, json.loads(raw)
        except json.JSONDecodeError:
            return e.code, {"detail": raw}


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--apply", action="store_true")
    parser.add_argument("--project-name", default="CommerceLab Store")
    args = parser.parse_args()
    if not args.dry_run and not args.apply:
        print("Pass --dry-run or --apply", file=sys.stderr)
        return 2

    base = os.environ.get("FLAGSMITH_URL", "http://127.0.0.1:8000").rstrip("/")
    token = os.environ.get("FLAGSMITH_API_TOKEN")
    if not token:
        print("Set FLAGSMITH_API_TOKEN", file=sys.stderr)
        return 1

    code, projects = api("GET", f"{base}/api/v1/projects/", token)
    project = next((p for p in (projects if isinstance(projects, list) else projects.get("results", [])) if p["name"] == args.project_name), None)
    if not project:
        print(f"Project {args.project_name} not found (OSS allows one project — use existing store).", file=sys.stderr)
        return 1
    pid = project["id"]
    print(f"Project {pid} {project['name']}")

    for name in FLAGS:
        print(f"feature {name}" + (" [dry]" if args.dry_run else ""))
        if args.apply:
            code, _ = api("POST", f"{base}/api/v1/projects/{pid}/features/", token, {"name": name, "project": pid, "type": "STANDARD"})
            if code not in (200, 201, 400):
                print(f"  warn {code}")

    code, envs = api("GET", f"{base}/api/v1/environments/?project={pid}", token)
    env_list = envs.get("results", []) if isinstance(envs, dict) else envs
    by_name = {e["name"]: e for e in env_list}
    for ename in ULTIMATE_ENVS:
        if ename not in by_name:
            if args.dry_run:
                print(f"would create env {ename}")
            else:
                code, env = api("POST", f"{base}/api/v1/environments/", token, {"name": ename, "project": pid})
                if code in (200, 201):
                    by_name[ename] = env
                    print(f"created env {ename} key={env.get('api_key')}")

    dev = by_name.get("Ultimate Development")
    if not dev and by_name.get("Development"):
        dev = by_name["Development"]
        print("Using existing Development env (Ultimate Development not created yet)")

    if dev and args.apply:
        env_key = dev["api_key"]
        code, feats = api("GET", f"{base}/api/v1/projects/{pid}/features/?page_size=200", token)
        rows = feats.get("results", feats) if isinstance(feats, dict) else feats
        name_to_id = {r["name"]: r["id"] for r in rows}
        for dep, pre in NATIVE_EDGES:
            if dep not in name_to_id or pre not in name_to_id:
                continue
            url = f"{base}/api/v1/environments/{env_key}/features/{name_to_id[dep]}/dependencies/{name_to_id[pre]}/"
            code, body = api("POST", url, token)
            print(f"edge {dep}->{pre}: {code}")

    if dev:
        print(f"\nUse environment key in .env.local: FLAGSMITH_ENVIRONMENT_KEY={dev.get('api_key')}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())