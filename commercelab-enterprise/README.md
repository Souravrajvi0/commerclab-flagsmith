# CommerceLab Enterprise

A realistic, reproducible feature-flag ecosystem for demonstrating **Flag Atlas** (visual dependency
management inside Flagsmith) at a scale where dependency management actually gets hard:
**80 flags, 8 domains, 120 native prerequisite relationships**, three environments, and 19 flags
that control real, observable behaviour in the CommerceLab storefront.

CommerceLab Enterprise is a supporting demo environment. Flag Atlas is the actual submission.

---

## Contents

```
commercelab-enterprise/
  manifests/
    enterprise.json              80-feature catalog + baseline (Development) prerequisites + adjustments
    development.json             configured states / values / prerequisite diffs per environment
    staging.json
    production-demo.json
    storefront-integrations.json which flags control real storefront behaviour (+ test status)
    scale-40*.json, stress-200*.json   generated scale fixtures (synthetic, namespaced)
  scripts/
    manifest_lib.py              validation, effective-state + impact calculation (offline)
    validate_manifest.py         validate a manifest, write expected-state reports
    flagsmith_admin.py           Admin API client — ALL endpoint paths live in ENDPOINTS
    server_state.py              read actual project config from the server
    provision.py                 idempotent provisioning (dry-run / apply / apply-states / reconcile / probe)
    verify_environment.py        independent server-side verification incl. SDK effective state
    reset_demo_scenario.py       show / set / add-edge / remove-edge / reset / isolation-test
    export_snapshot.py           non-secret snapshot of a project's actual configuration
    generate_stress_fixture.py   deterministic 40- and 200-feature fixtures
  reports/                       generated reports (expected-state reports are committed)
  snapshots/                     server snapshots (git-ignored)
  .env.example                   admin credentials template (copy to .env, never commit)
```

Python 3.10+, standard library only.

## Architecture

```
manifests/*.json ──validate──▶ expected configured + effective state (offline, deterministic)
        │
        └─provision.py──▶ Flagsmith Admin API (projects, environments, tags, features,
                          feature states, fork prerequisite endpoints)
                              │
verify_environment.py ◀───────┤ reads back actual config + /api/v1/flags/ (SDK effective state)
                              │
CommerceLab storefront ◀──────┘ flagsmith SDK (browser + server), COMMERCELAB_FLAG_PROFILE=enterprise
```

- The manifest is the single source of truth. Scripts contain no feature lists.
- Native prerequisites are only ever created through the fork's supported API. Nothing is written
  to the database directly, and native validation is never bypassed.
- The storefront reads **effective** flag state from the SDK. It never re-implements dependency
  logic, so a blocked feature (configured ON, prerequisite OFF) is unavailable in the store because
  Flagsmith serves it as disabled.

## Dataset

| | Count |
|---|---|
| Features | 80 (8 domains × 10) |
| Foundations (prerequisite targets only) | 16 (2 per domain) |
| Dependents | 48 (6 per domain) |
| Independent | 16 (2 per domain) |
| Development relationships | 120 |
| Prerequisite distribution | 12 × 1, 12 × 2, 12 × 3, 12 × 4 |

Domains: payments, checkout, inventory, shipping, security, marketing, customer-experience, discovery.
The topology is bipartite (dependent → foundation), following the native one-layer rule.

**Adjustments to the supplied catalog** (it produced an 11/13/13/11 distribution). Both are recorded in `enterprise.json`:

1. `personalized_dashboard`: removed `recommendation_engine`. Recommendation widgets degrade gracefully, so it is not a hard capability prerequisite.
2. `high_value_order_verification`: added `authentication_v2`, because step-up verification needs modern authentication.

Full lists: `reports/commercelab-enterprise-catalog.md` and `reports/commercelab-enterprise-dependencies.md`.

### Tags

Every feature gets its domain tag, a role tag (`foundation` / `dependent` / `independent`), an
implementation tag (`storefront-live` / `simulated-demo`), plus `critical-infrastructure` (core
foundations only), `experimental`, `customer-facing` or `internal-capability`.

## Environments (expected, computed from the manifests)

| | Development | Staging | Production Demo |
|---|---|---|---|
| Relationships | 120 | 123 | 125 |
| Configured ON | 68 | 69 | 42 |
| Effectively ON | 59 | 68 | 39 |
| Blocked | 9 | 1 | 3 |

- **Development**: the primary demo environment. `warehouse_management` and `logistics_integration` are OFF, so 9 inventory and shipping features are configured ON but blocked. `installment_payments`, `checkout_recovery`, `personalized_offers` and `premium_support` are manually OFF.
- **Staging**: the warehouse and logistics outage is fixed, `refund_infrastructure` is OFF (so `instant_refunds` is blocked), and unreleased experiments are OFF. Extra prerequisites: `express_checkout → authentication_v2`, `wallet_payments → security_engine`, `saved_payment_methods → security_engine`.
- **Production Demo** (a demonstration environment, not real production): conservative. Recommendation, campaign and engagement foundations are not released, and most experiments are OFF. Extra prerequisites: express checkout requires authentication and security, wallet and coupons require `security_engine`, and the discount engine requires `cart_engine_v2`.

Per-feature tables: `reports/commercelab-enterprise-environments.md`. The real numbers are whatever
`verify_environment.py` reports from the server.

## Provisioning

```bash
cd commercelab-enterprise
cp .env.example .env          # fill FLAGSMITH_ADMIN_TOKEN (never commit .env)
python3 scripts/validate_manifest.py --write-reports
python3 scripts/provision.py --probe          # read-only: confirm endpoint shapes first
python3 scripts/provision.py --dry-run
python3 scripts/provision.py --apply
python3 scripts/provision.py --apply          # second run must report 0 mutations (idempotent)
python3 scripts/verify_environment.py
```

Modes:

- `--dry-run`: prints the plan and changes nothing.
- `--apply`: creates missing configuration only. It sets states only for newly created features or environments, adds missing relationships, and reports any drift without touching it.
- `--apply --apply-states`: also resets configured states and values of existing features to the manifest.
- `--apply --reconcile --i-understand-reconcile`: also replaces tag sets exactly and **removes** relationships that aren't in the manifest. It never deletes features.

The protected project `CommerceLab Store` can never be targeted. Every script refuses to mutate it.

Scale fixtures:

```bash
python3 scripts/generate_stress_fixture.py
python3 scripts/provision.py --manifest scale-40.json --apply
python3 scripts/provision.py --manifest stress-200.json --apply
```

## Demo helpers

```bash
python3 scripts/reset_demo_scenario.py show  --env Development payment_v2 express_checkout express_shipping
python3 scripts/reset_demo_scenario.py set   --env Development logistics_integration=on --apply
python3 scripts/reset_demo_scenario.py reset --env Development --relationships --apply   # back to baseline
python3 scripts/reset_demo_scenario.py isolation-test --apply   # temp edge in Dev, check Staging/Prod unchanged
```

Expected impact lists for the scenarios: `reports/commercelab-enterprise-scenario-expectations.json`.

## Storefront integration

Set `COMMERCELAB_FLAG_PROFILE=enterprise` and `FLAGSMITH_ENVIRONMENT_KEY=<Enterprise Development
client key>` in the storefront's environment. `store` (the default) keeps the original project and
behaviour. The mapping lives in `src/lib/flags/capabilities.ts`, and the list with observable
behaviour and test status is in `manifests/storefront-integrations.json` (19 flags).

During a Flagsmith outage, server evaluation times out after `FLAGSMITH_EVAL_TIMEOUT_MS` and every
optional capability resolves to OFF. Browsing, cart and the legacy checkout keep working.

All checkout behaviour is simulated. No payment is processed and no card data is collected. The
security-domain flags are demonstration capabilities only.

## Credentials

- Admin token: `commercelab-enterprise/.env` (git-ignored), read from the environment and never printed or written to reports or snapshots.
- The storefront only uses the public client-side environment key.

## Known limitations

See `reports/known-limitations.md` once it has been generated on the VM. Before the first live run:
- The fork's prerequisite endpoint paths and response shapes must be confirmed (`--probe`).
- Whether a second project can be created on this installation must be confirmed. The old docs claim OSS allows only one.
- Whether the SDK flags endpoint applies native prerequisites must be verified with `verify_environment.py`.
