# Architecture

- **Next.js 15** App Router, Tailwind, Flagsmith JS/React SDK.
- **SQLite** (`data/commercelab.db`) products, cart items, orders.
- **Checkout:** legacy path when `new_checkout` off; advanced pipeline via `POST /api/checkout/advanced` using server-side flag evaluation (`flagsmith/isomorphic`).
- **Workflow registry** (`src/lib/workflow/`) = application-only dependencies.
- **Flag Atlas:** unchanged in `~/workspace/flagsmith`; reads native edges via existing APIs.