# Bechedaw.com – Web

Next.js (App Router) + TypeScript frontend for Bechedaw.com, a community buy and sell marketplace for pre-owned goods.

- **Live URL:** TBD
- **Server repo:** TBD

## Purpose
A trusted, searchable marketplace replacing chaotic social media buy/sell groups: verified sellers, moderated listings, secure payments, reviews and an AI shopping assistant.

## Key features
Home with featured listings and categories, advanced search/filter/sort/pagination, listing details, secure checkout, three role-based dashboards (user, seller, admin) with charts, seller application flow, reviews, wishlist, notifications, Bechedaw Assistant (AI chat), responsive design with motion.

## Test credentials
| Role | Email | Password |
|---|---|---|
| Admin | TBD | TBD |
| Seller (approved) | TBD | TBD |
| User | TBD | TBD |

## Setup
```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```
Use only scripts that exist in `package.json`.

## Environment variables
`API_URL` is the server-side API origin used to proxy Better Auth requests. `NEXT_PUBLIC_BETTER_AUTH_URL` is the public origin where the auth endpoints are exposed. Set it to the same value as the API's `BETTER_AUTH_URL`; it is public and must not contain secrets.

## Docs
See `docs/` (API design, business rules, design system).

## npm packages
List the packages actually installed (e.g. next, react, better-auth, tailwindcss, shadcn/ui, motion, @tanstack/react-query, react-hook-form, zod, recharts, sonner, lucide-react).

## Adding components
Add shadcn/ui components with `npx shadcn@latest add <component>`, then import them from `@/components/ui/<component>`.
