# CommerceLab Ultimate

E-commerce demo storefront with **dual Flagsmith wiring** for side-by-side comparison:

| Port | Profile | Flagsmith project | Environment |
|------|---------|-------------------|-------------|
| **3000** | `store` | CommerceLab Store | Development |
| **3001** | `enterprise` | CommerceLab Enterprise | Development |

Same Next.js build; profile and client environment key are read at request time (`COMMERCELAB_FLAG_PROFILE`).

## Quick start (this VM)

```bash
git clone https://github.com/Souravrajvi0/commerclab-flagsmith.git
cd commerclab-flagsmith
cp .env.example .env.local          # store defaults (port 3000)
cp .env.enterprise.local .env.enterprise.local.example  # reference for 3001
npm run seed
npm run build
```

**Run both demos:**

```bash
# Store (port 3000) — uses .env.local
npm run start -- -p 3000

# Enterprise (port 3001) — enterprise env overrides
set -a && source .env.local && source .env.enterprise.local && set +a && npm run start -- -p 3001
```

**Browser** (`YOUR_PUBLIC_IP` e.g. `3.107.45.77`):

- Store: `http://YOUR_PUBLIC_IP:3000/`
- Enterprise: `http://YOUR_PUBLIC_IP:3001/`
- Flagsmith admin: nip.io host or `:8000`

Login: `demo@flagsmith.local` / `DemoPass123!`

Keys for this installation also live in `~/flagsmith-validate/.env` (Store) and provisioning output / `.env.enterprise.local` (Enterprise).

## What differs between profiles

Capability mapping is in `src/lib/flags/capabilities.ts`. Examples:

- **Flash sales:** Store uses `flash_sale_mode`; Enterprise uses `flash_sales` (plus extra catalog/checkout integrations on Enterprise).
- **Checkout:** Enterprise multi-step checkout when `new_checkout` is on; Store may use legacy checkout when profile is `store` and the flag is off.
- **Catalog:** Enterprise exposes smart search, category tiles, redesigned cards when those flags are enabled.

## CommerceLab Enterprise toolkit

Manifest-driven provisioning, verification and the 80-feature dataset: [`commercelab-enterprise/`](commercelab-enterprise/README.md).

Store flags were copied into Enterprise via `commercelab-enterprise/scripts/copy_store_flags.py` (historical); both projects remain in Flagsmith for demos.

## Tests

```bash
npm run test
```

## Docs

- `commercelab-enterprise/README.md`
- `VM_AGENT_INSTRUCTIONS.md`
- `FLAGSMITH_SETUP.md`
- `DEMO_SCENARIOS.md`