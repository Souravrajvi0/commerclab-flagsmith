# Deployment notes (VM demo)

## CommerceLab (this app)

- **Port:** `3000` (`npm run build && npm start`, e.g. tmux session `cl-ultimate`)
- **Public URL:** `http://<EC2_PUBLIC_IP>/` via nginx

## Nginx (on the host, not in this repo)

Typical split on port 80:

| Path | Backend |
|------|---------|
| `/` | Next.js `:3000` |
| `/api/cart`, `/api/checkout`, … | Next.js `:3000` |
| `/api/v1/` | Flagsmith `:8000` |

Flagsmith **admin UI** should be served at the **host root** (subpath `/flagsmith/` breaks the SPA). Example: `http://flagsmith.<ip-with-hyphens>.nip.io/` → `:8000`.

## Environment

Copy `.env.example` to `.env.local`. Set `NEXT_PUBLIC_FLAGSMITH_API_URL` to your public `/api/v1/` URL; never commit `.env.local`.

## Flagsmith stack

Runs separately under `~/flagsmith-validate` (Docker, port `8000`). This store does not embed the admin UI.