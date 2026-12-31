# Design system (extracted from Bechedaw.fig)

Extracted once from the Figma file. Use these tokens and do not re-inspect Figma for colors, fonts, spacing or radii. Open Figma only for the specific frame you are building (frame map at the bottom).
If Figma and `docs/` disagree on behavior, `docs/` wins; on visuals, Figma wins.

## Brand
- Name: **Bechedaw.com** (wordmark, Inter Bold 22px, forest `#064E3B`; on dark backgrounds white). A `↻` glyph sits beside it in the sidebar lockup; Figma has it as a text glyph, so make one logo SVG/component and reuse it everywhere.
- Tagline: **"Good things go round."** Footer line: "Give good things a second life. Buy and sell across Bangladesh."
- Tone: calm, trustworthy, local (Bangladesh), editorial green. Prices are in **BDT**, formatted `BDT 27,500`. Example locations: Dhaka, Chattogram.
- Eyebrow labels are uppercase, bold, 12px, green (`THE GOOD FINDS`, `ELECTRONICS`, `MARKETPLACE / BROWSE`).

## Color tokens
| Token | Hex | Use |
|---|---|---|
| `ink` | `#172B26` | headings, body text, nav links |
| `muted` | `#566A62` | secondary text, placeholders, helper text |
| `green` (primary) | `#087F5B` | primary buttons, links, active nav, focus ring, eyebrows |
| `forest` | `#064E3B` | brand dark: hero and footer backgrounds, logo, prices, secondary button text |
| `forest-muted` | `#B8DCD1` | footer copyright and secondary text on forest backgrounds |
| `amber` | `#F5A623` | accent only (highlights, rating stars, small marks). Never as text on white (2.0:1) |
| `pale` | `#E4F4EC` | selected/saved states, success tint, positive badge |
| `paper` | `#F8FAF9` | page background, search field background |
| `line` | `#E5ECE8` | borders, dividers, disabled fill, neutral badge |
| `white` | `#FFFFFF` | cards, navbar, sidebar, inputs |
Status tints (from the component set): `pending-bg #FFF0D5` / text `#714800`; `danger #A5293D` / `danger-bg #FCE8EA`.
Seen in frames but not named tokens (use sparingly, confirm before relying on them): `#0B6B51` (likely primary hover), `#43A685` (chart/accent green), `#AADCCB`, `#A7DBC9`, `#444444` (likely image placeholder).

Contrast (WCAG): ink/white 14.9; muted/white 5.8; white/green 5.0; green/white 5.0; white/forest 9.7; forest/pale 8.5; danger/danger-bg 6.0; `#B8DCD1`/forest 6.6. Watch: **green on pale is 4.4:1**, so use forest for small text on pale (as Figma's selected nav does).

## Dark mode
The marketplace navbar provides a theme toggle, backed by `next-themes` and the `.dark` class. The dark palette uses forest `#064E3B` for the page background, ink `#172B26` for cards and controls, white foreground text, pale `#E4F4EC` primary actions, and light green `#AADCCB` for secondary text and focus rings. Use semantic theme tokens so components respond to the selected theme.

```css
:root {
  --background:#F8FAF9; --foreground:#172B26;
  --card:#FFFFFF; --card-foreground:#172B26;
  --primary:#087F5B; --primary-foreground:#FFFFFF;
  --secondary:#FFFFFF; --secondary-foreground:#064E3B;
  --muted:#E4F4EC; --muted-foreground:#566A62;
  --accent:#E4F4EC; --accent-foreground:#064E3B;
  --border:#E5ECE8; --input:#E5ECE8; --ring:#087F5B;
  --destructive:#A5293D; --destructive-foreground:#FFFFFF;
  --brand-forest:#064E3B; --brand-forest-muted:#B8DCD1; --brand-amber:#F5A623;
  --warning-bg:#FFF0D5; --warning-fg:#714800; --danger-bg:#FCE8EA;
  --radius:8px;
}
```
Map these to the Tailwind theme / shadcn variable names (`bg-background`, `text-foreground`, `bg-primary`, `bg-brand-forest`...). No hardcoded hex in components.

## Typography (Inter only; weights 400, 600, 700)
| Style | Size | Weight | Used for |
|---|---|---|---|
| Hero | 74 | Bold | home hero headline ("Good things go round.") |
| Display | 48 | Bold | page titles |
| Heading | 32 (31-36 in frames) | Bold | section headings |
| Subheading | 18-22 | Bold | card/section titles, stat values, wordmark (22) |
| Card title | 15-17 | Bold | listing title (17), benefit title (15) |
| Body | 16 | Regular | default paragraph (hero paragraph 17) |
| Small | 13-14 | Regular/Semi Bold | descriptions (13), nav links, buttons, inputs (14) |
| Label / eyebrow | 12 | Semi Bold/Bold | badges, uppercase eyebrows, table headers |
| Caption | 11 | Regular/Bold | fine print |
Figma line-height is "100%" (font default), so use normal leading for body and tight leading for large headings. Load Inter with `next/font`.

## Spacing, grid, radius, shadow
- Spacing scale: **4 · 8 · 12 · 16 · 24 · 32 · 48 · 64**.
- Desktop frame 1440; **12-column grid, 24px gutters, 80px side margins** (content width 1280). Section vertical padding about 40px.
- Radius: **8** (buttons, inputs, nav items, tabs), **10** (large search bar), **12** (dialogs, toasts, compact cards), **14** (listing cards, category tiles, filter panel), **20** (hero card), **100** (pill badges).
- Borders: 1px `line` on cards, inputs, sidebar.
- Shadow: one only, on floating menus (profile dropdown): `0 7px 20px rgba(8,48,36,0.14)`. Everything else is flat with a border.

## Layout
- **Navbar:** 73px, white. Logo at x80; links Home, Browse Listings, Categories, About Us, Contact (14px; active = Bold green, others Semi Bold ink); quick search (167x36, paper bg, radius 8); secondary + primary buttons (Log in / Register). Signed-in variant has a profile dropdown (see "Signed-in marketplace navigation").
- **Hero:** paper section with a forest card (1280x465, radius 20). Eyebrow `01 / THE PRE-OWNED MARKETPLACE` in `#A7DBC9`, 74px white headline, 17px `pale` paragraph.
- **Search and trust strip** under the hero: large search bar (1280x59, radius 10, 1px line) plus trust cues.
- **Popular categories:** 6 tiles (201x106, radius 14, white). **Featured listings:** 4-column grid of cards (306x356, radius 14). **How it works:** 4 numbered steps (`01`..`04`). **Benefits:** 5 columns. **Seller CTA** on paper. **Footer:** forest, 192px, columns + newsletter field + X link; copyright in `#B8DCD1`.
- **Browse page:** filter panel 240px wide + results area 1016px; pagination (page 2 frame exists).
- **Dashboards:** 240px white sidebar (1px right border; wordmark, small caps role label like `BUYER WORKSPACE`, nav items, `← Back to marketplace`) + 1200px workspace. One `DashboardShell` for all three roles; nav items come from a per-role config. Collapse the sidebar to a drawer below `lg`.

## Components (variants seen in Figma)
- **Button** (14px Semi Bold, radius 8, height 41): Primary (green fill, white text), Secondary (white fill, 1px line border, forest text), Disabled (line fill, muted text), Danger (`#A5293D`, white text).
- **Badge** (pill radius 100, height 24, 12px Semi Bold): Positive (pale / forest text), Pending (`#FFF0D5` / `#714800`), Negative (`#FCE8EA` / `#A5293D`), Neutral (line / muted). Map every listing, order, payment and seller status to one of these four in a single `StatusBadge`.
- **Input** (height 43, radius 8, 14px): Default (1px line, muted placeholder), Focused (green border), Error (danger border, danger text).
- **Select option row** (height 47): Default white, Selected pale.
- **Nav item / tab** (height 39, radius 8): Default white, Selected pale; forest 14px Semi Bold text.
- **Dialog / toast** (radius 12, 1px line): Confirmation (white, 16px Bold title; used for "Delete this listing?") and Success (pale).
- **Listing card** (radius 14, white, 1px line): image on top, uppercase category eyebrow (12 Bold green), title (17 Bold ink), description (13 muted), price (20 Bold forest), location (13 muted), `View details →` (13 Semi Bold green). Variants: Available (white), Saved (pale).
- **Category tile:** white, radius 14, name in 14 Bold ink, with icon/image.
- Rules: equal-height cards in grids, fixed image aspect ratio, clamp description to 1-2 lines, skeletons for loading, `EmptyState`/`ErrorState`/`ConfirmDialog` shared components, toasts via sonner styled with these tokens, lucide icons, X logo (not the old bird).
- Motion: short fades/slides and hover feedback only (150-300ms); respect `prefers-reduced-motion`.

## Figma frame map (1440px desktop frames; mobile/tablet layouts are not in the file, so derive them from these)
| Section | Frames -> route |
|---|---|
| 02 Public | Home `/` hero built; Browse listings `/listings` built; Browse listings Page 2 (pagination state); Listing details `/listings/[id]` built; Category Electronics `/categories/[slug]` built; About us `/about` built; Contact `/contact` built; Checkout start `/checkout?listingId=...` built; Order review `/checkout/[orderId]` built; Payment processing state built; Payment confirmed `/checkout/success` built; Payment failed `/checkout/failed` built; Signed-in marketplace navigation (navbar + profile dropdown) |
| 03 Auth | Sign in `/login`; Register Buyer and Register Seller `/register` (role toggle); Become a seller `/dashboard/user/become-seller`; Application pending / approved / rejected (status states of the same page) |
| 04 Buyer | Overview `/dashboard/user` built; My orders `/dashboard/user/orders` built; Order details `/dashboard/user/orders/[id]` built; Payment history `/payments`; Wishlist `/dashboard/user/wishlist` built; My reviews `/dashboard/user/reviews` built; Leave a review (dialog or panel from order details); Profile `/profile` built |
| 05 Seller | Overview `/dashboard/seller` built; My listings `/dashboard/seller/listings` built; Create listing `/dashboard/seller/listings/create`; Edit listing `/dashboard/seller/listings/[id]/edit` built; My sales; My purchases; Seller profile; Seller approval pending (status page) |
| 06 Admin | Overview; Manage users; User details and order history; Manage sellers; Review seller application; Manage listings; Review listing; Manage categories; Add category; Edit category; Manage orders; Order and refund details; Manage transactions; Manage reviews |
| 07 AI assistant | Welcome; Recommendations; FAQ; Loading; Error |
| 08 System states | 404; 403; Listings loading; No listings found; Form validation; Listing submitted; Delete listing confirmation built; Notifications |
Status: shared Navbar and Footer, Home hero, About, Contact, Profile, Sign in, Register, Browse listings, Category details, Create listing, Listing details, Seller listings, Edit listing, Seller sales, Seller purchases, Buyer orders, Order details, and Buyer reviews built; remaining pages not built yet. Mark a page "built" here when done.

## Assets
The .fig bundles about a dozen large product/hero photos (1.5-2.7 MB each). Export and compress what you need (WebP, under 200 KB) and host on Cloudinary or `/public`; never ship the originals.
