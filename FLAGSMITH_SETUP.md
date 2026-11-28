# Flagsmith setup for CommerceLab Ultimate

- **Server:** existing self-hosted stack in `~/flagsmith-validate` (do not start a second Flagsmith).
- **Project:** `CommerceLab Store` (OSS cannot create a second project).
- **Environments:** `Ultimate Development` and `Ultimate Staging` created by `scripts/bootstrap_flagsmith.py`.
- **Native prerequisites:** created only via supported Admin API (`POST .../dependencies/{prerequisite_id}/`).
- **Six-stage checkout:** enforced in `src/lib/workflow/` — **not** native Flagsmith nesting.

Secrets: `FLAGSMITH_API_TOKEN` and `FLAGSMITH_ENVIRONMENT_KEY` in `.env.local` only.