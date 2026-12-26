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
cp .env.example .env.local   # fill in values
npm run dev
```
Use only scripts that exist in `package.json`.

## Environment variables
`API_URL` (server-side rewrite target), `NEXT_PUBLIC_APP_URL`. Only `NEXT_PUBLIC_*` values reach the browser. No secrets here.

## Docs
See `docs/` (API design, business rules, design system).

## npm packages
List the packages actually installed (e.g. next, react, better-auth, tailwindcss, shadcn/ui, motion, @tanstack/react-query, react-hook-form, zod, recharts, sonner, lucide-react).

## Adding components
Add shadcn/ui components with `npx shadcn@latest add <component>`, then import them from `@/components/ui/<component>`.
