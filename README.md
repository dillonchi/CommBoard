# commboard

A free, open-source tool for building print-ready communication boards —
for caregiving, nonverbal communication (AAC), travel, classrooms, or
anything where pointing at a picture says it faster than talking.

Pick a template or start blank, add zones and cards, choose icons from a
built-in library, write each card's text in as many languages as you need,
then print it (or save as PDF) at Letter, A4 or Tabloid size. When you're
done, click **Share link** — your whole board is encoded into the URL, so
the link itself *is* the save file.

**Live demo:** _(fill in once deployed — see "Deploy to Cloudflare Pages" below)_

## Why this exists

This started as a one-off: a print-ready board for a Mandarin-speaking
grandparent and an Indonesian-speaking caregiver to understand each other
without a shared language. It generalizes that into a tool anyone can use
for any pair (or more) of languages, any set of needs, and any icons.

## How it works (no backend, on purpose)

- **Your board lives in the URL.** The whole board (title, zones, cards,
  colors, text, icon choices) is JSON, compressed with
  [lz-string](https://github.com/pieroxy/lz-string) and stuffed into the
  page's URL fragment (`#b=...`). Click "Share link" to copy it. Open
  that link anywhere and you get your board back.
- **Also autosaved to your browser.** As a convenience, the current board
  is also kept in `localStorage`, so a refresh doesn't lose your work.
  That's local to *this browser on this device* — it is not a sync
  mechanism and not a backup. **Bookmark or copy your share link** if you
  want to come back to a board later or open it elsewhere.
- **No accounts, no database, no analytics.** This keeps the project free
  to host (a static file server is enough) and keeps sensitive boards —
  which can describe someone's medical needs — out of any server's logs
  or database entirely.

The trade-off: very large or very elaborate boards can make for a long
URL. That's a deliberate choice for v1; see "Roadmap" below for what a
backend (for short links) would add and why it's optional.

## Features

- 2–4+ zones, each with its own color and any number of cards
- A built-in icon library (curated from [Tabler Icons](https://tabler.io/icons),
  MIT-licensed — see `src/lib/icons.ts`), searchable and filterable by category
- Any number of languages per board, each card's text entered per-language
- Reorder zones and cards (drag-and-drop, or the ↑/↓ buttons)
- "Blank" cards with a dashed border, left empty for writing in by hand later
- Paper size presets: Letter, A4, Tabloid — portrait or landscape
- Auto-sizing: icon and text size scale down as a zone gets more cards, so
  a zone keeps fitting the page without manual tuning (see "Known
  limitations")
- Print / Save-as-PDF straight from the browser — no server round-trip
- Import/export as a plain `.json` file, if you'd rather manage boards as
  files than links

## Tech stack

React + TypeScript, built with Vite, styled with Tailwind CSS and
[shadcn/ui](https://ui.shadcn.com) components (Radix primitives under
`src/components/ui/`, added the way the shadcn CLI would generate them).
It still builds to a plain static site — no server-side code, nothing to
run except a static file host.

## Running it locally

```bash
npm install
npm run dev
# open the URL Vite prints (defaults to http://localhost:5173)
```

`npm run build` produces a static `dist/` folder you can serve with
anything (or deploy as below). `npm run preview` serves that build
locally so you can sanity-check it before deploying.

## Deploy to Cloudflare Pages

1. Push this repo to your own GitHub account (or fork it).
2. In the Cloudflare dashboard: **Workers & Pages → Create → Pages →
   Connect to Git**, pick this repo.
3. Build settings: build command `npm run build`, output directory `dist`.
4. Deploy. It's a static site once built, so there's nothing else to
   configure.

## Adding icons

Icons live in `src/lib/icons.ts` as a flat `{ key: "<svg path markup>" }`
object, rendered inside a `viewBox="0 0 24 24"` SVG at runtime with
`stroke="currentColor"` (see `IconGlyph.tsx`). Most are trimmed straight
from [Tabler Icons](https://tabler.io/icons) (MIT License, © Paweł Kuna);
a couple Tabler doesn't have (`shower`, `toilet`) are hand-drawn in the
same style and listed in `CUSTOM_ICON_KEYS`.

To add one:
1. Pick any icon from [tabler.io/icons](https://tabler.io/icons), or draw
   your own at 24×24 in the same stroke style.
2. Copy just its `<path>` elements (drop the invisible bounding-box path)
   into the `ICONS` object in `src/lib/icons.ts`.
3. Add the key to a category in `ICON_CATEGORIES` so it's filterable in
   the picker.

PRs that expand icon coverage (more body-language, emotions, cultural
foods, regional clothing, etc.) are very welcome.

## Adding templates (presets)

Templates live in `src/lib/presets.ts` as plain `Board` objects (see
`src/lib/types.ts`). Add yours to the `PRESETS` array. If you're including
a translation you're not fluent in, please say so in the PR — reviewers
will want to get a native/fluent speaker to check it before merging.

## Known limitations

- **Translation accuracy.** This tool doesn't translate anything for you —
  every piece of text is typed in by whoever builds the board. Several of
  the bundled starter templates include translations typed by a
  non-native speaker as a starting point, flagged as such; treat any
  translation you didn't write yourself as a draft to verify, especially
  for medical or safety-critical phrases.
- **Auto-sizing is a heuristic, not a layout solver.** Icon/text size and
  column count scale off how many cards are in a zone (see `fitForCount`
  in `src/lib/paper.ts`). It works well for the common cases but a zone
  with many cards *and* long text in a less-compact language can still
  overflow its box. Previewing with "Print / Save PDF" before actually
  printing is the way to catch this.
- **Long boards make long share links.** Everything is in the URL; there's
  no server-side short-link option yet (see Roadmap).

## Roadmap / ideas for contributors

- Optional backend (Cloudflare Workers + KV or D1) purely for short share
  links — opt-in, so the no-backend path keeps working for anyone who
  doesn't want their board touching a server at all.
- A public gallery of community-contributed boards/templates.
- Smarter auto-fit (actual text measurement instead of a card-count
  heuristic).
- More paper sizes / custom dimensions.
- RTL language support (Arabic, Hebrew) in the printable layout.

## License

MIT — see `LICENSE`. The bundled icon subset is MIT-licensed
[Tabler Icons](https://tabler.io/icons) (© Paweł Kuna); share-link
compression uses MIT-licensed [lz-string](https://github.com/pieroxy/lz-string)
(© pieroxy); UI components are built on [shadcn/ui](https://ui.shadcn.com)
and [Radix UI](https://www.radix-ui.com) (both MIT).

Contributions welcome — open an issue or a PR.
