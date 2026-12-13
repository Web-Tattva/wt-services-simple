# wt-services-simple: Local Services & Professionals, "Simple Clean"

A Web Tattva **foundation template**, created from [wt-base](https://github.com/Web-Tattva/wt-base). It covers the "Local Services & Professionals" family in the "Simple Clean" style: white layout, one accent colour, clear type, CSS transitions only. It is the fastest kit and the default for budget sites.

Signature moment: a fast, plain hero with the phone number, two CTAs and an **instant estimate calculator above the fold**.

The demo is a fictional plumbing business ("FlowFix Plumbing", Pune, INR prices). Client sites and other niches are made by editing only `content/*.json`, `data/*.json`, `public/images/` and the theme tokens.

Frontend only. Forms are UI-only with mock responses (see `src/lib/forms.ts`). A backend will replace the data layer later.

Also read `AGENTS.md`: this project uses Next.js 16, which differs from older Next.js. Check `node_modules/next/dist/docs/` before using an API you are unsure of.

## Niches this template suits

Any local business that sells a **visit or a job**, priced by quantity, in a set of **areas**, where the visitor wants a price and a phone number fast:

- Trades: plumber, electrician, carpenter, painter, AC/appliance repair, RO/water purifier service, pest control, deep cleaning, sofa/carpet cleaning, packers and movers, waterproofing, interior/modular kitchen fitters, CCTV installers, solar installers, car wash at home, gardeners.
- Professionals (turn on the disclaimer gate where the rules require it): lawyers/advocates, chartered accountants and company secretaries, tax consultants, architects, surveyors, home tutors.
- Not a good fit: menu/booking-slot businesses (restaurants, salons, clinics with doctor schedules) or e-commerce. Use a foundation template built for those.

For professions that may not advertise prices (advocates, some CA services), set `features.emergencyBar: false`, remove `estimate` from the section orders, drop `rates.json` entries you do not want priced, and enable `compliance.disclaimerGate`.

## Stack

Next.js 16 (App Router, static export) · React 19 · TypeScript strict · Tailwind CSS 4 · shadcn/ui (Radix, used only where needed: e.g. the form checkbox and labels) · next/font · zod 4 · react-hook-form · Lenis (optional) · pnpm. **No animation library**: motion is CSS only.

## Rules (do not break these)

1. **No business text inside components.** Every word a visitor can read comes from JSON:
   - `content/site.json`: business info, contact, nav, footer, SEO, compliance, feature flags, theme preset, section copy (`blocks`), page copy and section order (`pages`), emergency bar text (`emergency`), and UI microcopy (`ui`).
   - `content/legal.json`: legal page templates with `{{placeholders}}`.
   - `data/*.json`: lists (see "JSON files to edit" below).
   - If you need a new string, add it to the JSON **and** to the zod schema in `src/lib/schema.ts`, then pass it in as a prop.
2. **All data access goes through `src/lib/data.ts`.** Pages and components never import JSON files and never `fetch` content. `data.ts` is server-only. Form submission is `submitForm({ kind, input }, endpoint)` in the client-safe `src/lib/forms.ts`. Keep these functions async with stable return types: the backend will swap their bodies, not their signatures.
3. **Every content file has a strict zod schema** in `src/lib/schema.ts`. Unknown keys are errors. When you add a field, update the schema, the JSON, and (if needed) `scripts/validate-content.ts`. `pnpm validate` must pass.
4. **Keep the template generic within its family.** Nothing plumbing-specific in components: plumbing exists only in the JSON and images. Something that only one niche needs belongs in that client's site or a narrower foundation template.
5. **Visual values live in `src/theme/tokens.ts`** (colours, presets, radius, shadow, spacing) and `src/theme/fonts.ts`. Do not hard-code colours in components; use the Tailwind utilities from `src/app/globals.css` (`bg-primary`, `text-muted-foreground`, `bg-surface`, `bg-emergency`, `py-section`, `max-w-site`, `font-heading`...).
6. **Static-export safe.** No cookies/headers/request-time APIs, no server actions, no API routes, no `next.config` redirects/rewrites/headers. Every dynamic route has `generateStaticParams` and `dynamicParams = false`. Metadata routes use `export const dynamic = "force-static"`.
7. **Performance budget.** Lighthouse mobile performance 85+ (90+ with `features.lite`), and keep it there:
   - Motion is CSS only. `<Reveal>` is a server `div` with a CSS scroll-driven animation (`animation-timeline: view()`), off under `lite` and `prefers-reduced-motion`. Never put it on above-the-fold content.
   - Heavy effects (video, 3D, scroll scrub) go through `<HeavyEffect>` (`src/components/motion/heavy-effect.tsx`): a server-rendered poster first, and the effect's code only loads near the viewport when `lite` is off, reduced motion is off and data saver is off. The Simple Clean demo uses none.
   - No `backdrop-blur` on fixed/sticky elements (cost 20+ Lighthouse points in wt-base).
   - Images are WebP/AVIF (`pnpm images`). Third-party embeds (maps, video) load on click (`MapEmbed`, `YouTubeLite`).
   - Keep Radix and zod off pages that do not need them. Do not re-export client components from `src/components/primitives/index.ts`: a server component importing the barrel pulls every re-exported client module into that page's bundle (Radix Dialog cost ~120 KB on every page until this was fixed). The mobile menu uses the HTML Popover API, FAQs use native `<details>`.
   - Never export constants from a `"use client"` file for server code to use: on the server they become `undefined`. Put shared constants in `src/lib/paths.ts`.
   - Only the active font pairing is imported (next/font preloads every font a module imports).
8. **Accessibility.** One `<h1>` per page (HeroSection or PageHeader). Icons are decorative unless given a `label`. Interactive elements are at least 40px tall. External links open in a new tab and include `ui.externalLinkSuffix`. `<dl>` contains only `div > dt + dd`.
9. **Honest content.** Placeholder testimonials, team, stats and projects carry `"sample": true` and show a visible "Sample" badge. Sample reviews are never emitted as structured data, and no AggregateRating is emitted. `pnpm validate` blocks a live site (`demoBadge.enabled: false`) that still has sample items, example.com addresses or the sample phone number.

## Switching the colour preset and font pairing

- **Colour:** `content/site.json` → `theme.colorPreset`: `"blue"` (default; trades, cleaning), `"green"` (pest control, solar, gardening, water), `"orange"` (painters, carpenters, movers, electricians). Presets live in `COLOR_PRESETS` in `src/theme/tokens.ts`; each overrides only the accent tokens (`primary`, `ring`, `accent`...) and the share-image colours. To add one, add its name to `COLOR_PRESET_NAMES` in `src/theme/presets.ts` and its overrides to `COLOR_PRESETS`, then check AA contrast for `primary-foreground` on `primary` in light and dark.
- **Fonts:** change the one import in `src/theme/fonts.ts`:
  - `./font-pairings/modern` (default): Plus Jakarta Sans headings + Inter body. Trades and everyday services.
  - `./font-pairings/classic`: Source Serif 4 headings + Source Sans 3 body. Lawyers, CAs, consultants.
  To add a pairing, copy one of those files. It is an import and not a site.json value on purpose: next/font preloads every font a module imports, so listing all pairings would preload all of them.
- The emergency red (`emergency` tokens) is shared by all presets. Radius, shadows and spacing are in `tokens.ts` too.

## Sections

Every section is a component in `src/components/sections/` that takes data and copy as props; none reads data itself. Each page lists its sections, in order, in `content/site.json` → `pages.<page>.sections`. Reorder or remove keys there; `SectionList` (`sections/registry.tsx`) renders them and alternates white/surface backgrounds by position, so any order looks right. Sections with no data render nothing.

All sections accept `SectionBaseProps`: `tone?: "default" | "surface"` and `id: string` (heading id for `aria-labelledby`). `SectionCopy` is `{ eyebrow?, title, subtitle? }` from `site.json` → `blocks.<key>`.

### Shared sections (allowed on every page)

Built with data by `sharedSections({ service?, area?, allServices? })` in `registry.tsx`. On a service or area page they filter to that service/area (falling back to the full list if nothing matches).

| Key | Component | Props (besides tone, id) | Data |
| --- | --- | --- | --- |
| `trustBadges` | `TrustBadges` | `copy`, `badges` | `data/trust-badges.json` |
| `services` | `ServicesSection` | `copy`, `services`, `learnMoreLabel`, `viewAll?`, `hrefFor?(slug)` | `data/services.json` (featured on home) |
| `process` | `ProcessSteps` ("how it works") | `copy`, `steps` | `data/process.json` |
| `estimate` | `EstimateSection` | `copy`, `calculator` (ReactNode), `points?` | `data/rates.json` |
| `beforeAfter` | `BeforeAfterSection` → `ProjectGrid` | `copy`, `projects`, `serviceNames`, `areaNames`, `labels`, `lite?`, `viewAll?` | `data/projects.json` (featured) |
| `stats` | `StatsSection` | `copy`, `stats` | `data/stats.json` |
| `reviews` | `ReviewsSection` | `copy?`, `reviews`, `sampleLabel`, `limit?`, `viewAll?`, `serviceNames?` | `data/testimonials.json` |
| `serviceAreas` | `ServiceAreasSection` (list + map) | `copy`, `areas`, `office`, `labels`, `hrefFor?`, `activeSlug?`, `embed?` | `data/areas.json` |
| `faq` | `FaqSection` | `copy?`, `faqs`, `limit?`, `viewAll?` | `data/faqs.json` |
| `team` | `TeamSection` | `copy`, `team`, `sampleLabel` | `data/team.json` |
| `cta` | `CtaSection` | `copy` (title, subtitle, primary/secondary links), `externalLabel` | `site.json` → `blocks.cta` |

### Page-only sections

| Page (`pages.…`) | Keys | Component |
| --- | --- | --- |
| `home` | `hero` | `HeroSection`: `hero` copy, `phone`, `telHref`, `externalLabel`, `aside` (the compact calculator) |
| `about` | `story`, `values` | `StorySection` (`story`), `ValuesSection` (`values`) |
| `services.detail` | `detail`, `areaLinks` | `ServiceDetail` (`service`, `copy`, `site`), `LinkListSection` (`copy`, `links`, `columns?`) |
| `areas` | `areaIndex` | `ServiceAreasSection` with the click-to-load map embed |
| `areas.detail` | `areaIntro`, `areaServices`, `nearbyAreas` | `IntroSection` (`title?`, `paragraphs`, `facts?`, `aside?`), `ServicesSection`, `LinkListSection` |
| `areas.serviceArea` | `serviceAreaIntro`, `nearbyAreas` | `IntroSection`, `LinkListSection` |
| `projects` | `projectGrid` | `ProjectGrid` (all projects) |
| `reviews` | `reviewSummary`, `reviewList` | `ReviewSummary` (`reviews`, `labels`, `writeReview?`), `ReviewsSection` |
| `faq` | `faqList` | `FaqSection` (all FAQs) |
| `quote` | `quoteForm` | `QuoteSection` (`form`: QuoteForm props) → `QuoteForm` (multi-step) |
| `contact` | `contactMain`, `map` | `ContactMain` (`site`, `services`, `privacyHref`), `MapSection` (`copy`, `embed`) |

Current demo order: home = hero, trustBadges, services, process, beforeAfter, stats, reviews, serviceAreas, faq, cta.

To add a section: build the component with props, add its key to `SHARED_SECTION_KEYS` or `PAGE_SECTION_KEYS` in `schema.ts`, add its copy to `blocks` (schema + JSON), and register a render function in `sharedSections()` or in the page.

### Family UI blocks (`src/components/features/`)

| Component | What it does | Props |
| --- | --- | --- |
| `EstimateCalculator` | Instant price range from `rates.json`: base + per-unit × (qty − 1), × urgency × property type, + add-ons, ± `spread`, rounded. "Book" carries the choices to `/quote` in the URL. Maths in `src/lib/estimate.ts`. | `rates`, `services`, `copy`, `title`, `initialService?`, `compact?`, `quoteHref?` |
| `QuoteForm` | 4-step quote (job → location/slot → contact → review) with the live estimate beside it, prefilled from the calculator. Mock submit returns a reference like `Q-AB12C`. | `rates`, `services`, `areas`, `copy`, `aside`, `privacy`, `endpoint` |
| `BeforeAfterSlider` | Accessible range-input slider with clip-path; keyboard and touch. Static side-by-side under `lite`. | `before`, `after`, `labels`, `sizes?`, `initial?` |
| `ServiceAreaMap` | Inline SVG map of areas projected from lat/lng (no third-party tiles). | `areas`, `office`, `title`, `officeLabel`, `activeSlug?` |
| `EmergencyBar` | Red top bar with a call link (`features.emergencyBar`, text in `emergency`). | `label`, `message`, `callLabel`, `phone`, `telHref` |
| `DisclaimerGate` | Compliance gate for advocates/CAs (`compliance.disclaimerGate`, off by default). Server-rendered, makes `#main` inert until accepted, remembered in localStorage, no flash on later visits. | `title`, `paragraphs`, `acceptLabel`, `declineLabel`, `declineHref` |

Trust badges row and "how it works" are the `trustBadges` and `process` sections above.

## Pages and routes

`/` · `/services/` · `/services/<service>/` · `/services/<service>/<area>/` (every service × area, generated) · `/areas/` · `/areas/<area>/` · `/projects/` · `/reviews/` · `/about/` · `/faq/` · `/quote/` · `/contact/` · `/legal/<slug>/` · 404. Service × area pages fill `{service}`, `{area}`, `{responseTime}`, `{pincode}` in `pages.areas.serviceArea` templates.

## JSON files to edit when adapting to a new niche

| File | What to change |
| --- | --- |
| `content/site.json` | `business` (name, category, description), `contact`, `nav`, `footer`, `seo`, `emergency`, `theme.colorPreset`, `features`, `compliance` (incl. `disclaimerGate`), `blocks` (section headings), `pages` (copy + section order), `ui.estimate`/`ui.quote` labels (units, urgency names) |
| `content/legal.json` | Usually unchanged; review refund/shipping wording for the niche |
| `data/services.json` | Services: slug, title, summary, description, icon, image, features, price text, featured, seo |
| `data/rates.json` | Calculator: currency/locale, `visitCharge`, `spread`, `roundTo`, per-service `unit`, `base`, `perUnit`, qty limits, `urgency`, `property`, `addOns` |
| `data/areas.json` | Areas served: slug, name, pincode, `responseTime`, `geo` (lat/lng for the map), `nearby` |
| `data/projects.json` | Before/after jobs (images in `public/images/`), service, area, duration, cost, `featured` |
| `data/testimonials.json` | Reviews with service, area, date (`sample: true` until real) |
| `data/faqs.json` | FAQs; `services` tags show them on service pages |
| `data/trust-badges.json` | Trust row (icon, title, text) |
| `data/process.json` | "How it works" steps |
| `data/stats.json`, `data/team.json` | Numbers band and team |
| `public/images/`, `src/app/icon.svg` | Project before/after pairs, about photo, favicon (WebP, ≤ ~200 KB) |
| `src/theme/tokens.ts`, `src/theme/fonts.ts` | Only if the three presets and two pairings are not enough |

Icons are referenced by key; add missing lucide icons to `src/components/primitives/icon-names.ts` and `icon-registry.ts`. Set `business.category` (see `src/lib/seo/categories.ts`) so JSON-LD uses the right schema.org type.

## Map of the code

```
content/site.json          business + page copy/order + blocks + UI strings + flags
content/legal.json         privacy / terms / refund / shipping templates ({{placeholders}})
data/*.json                services, rates, areas, projects, testimonials, faqs, trust-badges, process, stats, team
public/images/             WebP images (no optimiser in static export)
scripts/validate-content.ts  `pnpm validate`: schemas + cross-file checks (slugs, nearby areas, rates, links, images)
src/lib/schema.ts          zod schemas + types; SHARED_SECTION_KEYS / PAGE_SECTION_KEYS
src/lib/data.ts            data access layer, server-only
src/lib/forms.ts           client-safe submitForm({ kind: "contact" | "quote", input }, endpoint): mock when endpoint is empty
src/lib/estimate.ts        calculator maths + URL (de)serialisation, client-safe
src/lib/paths.ts           client-safe helpers and shared constants (no imports)
src/lib/routes.ts          static routes, areaPath, serviceAreaPath
src/lib/seo/               metadata, JSON-LD (LocalBusiness, Service, FAQ, breadcrumbs)
src/theme/                 tokens.ts (tokens + COLOR_PRESETS), presets.ts, fonts.ts + font-pairings/
src/components/sections/   all sections + registry.tsx (SectionList, sharedSections)
src/components/features/   calculator, quote form, slider, area map, emergency bar, disclaimer gate, contact form, map embed, WhatsApp, call bar...
src/components/motion/     Reveal (CSS), HeavyEffect + effects/, MotionProvider (lite flag), SmoothScrollProvider
src/components/layout/     Header, MobileMenu (Popover API), Footer
src/app/                   routes listed above, sitemap.xml, robots.txt, og.png
```

## Commands

```bash
pnpm dev          # local dev server
pnpm validate     # validate all content (runs before build)
pnpm check        # validate + lint + typecheck
pnpm build        # validate + static export to out/
pnpm preview      # serve out/ locally (after build)
pnpm images       # convert public/images/*.jpg|png to optimised WebP
```

Before you finish any change: `pnpm check && pnpm build` must pass. Test at 360px width with no console errors.

## Feature flags (content/site.json)

| Flag | Effect |
| --- | --- |
| `features.lite` | No reveal animations, no smooth scroll, no heavy effects, static before/after pairs instead of sliders. Fastest site. |
| `features.smoothScroll` | Lenis smooth scrolling (off by default; ignored under `lite` or reduced motion). |
| `features.emergencyBar` | Red 24×7 bar above the header. |
| `features.whatsappButton` | Floating WhatsApp button with `contact.whatsappMessage`. |
| `features.mobileCallBar` | Sticky Call + WhatsApp bar on phones. |
| `features.themeToggle` | Light/dark switch (off in Simple Clean). |
| `theme.colorPreset` | `blue` / `green` / `orange`. |
| `compliance.disclaimerGate.enabled` | Disclaimer gate before the site (advocates, CAs). |
| `demoBadge.enabled` | Demo pill. **false = live client site** (stricter validation). |
| `compliance.cookieNotice`, `compliance.legalPages.*` | Cookie notice; which legal pages exist. |
| `seo.noindex` | Keep out of search engines (demos). |
| `forms.endpoint` | Empty = mock responses. An https URL = contact and quote forms POST JSON there. |

## Measured performance (Lighthouse 12, mobile, local static build)

Home 84–88, service × area page 87–89, projects 92, quote 80–86 (react-hook-form + zod); with `features.lite`: home 90, inner pages 91. FCP/LCP ≈ 0.9 s, CLS 0. Accessibility and Best Practices 100. SEO shows 66–69 only because the demo is `noindex`. Most of the remaining Total Blocking Time is the React/Next.js runtime itself (untouched wt-base home scored 61–65 on the same machine).

## Making a client site from this template

1. Create the repo: `gh repo create Web-Tattva/<client> --template Web-Tattva/wt-services-simple --public --clone`, then `pnpm install`.
2. Replace `content/site.json` and `data/*.json` with the client's details (table above). Remove or replace every `"sample": true` item.
3. Set `url`, `seo.noindex: false`, `demoBadge.enabled: false`, check `compliance`. Have the client review the legal text: it is a generic starting point, not legal advice.
4. `pnpm build` (validation refuses placeholders on a live site), then deploy `out/`.
