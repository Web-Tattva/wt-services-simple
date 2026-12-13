# wt-services-simple

Web Tattva foundation template for **Local Services & Professionals** in the **Simple Clean** style: white layout, one accent colour, clear type, CSS-only motion. The fastest kit, and the default for budget sites.

Created from [wt-base](https://github.com/Web-Tattva/wt-base). The demo is a fictional plumbing business in Pune with INR prices. To make a site for another niche or client, edit only `content/*.json`, `data/*.json`, the images and (optionally) the theme preset.

| Desktop | Mobile (360px) |
| --- | --- |
| ![Home page on desktop: hero with phone number, two buttons and the instant estimate calculator](docs/screenshots/desktop-home.png) | ![Home page at 360px wide: emergency bar, hero, call buttons and the calculator starting above the fold](docs/screenshots/mobile-home.png) |

**Key interaction: before/after slider** (keyboard, touch and mouse; static pairs in lite mode)

![A project card with the before/after slider dragged to 30 percent, showing a rusted sink trap on the left and the replaced chrome trap on the right](docs/screenshots/before-after-slider.png)

## What's inside

- **Pages:** Home, Services, Service detail, Service × Area pages (generated for every combination), Areas and Area detail, Projects (before/after), Reviews, About, FAQ, Get a Quote (4-step form with live estimate), Contact (click-to-load map, hours), legal pages, 404.
- **Family blocks:** instant estimate calculator driven by `data/rates.json`, trust badges row, "how it works" steps, before/after slider, service-area list with an SVG map, emergency call bar, compliance disclaimer gate (off by default, for advocates and CAs).
- **Reorderable sections:** each page's sections and their order come from `content/site.json` → `pages.<page>.sections`.
- **Looks:** 3 colour presets (`theme.colorPreset`: blue, green, orange) and 2 font pairings (modern, classic).
- **Forms:** UI only, with mock responses (a reference number) until `forms.endpoint` is set.
- **Speed:** no animation library; reveal effects are CSS scroll-driven animations; heavy effects lazy-load behind a poster and switch off with `features.lite` and `prefers-reduced-motion`.

Lighthouse (mobile, local static build): home 84–88, inner pages 87–92, quote page 80–86; with `features.lite` 90–91. Accessibility and Best Practices 100. SEO is lower only because the demo is set to `noindex`.

## Quick start

```bash
gh repo create Web-Tattva/<new-repo> --template Web-Tattva/wt-services-simple --public --clone
cd <new-repo>
pnpm install
pnpm dev
```

Then edit the JSON files listed in [CLAUDE.md](CLAUDE.md#json-files-to-edit-when-adapting-to-a-new-niche) and run `pnpm check && pnpm build`. The build output in `out/` runs on Vercel or any static host.

Requirements: Node.js 22+, pnpm (`corepack enable`).

## Docs

[CLAUDE.md](CLAUDE.md) has the rules, which niches this template suits, how to switch colour and font presets, every section with its props, the list of JSON files to edit, and the go-live steps.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server |
| `pnpm validate` | Validate all content (also runs before every build) |
| `pnpm check` | validate + lint + typecheck |
| `pnpm build` | Validate, then static export to `out/` |
| `pnpm preview` | Serve `out/` locally after a build |
| `pnpm images` | Convert JPG/PNG in `public/images` to optimised WebP |

## Credits

Brand icons: [Simple Icons](https://simpleicons.org) (CC0-1.0) and [Bootstrap Icons](https://icons.getbootstrap.com) (MIT). UI icons: [Lucide](https://lucide.dev) (ISC). Fonts: Inter, Plus Jakarta Sans, Source Sans 3, Source Serif 4 (SIL OFL).
