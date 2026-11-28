# CommerceLab Ultimate

E-commerce demo storefront wired to **CommerceLab Enterprise** (80-feature Flag Atlas dataset) and a
six-stage checkout workflow driven by effective Flagsmith flags.

## Quick start (this VM)

```bash
git clone https://github.com/Souravrajvi0/commerclab-flagsmith.git
cd commerclab-flagsmith
cp .env.example .env.local   # set FLAGSMITH_ENVIRONMENT_KEY to Enterprise / Development
npm run seed
npm run build
npm start   # port 3000
```

**Browser (port 80 already open in EC2):**

- Storefront: `http://YOUR_PUBLIC_IP/` (or `NEXT_PUBLIC_BASE_PATH` if set)
- Flagsmith UI: `http://YOUR_PUBLIC_IP/` or nip.io host — **CommerceLab Enterprise** project

Login: `demo@flagsmith.local` / `DemoPass123!`

## Flagsmith

Provision and verify the Enterprise project with the toolkit in [`commercelab-enterprise/`](commercelab-enterprise/README.md).
The legacy **CommerceLab Store** Flagsmith project is no longer used by this app (its thirteen feature
definitions were copied into Enterprise Development). Store snapshots remain read-only for demos.

Set `FLAGSMITH_ENVIRONMENT_KEY` in `.env.local` to the **CommerceLab Enterprise / Development** client key.

## Tests

```bash
npm run test
```

## Docs

- `commercelab-enterprise/README.md` — provisioning, verification, manifests
- `VM_AGENT_INSTRUCTIONS.md` — full VM agent runbook
- `FLAGSMITH_SETUP.md` — historical Store setup (superseded for the storefront)
- `FEATURE_DEPENDENCY_CATALOG.md`
- `DEMO_SCENARIOS.md`
- `ARCHITECTURE.md`