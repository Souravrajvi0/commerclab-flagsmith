# CommerceLab Ultimate

Production-style e-commerce demo for **Flag Atlas** (native Flagsmith dependency impact + six-stage **application** checkout workflow).

## Quick start (this VM)

```bash
git clone https://github.com/Souravrajvi0/commerclab-flagsmith.git
cd commerclab-flagsmith
cp .env.example .env.local   # or symlink secrets from ~/flagsmith-validate/.env
npm run seed
npm run build
NEXT_PUBLIC_BASE_PATH=/ultimate npm start   # port 3000
```

**Browser (port 80 already open in EC2):**

- Store: `http://YOUR_PUBLIC_IP/ultimate/`
- Flagsmith UI: `http://YOUR_PUBLIC_IP/` (Dependency explorer on `CommerceLab Store`)

Login: `demo@flagsmith.local` / `DemoPass123!`

## Flagsmith bootstrap

OSS allows **one project** — we reuse **CommerceLab Store** and add isolated envs **Ultimate Development** / **Ultimate Staging** (does not alter original Development defaults unless you run state scripts).

```bash
export $(grep -v '^#' ../flagsmith-validate/.env | xargs)
npm run bootstrap:flagsmith:dry
npm run bootstrap:flagsmith
```

Update `FLAGSMITH_ENVIRONMENT_KEY` in `.env.local` to the Ultimate Development key printed by the script.

## Tests

```bash
npm run test
```

## Docs

- `FLAGSMITH_SETUP.md`
- `FEATURE_DEPENDENCY_CATALOG.md`
- `DEMO_SCENARIOS.md`
- `ARCHITECTURE.md`
## CommerceLab Enterprise (80-flag Flag Atlas demo dataset)

Manifest-driven provisioning, verification and demo tooling for an 80-feature / 120-relationship
Flagsmith project lives in [`commercelab-enterprise/`](commercelab-enterprise/README.md).
Run the storefront against it with `COMMERCELAB_FLAG_PROFILE=enterprise` (see `.env.example`).
Deployment steps for the VM agent: [`VM_AGENT_INSTRUCTIONS.md`](VM_AGENT_INSTRUCTIONS.md).
