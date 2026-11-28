# VM Agent Instructions — CommerceLab Enterprise

You are the coding agent on the EC2 VM. The code for CommerceLab Enterprise was written **offline**
(no access to the VM, Flagsmith or a browser). Your job is to take it live: verify the
assumptions it makes, provision Flagsmith, deploy and verify the storefront, run the Flag Atlas
demo scenarios in a real browser, measure scale behaviour, and report honestly.

Read `commercelab-enterprise/README.md` first. The original master prompt is the source of
requirements. This file says what is already done, what is unverified, and what you must do.

---

## 0. Ground rules (non-negotiable)

- Do **not** reset the Flagsmith database, and do not touch `/home/ubuntu/flagsmith-dev` Docker volumes.
- Do **not** modify, delete or provision into the **CommerceLab Store** project. All scripts refuse to, so don't work around that.
- Do **not** modify the Flag Atlas implementation. Record problems you find instead.
- Do **not** insert relationships into the database or bypass native prerequisite validation.
- Do **not** print, log, commit or write tokens into reports. Admin credentials go in `commercelab-enterprise/.env` (git-ignored) and nowhere else.
- No destructive operations on the running deployment without a backup and a rollback path.
- Ask the user before:
  - changing nginx, the security group, or the public storefront's configuration;
  - deleting anything in Flagsmith, including the temporary `smart_checkout_experiment` feature;
  - pushing to GitHub.
- Never claim a test passed, or a number was measured, unless you actually ran it. If something cannot be done, say so and say why.
- Commits: no AI attribution lines (no `Co-Authored-By: Claude`, no "Generated with Claude Code").

**STOP and report to the user (don't improvise around it) if:**
1. Creating the `CommerceLab Enterprise` project is refused. Old docs (`FLAGSMITH_SETUP.md`) claim OSS allows only one project. Never fall back to putting the 80 features into CommerceLab Store.
2. The SDK flags endpoint does **not** serve dependency-blocked features as disabled (see §4). Report it. Do not build a separate dependency engine in the storefront.
3. The fork's prerequisite API can't do what the manifest needs, for example if prerequisites are not environment-scoped. Report the limitation and how the Staging and Production Demo diffs are affected.

---

## 1. What was built offline (already in this repo)

### Provisioning toolkit — `commercelab-enterprise/`
- `manifests/enterprise.json`: 80 features, 8 domains × (2 foundations, 6 dependents, 2 independent), descriptions, tags, and the 120 baseline relationships with a 12/12/12/12 distribution.
  - Two documented adjustments to the supplied catalog: `personalized_dashboard` −`recommendation_engine`, `high_value_order_verification` +`authentication_v2`.
- `manifests/{development,staging,production-demo}.json`: configured states, `homepage_headline` values, and per-environment prerequisite diffs (Staging +3 edges, Production Demo +5).
- Scripts:
  - validate / provision / verify / reset / snapshot.
  - Stress-fixture generator. `scale-40` and `stress-200` manifests are generated and validated.
- `reports/commercelab-enterprise-*.md|json`: offline **expected** catalog, dependencies, environment states and scenario impacts.
- Offline validation passed:
  - **Development:** 120 relationships, 64 connected features, 68 configured ON, 59 effective, 9 blocked.
  - **Staging:** 123 relationships, 1 blocked.
  - **Production Demo:** 125 relationships, 3 blocked.

### Storefront changes (Next.js, repo root)
- `COMMERCELAB_FLAG_PROFILE=store|enterprise` (default `store`) selects the flag mapping in `src/lib/flags/capabilities.ts`. Store profile keeps the original project's flags and behaviour.
- Effective evaluation:
  - browser: `src/hooks/useCapability.ts` (flagsmith/react);
  - server: `src/lib/flagsmith/evaluate.ts` + `server-capabilities.ts`, using the SDK with `getAllFlags`, a timeout, and conservative all-off fallback.
- 19 storefront-live integrations, listed with files, testids and expected behaviour in `commercelab-enterprise/manifests/storefront-integrations.json`:
  - homepage_headline, flash_sales, discount_engine, coupon_codes
  - new_checkout, express_checkout, wallet_payments, payment_retry
  - real_time_stock, low_stock_alerts, delivery_estimates, express_shipping
  - loyalty_rewards, premium_support, recommendations_v2, smart_search
  - product_card_redesign, category_navigation_v2, checkout_progress_indicator
- Simulated checkout:
  - UI: `src/components/checkout/enterprise-checkout.tsx`. Standard / express modes, demo card / demo wallet, simulated decline + retry, coupons, express shipping, delivery estimates, reward points.
  - Server: `src/lib/checkout/enterprise.ts`, `src/app/api/checkout/route.ts`, `src/app/api/checkout/quote/route.ts`. The server re-validates every capability.
- New additive SQLite table `order_details`, created with `CREATE TABLE IF NOT EXISTS`. Existing tables are not altered.
- Seed (`scripts/seed-products.mjs`):
  - every 7th product gets low stock (3–7);
  - images point to locally generated, category-matched SVGs (`src/app/product-images/[file]/route.ts`).
- Unit tests: `src/lib/commerce/commerce.test.ts`.
- No new npm dependencies.

### Nothing below has been executed
No Python script has talked to Flagsmith. The TypeScript has **not** been compiled, linted or
tested. No browser verification has happened.

---

## 2. Assumptions you must verify (fix the code if wrong)

| # | Assumption | Where | How to check |
|---|---|---|---|
| A1 | Admin auth header is `Authorization: Token <token>` | `flagsmith_admin.py` | `--probe`; existing `scripts/bootstrap_flagsmith.py` used it |
| A2 | Prerequisite create = `POST /api/v1/environments/{env_key}/features/{feature_id}/dependencies/{prerequisite_id}/` | `ENDPOINTS["dependency"]` | taken from the old bootstrap script; confirm in fork source |
| A3 | Prerequisite **list** = `GET .../features/{feature_id}/dependencies/` and remove = `DELETE .../dependencies/{prerequisite_id}/` | `ENDPOINTS` + `dependency_prereq_id()` | **guess** — read fork urls/views/serializers; adapt path *and* row parser |
| A4 | Prerequisites are environment-scoped (the URL contains the env key) | whole design | create a test edge in one env, read the others (`isolation-test`) |
| A5 | `/api/v1/flags/` (and the JS SDK) serve dependency-blocked features as `enabled: false` | storefront correctness | `verify_environment.py` → `sdk_vs_calculated_effective_mismatches` must be empty |
| A6 | Environment feature states: `GET/PATCH /api/v1/environments/{key}/featurestates/` with `{enabled, feature_state_value}` | `flagsmith_admin.py` | fails if feature versioning v2 is on for the env → use the versioning API instead |
| A7 | Feature create accepts `{name, description, project, type, default_enabled, initial_value, tags:[ids]}` and PATCH accepts `{description, tags}` | `provision.py` | first `--apply`; check one feature in the UI |
| A8 | Creating a second project is allowed | `provision.py` stage 3 | `--dry-run` then `--apply` (STOP rule 1 if refused) |
| A9 | `flagsmith/isomorphic` instance exposes `getAllFlags()` | `src/lib/flagsmith/evaluate.ts` | `npx tsc --noEmit`; check installed `node_modules/flagsmith` types |
| A10 | zod v4 API used (`z.object`, `.default`, `.safeParse`, `error.issues`) compiles | `src/lib/checkout/enterprise.ts` | `npx tsc --noEmit` |

To find the fork's API: `cd /home/ubuntu/flagsmith-dev && git log --oneline -15`,
`grep -rn "dependenc" api/ --include=*.py | grep -i "url\|path\|router\|class .*View\|Serializer"`.
Also check the Flag Atlas frontend's network calls (it is a working client of the same API) and
note which endpoint Flag Atlas uses to load the whole environment's dependency graph. You need
that endpoint for performance measurement in §8.

Record every finding (Flagsmith version, endpoints, response shapes, scoping, SDK behaviour) in
`commercelab-enterprise/reports/api-findings.md`.

---

## 3. Setup on the VM

1. Locate the running CommerceLab checkout: `tmux ls`, `tmux capture-pane -pt cl-ultimate`, or `ls ~`. The old docs mention `~/flagsmith-validate` as the Flagsmith path, but the current stack is `/home/ubuntu/flagsmith-dev` on branch `feat/flag-dependency-atlas-c29e`. Confirm with `docker ps`.
2. Get this code onto the VM. The user will push it, so `git fetch && git checkout <branch>` in the CommerceLab checkout. Don't clone a second copy unless the existing checkout has uncommitted work. If it does, ask.
3. **Back up first:**
   ```bash
   cp data/commercelab.db data/commercelab.db.bak-$(date +%Y%m%d%H%M)
   cp .env.local .env.local.bak-$(date +%Y%m%d%H%M)
   ```
4. Credentials: `cp commercelab-enterprise/.env.example commercelab-enterprise/.env`. Fill in the admin token: reuse the existing local secret configuration (the old bootstrap used `FLAGSMITH_API_TOKEN`), or ask the user. Never echo it.
5. Read-only baseline snapshot of the protected project. This is your proof that it stayed untouched:
   ```bash
   cd commercelab-enterprise
   python3 scripts/export_snapshot.py --project "CommerceLab Store"
   ```
   Keep the path. Repeat this at the very end and diff the two, ignoring `exported_at`.

---

## 4. Provision CommerceLab Enterprise (P0)

```bash
cd commercelab-enterprise
python3 scripts/validate_manifest.py --write-reports      # must print VALID
python3 scripts/provision.py --probe                      # read-only; fix ENDPOINTS / parsers per §2
python3 scripts/provision.py --dry-run
python3 scripts/provision.py --apply
python3 scripts/provision.py --apply                      # idempotency proof: expect 0 creations, 0 drift
python3 scripts/verify_environment.py                     # must end with ALL CHECKS PASSED
python3 scripts/reset_demo_scenario.py isolation-test --apply
```

- If the first `--apply` is interrupted, rerun with `--apply --apply-states` so existing features get their manifest states.
- Check `verify_environment.py` output for Development. It must show:
  - 80 features, 64 connected, 16 independent, 120 relationships;
  - distribution `{1: 12, 2: 12, 3: 12, 4: 12}`;
  - 0 duplicate, missing or unexpected relationships, and 0 unknown states;
  - top foundations: customer_accounts (17), payment_v2 (13), inventory_v2 (10), …;
  - the blocked list matches `manifest_expected_blocked`.
- **A5 is critical:** `sdk_vs_calculated_effective_mismatches` must be empty in every environment. If it isn't, apply STOP rule 2.
- Do the same for Staging and Production Demo.
- Look at the project in the Flagsmith UI: tags, descriptions, and the native prerequisite editor on one feature such as `same_day_delivery`.

Then the scale fixtures (P1), each in its own project:

```bash
python3 scripts/provision.py --manifest scale-40.json --apply   && python3 scripts/verify_environment.py --manifest scale-40.json
python3 scripts/provision.py --manifest stress-200.json --apply && python3 scripts/verify_environment.py --manifest stress-200.json
```

Small fixture = the existing CommerceLab Store project (read-only use).

---

## 5. Build and deploy the storefront

1. Static checks. Fix any compile, lint or test failures in the code I wrote. Don't weaken tests to make them pass.
   ```bash
   npx tsc --noEmit
   npm run lint
   npm test
   npm run build
   ```
   `npm ci` is only needed if `node_modules` is missing; no dependencies were added.
2. Reseed products to get low stock and the new images. Back up first (§3). `INSERT OR REPLACE` keeps product ids, so carts stay valid.
   ```bash
   npm run seed
   ```
3. **Keep the public store safe.** The profile and environment key are read at runtime, so one build can serve both profiles:
   - Restart the existing `cl-ultimate` session on :3000 with the new build and the **store** profile (unchanged `.env.local`). Re-verify the original store: browse, search, category filter, product page, add to cart, checkout, order placed.
   - Start a second instance for Enterprise on :3001:
     ```bash
     tmux new -d -s cl-enterprise "cd $PWD && COMMERCELAB_FLAG_PROFILE=enterprise FLAGSMITH_ENVIRONMENT_KEY=<Enterprise Development client key> npx next start -p 3001"
     ```
   - Verify it locally (`curl localhost:3001`, Playwright against `http://localhost:3001`).
   - Exposing :3001 publicly, or switching the public :3000 to enterprise, needs nginx or security-group changes. **Ask the user first** and propose the exact nginx diff.
   - Rollback: restore the `.env.local` backup and the DB backup, check out the previous commit, rebuild, restart.
4. Outage check:
   - Start a throwaway instance on another port with `FLAGSMITH_API_URL=http://127.0.0.1:9/api/v1/`.
   - Confirm pages load within the timeout, every optional capability is off, and a legacy-checkout order still succeeds.

---

## 6. Verify every storefront integration (fill the matrix honestly)

For each entry in `manifests/storefront-integrations.json`, do the following on Development:

1. Check the **enabled** behaviour.
2. Check the **disabled** behaviour (`reset_demo_scenario.py set --env Development <flag>=off --apply`).
3. Check the **dependency-blocked** behaviour: configure the flag ON and turn the named prerequisite OFF.
4. Run `reset --env Development --relationships --apply`, then `verify_environment.py` must pass again.

Use Playwright (already a devDependency) against :3001 with the `data-testid`s listed in the
JSON. Write the spec under `e2e/` with the Flagsmith toggles done through the reset script.

Note any propagation delay after a toggle. Flagsmith may cache environment documents, so measure it and report it.

Development baseline expectations:
- `express_shipping` is unavailable (blocked by `logistics_integration`).
- `premium_support` is absent (manually off).
- `delivery_estimates` is visible.

Update each `tests` field to `pass` or `fail` **only after running it**, then produce
`reports/integration-report.md` with the table:

| Feature | Implementation file | Visible behavior | Enabled tested | Disabled tested | Dependency tested |
|---|---|---|---|---|---|

Classify each feature as fully integrated, partially integrated, simulated configuration-only, or
not implemented. All 61 non-live features are `simulated-demo`, which means configuration only.

---

## 7. Flag Atlas browser verification and demo scenarios

Use Playwright with headed screenshots, or a real browser if you have one. Use the admin UI at
`http://flagsmith.3-107-164-209.nip.io/` (or the local equivalent). Exercise both normal and
full-screen explorer modes.

Expected values come from `reports/commercelab-enterprise-scenario-expectations.json`. Compare
them with what Flag Atlas shows, and treat any discrepancy as a finding.

1. **Payment maintenance:** select `payment_v2` and check its 13 direct dependents. The impact of disabling it should be 12 newly blocked, with `installment_payments` already disabled. Confirm read-only inspection changed nothing by running `verify_environment.py` before and after.
2. **Shipping outage:** in Dependency Health, filter to blocked (9 expected). Then the what-if: enabling `logistics_integration` unblocks express_shipping, order_tracking and smart_shipping_quotes. multi_warehouse_stock, same_day_delivery and scheduled_delivery stay blocked on `warehouse_management`.
3. **Editing:** add `payment_help_center → payment_v2` in Edit mode. Check pending changes, and check the live graph is unchanged before applying. Apply, reload, and check persistence both in Atlas and in the native feature editor. Remove it, then `reset --relationships`.
4. **Multiple prerequisites:** use `same_day_delivery` with 4 prerequisites. Enabling one and then three is still blocked, four unblocks it, and a manually disabled dependent stays off. Use `set` on Development and restore afterwards, unless Atlas has a multi-flag simulator. **Don't pretend it does if it doesn't.**
5. **Invalid edges:** `payment_v2 → express_checkout` (nested), self-dependency, duplicate, circular, and cross-environment. Test them in the Atlas editor **and** directly against the API with `curl` using the token from `.env` (don't paste it into logs). Record the rejection messages. Confirm the graph is unchanged.
6. **Graph vs Table:** run the search, focus, minimap, sort-by-dependents and blocked-filter checks, and use "View in graph".
7. **Feature creation:** create `smart_checkout_experiment` from Atlas, add a draft edge, discard the draft, and confirm the feature still exists. **Ask the user before deleting it** through the native UI. Until it's deleted, `verify_environment.py` will flag it as unexpected, which is correct.

Save screenshots to `commercelab-enterprise/screenshots/NN-name.png`, covering the 16 in master prompt §53:

1. Flagsmith feature list with the Enterprise dataset
2. Full graph
3. Table view
4. Search for `payment_v2`
5. High-degree node
6. Multiple-prerequisite feature
7. Blocked details
8. Dependency Health
9. Impact analysis
10. Edit mode
11. Draft edge
12. Pending review
13. Invalid rejection
14. Storefront with capabilities enabled
15. Storefront after a dependency-driven change (for example `logistics_integration` on, so express shipping appears)
16. The 200-feature graph

Real screenshots only.

---

## 8. Performance and usability at scale (P1)

Datasets: Store (~13), Scale 40, Enterprise 80, Stress 200. For each one, at least 5 repetitions:
- the dependency API Atlas uses: `curl -w '%{time_total} %{size_download}'`;
- explorer open to graph rendered, measured with Playwright `performance.now()` marks or trace;
- search and filter latency, table render, node selection on the highest-degree node, fit-to-view, pending-change calculation;
- console errors and request counts from the Playwright network log.

Record the VM specs (`nproc`, `free -h`, `uname -a`) and the browser version. Put the results in
`reports/performance.md` and `reports/performance.json`. Never invent numbers. If something
can't be measured, write "not measured" and say why.

Then write `reports/atlas-scale-findings.md`: a prioritised list of **observed** usability
problems from §47 of the master prompt. Cover overlap, label legibility, edge crossings, minimum
zoom, minimap, inventory, search, selection visibility, graph↔table, high-degree selection
performance, disconnected-node clutter, and whether relationships are missed beyond feature-list
pagination (check the 200 fixture: Atlas must show 300 edges). Do not change Atlas code.

---

## 9. Reports and final report

Write these to `commercelab-enterprise/reports/`:
- `api-findings.md`
- `verification-*.md|json` (generated)
- `integration-report.md`
- `environment-report.md` (actual per-environment states and diffs, from `verify_environment.py` output)
- `performance.md|json`
- `atlas-scale-findings.md`
- `known-limitations.md`

Final message to the user, following master prompt §56:
1. Architecture discovered
2. Files changed
3. Project and environment ids
4. Counts and distribution
5. Configured and effective state per environment
6. Top 5 foundations
7. Integrations done and not done
8. API methods used
9. Exact commands
10. Test results with real output
11. Browser results
12. Performance
13. Screenshot paths
14. Limitations
15. Recommended Atlas fixes
16. Demo instructions
17. The protected-project snapshot diff, which must be empty

Leave the Enterprise Development environment at its manifest baseline at the end
(`verify_environment.py` exit 0) so the demo starts from a known state.

## 10. Hackathon demo walkthrough (prepare, don't over-polish)

Run it in this order:

1. **Problem:** native Flagsmith with 80 flags. Prerequisites are visible per feature, but the whole picture is hard to see. Do not claim Flagsmith can't enforce or display prerequisites.
2. **Atlas graph:** select `payment_v2`.
3. **Impact preview:** newly blocked vs already disabled.
4. **Visual edit:** add an edge, review it, apply it through the native workflow.
5. **Storefront:** in Development, `logistics_integration` on makes express shipping appear at checkout, and off makes it disappear again.
6. **Close:** Atlas extends Flagsmith's existing dependency system.

Before the demo: `reset_demo_scenario.py reset --env Development --relationships --apply`.
