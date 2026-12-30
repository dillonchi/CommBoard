# commboard

![commboard demo — the editor, simple-mode card editing, Use mode, and PDF export](docs/media/demo.gif)

A free, open-source tool for building print-ready communication boards —
for caregiving, nonverbal communication (AAC), classrooms, travel, or
make your own!

Pick a template or start blank, add zones and cards, choose icons from a
built-in library, write each card's text in as many languages as you need,
then print it (or save as PDF) at Letter, A4 or Tabloid size. When you're
done, click **Share link** — your whole board is encoded into the URL, so
the link itself *is* the save file.

**Live demo:** https://experiments.dillonchi.com/commboard/app/

## Why this exists

I was visiting my grandparents and watched them struggle to tell us, and
the staff helping care for them, what they needed. I looked for a tool to
build a printable, bilingual board for them and couldn't find one that
was actually easy to customize — so I built one. It's since generalized
into a tool anyone can use for any number of languages, any set of needs,
and any icons.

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
- **No accounts, no database.** This keeps the project free to host (a
  static file server is enough) and keeps sensitive boards — which can
  describe someone's medical needs — out of any server's logs or database
  entirely. There is an *optional*, off-by-default analytics snippet (see
  "Analytics" below) — it only ever sees pageviews and anonymous feature
  clicks, never board content, and the share link's hash is cleared from
  the address bar the moment a shared board loads, specifically so no
  script on the page (analytics included) can ever read sensitive board
  data out of the URL.

The trade-off: very large or very elaborate boards can make for a long
URL — long enough that **the QR code feature (below) can fail outright
for a big board**, not just look denser. That's confirmed behavior, not
a theoretical worry: a realistic multi-zone caregiving board can exceed
what a QR code can physically hold. The project still doesn't use a
backend to work around this (a short-link service means board content —
sometimes medical needs — touching a database somewhere), and the app
falls back to printing the plain-text link instead. See "Known
limitations" and "Roadmap" for the trade-offs of changing this.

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
- **Use mode**: a "Use this board" toggle swaps the editor for a large,
  simplified tap-to-hear view — tapping a card speaks its text out loud
  using the browser's built-in, fully local text-to-speech (no network
  call, no backend). A link can point straight into this view (that's
  what the printed QR code does) so the board's actual user never sees
  the editor.
- **QR + link**: prints a QR code of the share link (generated entirely
  in your browser — see "How it works") plus the raw link as text, so
  the board can be scanned open on a phone. Falls back to text-only if
  the board's too big for a QR code to hold (see above).
- **Zone library**: "+ Insert zone from library" drops a ready-made Pain
  Scale, Medication Schedule, or Vitals & Symptoms zone into any board,
  built from icons already in the set — see "Adding zone templates"
  below to add more.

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

### Deploying under a subpath (e.g. behind a reverse proxy)

If this app will be served at a path other than the root of its own domain —
for example `https://experiments.dillonchi.com/commboard/app/`, proxied there
by a separate gateway Worker — use `npm run build:experiments` (or
`vite build --base=/your/prefix/`) instead of the plain `npm run build`. That
sets every emitted asset URL to start with that prefix, so they still resolve
once a proxy strips the prefix back off before forwarding to this app's own
Pages origin. The default `npm run build` keeps `base: '/'` and is what you
want for a normal subdomain or root deployment.

## Analytics

Off by default — no token, no script, nothing loaded. If you want basic,
privacy-respecting pageview stats:

1. In the Cloudflare dashboard: **Analytics & Logs → Web Analytics → Add a
   site**, choose **Manual setup**, and copy the token out of the
   `data-cf-beacon` snippet it gives you (just the token, not the whole
   `<script>` tag).
2. Put it in a `.env` file (copy `.env.example`): `VITE_CF_BEACON_TOKEN=...`.
3. Rebuild (`npm run build`). `src/lib/analytics.ts` injects the beacon
   script only when that variable is set.

[Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/)
is free on every plan, doesn't use cookies, and doesn't fingerprint
visitors by IP or User-Agent. If you deploy on Cloudflare Pages, you may
also get basic traffic stats automatically at the zone level with zero
setup — the manual snippet above is only needed for pageviews on a
non-Cloudflare host, or if you want the counter below as well.

**Being honest about "feature clicks":** plain Cloudflare Web Analytics
only auto-reports pageviews — it has no event API, so it can't natively
log "share button clicked" or "preset X loaded". `trackEvent()` in
`src/lib/analytics.ts` calls those out anyway (never with board content,
only things like a preset's id or a button name), but it's a no-op unless
you also wire up one of:
- **Cloudflare Zaraz** (free, same dashboard) — enable it for your zone
  and add a trigger on `zaraz.track()`.
- **[GoatCounter](https://www.goatcounter.com)** instead of Cloudflare Web
  Analytics — also free, open-source, and supports custom events
  (`goatcounter.count()`) in the same one-line script, no separate
  product to configure.

Neither is required — pageviews alone work out of the box once you set a
token.

## Translation suggestions

Next to each non-primary-language field, a small ✨ button offers a
machine-translated draft from the board's first language. It is never
automatic and the result always lands in a plain, editable text box
labeled "machine-suggested — please verify" — nothing is trusted or
auto-submitted. See `src/lib/translate.ts`. Two backends, tried in order:

1. **Chrome/Edge's built-in on-device Translator API**
   (`window.Translator`) — fully local, zero network calls, powered by a
   model (Gemini Nano) downloaded once to the device. As of this writing
   it needs **Chrome 138+ or Edge 148+ on desktop**; it is not available
   in Firefox or Safari, and desktop-only support is what Chrome's own
   docs state (there are conflicting signs of early Android rollout —
   worth re-checking Chrome's release notes before relying on it there).
   The first use per language pair downloads a model, which needs real
   device storage and a user gesture — this only ever happens from a
   click, never in the background.
2. **[MyMemory](https://mymemory.translated.net/)** — used as a fallback
   when the on-device API isn't available. Free, no signup or API key
   required, callable directly from the browser (CORS-enabled). The
   trade-off: it's a live call to a third-party server (so only the one
   phrase being translated is sent — never the whole board), it has a
   modest daily rate limit per IP (sources vary: roughly 1,000–5,000
   words/day anonymously), and translation quality is a mix of
   human-contributed memory and machine translation — treat it the same
   as any other draft translation in this project (see "Known
   limitations" below).

Not used: the public `libretranslate.com` instance now requires a paid
API key, and self-hosting LibreTranslate would mean standing up a server
just for this, which cuts against the project's no-backend design. If you
want a fully private, works-everywhere option, self-hosting LibreTranslate
and pointing your own fork at it is a reasonable thing to add — see
Roadmap.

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

## Adding zone templates (the "+ Insert zone from library" list)

Smaller than a full preset: a single zone you can drop into *any* board.
These live in `ZONE_TEMPLATES` in `src/lib/presets.ts` (next to `PRESETS`)
as a `{ id, name, description, zone: Zone }` object. Write the `text` in
English only — when a zone template is inserted, every field for the
board's *other* languages is created blank and ready for the per-field ✨
translate-suggest button, so there's no need to pre-translate a template
into every language anyone might use it in. Build it from icons already
in `src/lib/icons.ts` where you can; only add a new icon (see "Adding
icons" above) if nothing existing fits.

## Known limitations

- **Translation accuracy.** Text is typed in by whoever builds the board,
  optionally with a machine-translated draft suggestion (see "Translation
  suggestions" above) to speed that up. Several of the bundled starter
  templates also include translations typed by a non-native speaker as a
  starting point, flagged as such. Treat any translation you didn't write
  or verify yourself — machine-suggested or otherwise — as a draft,
  especially for medical or safety-critical phrases.
- **Auto-sizing is a heuristic, not a layout solver.** Icon/text size and
  column count scale off how many cards are in a zone (see `fitForCount`
  in `src/lib/paper.ts`). It works well for the common cases but a zone
  with many cards *and* long text in a less-compact language can still
  overflow its box. Previewing with "Print / Save PDF" before actually
  printing is the way to catch this.
- **Long boards make long share links — and can break the QR code
  entirely.** Everything is in the URL, and QR codes have a hard data
  ceiling (not just a "gets denser" soft limit). Past a certain board
  size, "QR + link" can't generate a QR code at all and falls back to
  printing the raw link as text only. There's no server-side short-link
  option to work around this yet (see Roadmap) — by design, so sensitive
  board content never has to touch a database just to get a shorter URL.
- **Text-to-speech and translation depend on the device/browser.** Use
  mode's tap-to-hear relies on the browser's built-in `speechSynthesis` —
  available almost everywhere, but voice quality and language coverage
  vary by OS/browser. See "Translation suggestions" above for the
  on-device/MyMemory trade-offs for translation specifically.

## Roadmap / ideas for contributors

- Optional backend (Cloudflare Workers + KV or D1) purely for short share
  links — opt-in, so the no-backend path keeps working for anyone who
  doesn't want their board touching a server at all.
- A public gallery of community-contributed boards/templates.
- Smarter auto-fit (actual text measurement instead of a card-count
  heuristic).
- More paper sizes / custom dimensions.
- RTL language support (Arabic, Hebrew) in the printable layout.
- An optional, self-hosted LibreTranslate backend as a fully private,
  works-in-any-browser alternative to the on-device/MyMemory translate
  suggestions.

## License

MIT — see `LICENSE`. The bundled icon subset is MIT-licensed
[Tabler Icons](https://tabler.io/icons) (© Paweł Kuna); share-link
compression uses MIT-licensed [lz-string](https://github.com/pieroxy/lz-string)
(© pieroxy); UI components are built on [shadcn/ui](https://ui.shadcn.com)
and [Radix UI](https://www.radix-ui.com) (both MIT).

Contributions welcome — open an issue or a PR.
