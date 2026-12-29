<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md – web (Next.js App Router + TypeScript)

Also follow the workspace rules in `../AGENTS.md` if present. Key ones are repeated below.

Use `../docs/PROJECT_CONTEXT.md` for the current route and source-code map. It distinguishes implemented screens/endpoints from product specs that still describe future work.

## Commands
Use only scripts that exist in `package.json`. Do not invent commands. After a change run the narrowest check (typecheck/lint on touched files).

## Docs (read only the section you need)
`docs/API_DESIGN.md` (endpoints, response shapes, validation rules to mirror), `docs/BUSINESS_RULES.md` (who sees which action, status flows), `docs/DESIGN_SYSTEM.md` (tokens, component rules, Figma frame map). Update the frame map as pages are built.

## Token discipline
- Do not read or paste the whole Figma file or the whole spec. Fetch/read one frame or one section at a time, only for the page you are building.
- Extract design tokens ONCE into `tailwind` theme / `globals.css` variables and `docs/DESIGN_SYSTEM.md`. After that, use the tokens; do not re-inspect Figma for colors, fonts or spacing.
- Small diffs, not full-file rewrites. Short plan (max 5 bullets), then code. No long explanations.
- Do not re-read files already read this session.

## Figma = visual source of truth
- Match layout, spacing, hierarchy and states from the frame. Use real token values, not eyeballed ones.
- If Figma and `docs/` disagree on behavior, `docs/` wins; on visuals, Figma wins. Note the conflict in one line.
- Missing state in Figma (loading, empty, error, hover)? Build it from existing shared components. Do not invent a new style.

## Reuse first (most important rule)
Before creating any UI, search `src/components/` and `src/hooks/`. If something similar exists, extend it with a prop. Build a new one only if nothing fits, and make it reusable from the start (typed props, no hardcoded text, no role-specific logic inside).
- `src/components/ui/`: shadcn primitives only (Button, Input, Dialog, Select, Table, Badge, Skeleton, Sheet...). One button style set across the site.
- `src/components/shared/` (build once, reuse everywhere):
  `ListingCard`, `CategoryCard`, `StatCard`, `DataTable` (search, filter, sort, pagination, responsive), `StatusBadge`, `ConfirmDialog`, `EmptyState`, `ErrorState`, `PageHeader`, `FormField`, `ImageUploader`, `Pagination`, `RatingStars`, `ChartCard`, `SectionHeading`.
- `src/components/layout/`: `Navbar`, `Footer`, `DashboardShell` (sidebar + header + profile). One shell for all three dashboards, driven by a nav config per role. Do not copy the shell per role.
- Skeleton variants live next to their components. Every data view gets loading, empty and error states from these shared pieces.
- Equal-size cards and grids; consistent radius, shadow and spacing from tokens only.
- Repeated JSX (3+ times) or repeated fetch logic becomes a component or hook in the same change.

## Data and auth
- All API calls go through `src/lib/api.ts` (adds the Bearer token). One typed hook per resource using TanStack Query; no ad-hoc `fetch` in components.
- The browser calls `/api/*` only; `next.config` rewrites it to `API_URL`. No CORS workarounds.
- Types come from shared Zod schemas / API types. Do not hand-duplicate response types.
- Proxy/middleware redirects are only a UX filter. Dashboard layouts check the role, and the API is the real gate.
- On refresh, wait for the session to resolve before redirecting to `/login`. Never bounce a logged-in user on a private route reload.
- Never compute price, totals, role or status on the client for trust. Display what the server returns.

## Forms and feedback
- react-hook-form + zod for every form; the backend validates again.
- Toasts via sonner for success and failure. Confirm dialogs for destructive actions.

## Design and motion
- Follow tokens in the Tailwind theme and `docs/DESIGN_SYSTEM.md`. Same button styles everywhere, X logo (not the old bird), responsive on mobile/tablet/desktop, tables usable on small screens.
- Motion (Framer Motion / `motion`) sparingly: entrances and hover feedback only. No heavy animations.

## Env
Only `NEXT_PUBLIC_*` reach the browser. No secrets in `web/`. Commit only `.env.example`.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
