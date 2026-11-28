# What already existed vs what we built vs what broke (and fixed)

## Flagsmith (the product on GitHub)

| | **Original Flagsmith (upstream)** | **Your fork (`feat/flag-dependency-atlas-c29e`)** |
|---|-------------------------------------|-----------------------------------------------------|
| **Prerequisites** | Turn flag B on only if flag A is on (direct deps) | Same + **Flag Atlas** |
| **Admin UI** | Dependencies tab: list prerequisites / dependents | + **Dependency explorer** (whole environment) |
| | | + **Impact analysis** (“what if I disable this flag?”) |
| **CommerceLab tie-in** | None (generic product) | Demo script `scripts/flag_atlas_commercelab_demo.py` |
| **Where to see the difference** | Stock Docker image or upstream `main` | Image `flagsmith-atlas:local` (built from your fork) — **open admin**, not the store |

Your fork changes are **~22 commits** on GitHub; the VM copy is clean and matches origin.

## CommerceLab (the shop we built on the VM)

| | **Without any Flagsmith** | **With Flagsmith (stock or fork)** |
|---|---------------------------|-------------------------------------|
| **Browse, cart, place order** | Works | Works |
| **Headline, flash sale banner, express line** | Default copy only | Can change when flags / values are on in admin |
| **Advanced 6-stage checkout** | Uses **standard** checkout only | Runs advanced pipeline only if `new_checkout` is **on** server-side |
| **Branding** | Normal shop (no Flagsmith logos) | Same |

CommerceLab commit on this VM: **`b1ca843`** in `~/commercelab-ultimate`.

## Problems we solved (this VM / demo session)

1. **Old Python store** removed — only **CommerceLab Ultimate** (Next.js) at `/`.
2. **Nginx**: store `/api/cart` was sent to Flagsmith → **405**; fixed split `/api/v1/` → Flagsmith, other `/api/*` → Next.js.
3. **Add to cart** redirected to **localhost** → fixed with `X-Forwarded-Host` + `publicOrigin()`.
4. **Flagsmith admin** at `/flagsmith/` blank → SPA needs root; use **nip.io** host.
5. **Checkout gated** on `new_checkout` → **standard checkout always works**; advanced optional.
6. **Store UI** de-branded from Flagsmith; looks like a normal shop.

---

## How to *see* CommerceLab with vs without Flagsmith

### A. Store with **no** Flagsmith (fully standalone)

On the VM:

```bash
cd ~/commercelab-ultimate
# Save a copy first
cp .env.local .env.local.bak

# Disable SDK + server evaluation (empty keys)
grep -v '^FLAGSMITH_ENVIRONMENT_KEY=' .env.local.bak > .env.local.tmp || true
# Or edit .env.local: clear FLAGSMITH_ENVIRONMENT_KEY and NEXT_PUBLIC_FLAGSMITH_API_URL
```

Set in `.env.local`:

```
FLAGSMITH_ENVIRONMENT_KEY=
NEXT_PUBLIC_FLAGSMITH_API_URL=
```

Then:

```bash
npm run build
# restart tmux session cl-ultimate (npm start)
```

Open **http://3.107.164.209/** — shop works; no flag-driven banners/values (defaults only).

Restore: `cp .env.local.bak .env.local` and rebuild.

### B. Store **with** Flagsmith (current demo)

Keep `.env.local` as today (`NEXT_PUBLIC_FLAGSMITH_API_URL=http://<YOUR_IP>/api/v1/`, environment key set).

Toggle behavior in **admin** (enable `flash_sale_mode`, `homepage_headline`, etc.) and refresh the store.

**Stock vs your fork does not change the store much** — same API. The difference is in the **Flagsmith admin UI** (explorer / impact).

### C. **Your fork** vs **stock** Flagsmith (see Flag Atlas)

**Right now (your work):**

- Admin: **http://flagsmith.3-107-164-209.nip.io/**
- Features → **Dependency explorer**, per-flag **Dependency impact**

**Stock Flagsmith (no Flag Atlas):**

1. In `~/flagsmith-validate`, use the override file `docker-compose.stock.yml` (see below).
2. `docker compose -f docker-compose.yml -f docker-compose.stock.yml up -d`
3. Open the same nip.io URL — **no** Dependency explorer / impact panel (classic deps UI only).

Switch back to Atlas:

```bash
docker compose -f docker-compose.yml up -d
```

(Build Atlas image from `~/workspace/flagsmith` when you need to refresh: see `FLAGSMITH_SETUP.md` / validate README.)

---

## One-line summary

- **Original Flagsmith** = flags + basic dependencies.
- **Your fork** = that + **Flag Atlas** (explorer + impact) — visible in **admin**, not in CommerceLab’s skin.
- **CommerceLab** = real shop we built; **Flagsmith optional** for extras; we fixed routing and checkout so the shop stands alone.