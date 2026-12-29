# Bechedaw.com – Web

Next.js (App Router) + TypeScript frontend for Bechedaw.com, a community buy and sell marketplace for pre-owned goods.

- **Live URL:** TBD
- **Server repo:** TBD

## Purpose
A trusted, searchable marketplace replacing chaotic social media buy/sell groups: verified sellers, moderated listings, secure payments, reviews and an AI shopping assistant.

## Key features
Implemented routes include the public marketplace home, listing search/details, category pages, checkout/payment result pages, authentication, seller applications and listing management, buyer orders/reviews/wishlist, seller purchases/sales, and user/seller dashboard overviews. The admin route exists, but the full admin management suite is not implemented. Do not assume notifications, AI chat, charts, or profile screens exist solely because they appear in product specs.

## Code map
- `src/app/`: App Router pages and layouts; `(public)` and `(auth)` are route groups.
- `src/components/dashboard/`: shared dashboard tables, order/review actions, status badges, and overview components. `buyer-orders-table.tsx` is also reused to show seller purchases.
- `src/components/ui/`: UI primitives; `src/components/ui/reveal.tsx` provides the existing entrance animation.
- `src/lib/api/`: server-only typed API clients. `src/lib/core/server.ts` handles session/token-aware API requests and response errors.
- `src/lib/config/api.ts`: API route paths and server API URL construction.

The implementation map and exact API boundaries are in [`../docs/PROJECT_CONTEXT.md`](../docs/PROJECT_CONTEXT.md).

## Setup
```bash
npm install
npm run dev
```
In PowerShell, copy the environment template with:
```powershell
Copy-Item .env.example .env.local
```
Use only scripts that exist in `package.json`.

## Environment variables
`API_URL` is the server-side API origin used by authenticated API clients and Better Auth proxy requests. `NEXT_PUBLIC_BETTER_AUTH_URL` is the public origin where auth endpoints are exposed. Set it to the same value as the API's `BETTER_AUTH_URL`; it is public and must not contain secrets.

## Docs
See `docs/` (API design, business rules, design system).

## npm packages
The UI uses Next.js, React, Tailwind CSS, Base UI/shadcn primitives, Framer Motion (`Reveal`), lucide-react, and sonner. Check `package.json` before relying on any additional library; do not assume TanStack Query, React Hook Form, Zod, or chart packages are installed.

## Adding components
Add shadcn/ui components with `npx shadcn@latest add <component>`, then import them from `@/components/ui/<component>`.
