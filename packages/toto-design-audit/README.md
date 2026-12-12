# toto-design-audit

A read-only CLI that scans a React / Next.js repo and writes a factual inventory of its visual values. The inventory is the input of the design token proposal (F03) and of drift detection (F11).

```bash
npx toto-design-audit <path> [--out <dir>]
```

- Scans the repo at `<path>`. It never writes into it. If `--out` is the repo or inside it, the command stops with an error.
- Writes `inventory.json` and `report.md` to `./toto-design-audit/`, or to `--out <dir>`.
- Skips `node_modules`, build output (`.next`, `dist`, `build`, `out`), `coverage`, test folders (`test`, `tests`, `__tests__`, `__mocks__`), test files (`*.test.*`, `*.spec.*`) and files matched by the `.gitignore` at the root of the repo.
- Running it twice on the same repo gives identical output.

Exit codes: `0` success, `1` the audit failed (bad path, output inside the repo, unexpected error), `2` invalid arguments.

## What it collects

| Source | What |
| --- | --- |
| CSS files (parsed with PostCSS) | Values of the tracked properties, custom property declarations, breakpoints in `@media`, classes in `@apply` |
| `style` props in TSX / JSX | Literal values of the tracked properties |
| `className` strings and `cn()` / `clsx()` / `cva()` calls | Raw class names, resolved to values through Tailwind (see below) |
| Tailwind classes in the dependencies listed in the Tailwind `content` setting | Values, in a separate section |

Tracked value kinds: `color`, `fontSize`, `fontWeight`, `fontFamily`, `lineHeight`, `spacing` (padding, margin, gap), `size` (width, height and their min / max), `radius`, `border`, `shadow`, `opacity`, `zIndex`, `breakpoint` (width / height conditions in media queries), `transitionDuration`.

Rules worth knowing:
- Values are normalized: whitespace is collapsed and the case is lowered (except `var()` references and font families), so `#FFF` and `#fff` are one value.
- Shorthands give one value per part: `padding: 8px 16px` is `8px` and `16px`. `box-shadow` gives one value per shadow, `transition` one duration per transition.
- A number in an inline style gets `px`, except for `opacity`, `zIndex`, `fontWeight` and `lineHeight` (as in React). `0` stays `0`.
- A custom property is recorded as a `color` value only when its value is a color literal (hex, `rgb()`, `hsl()`...). An HSL triple like `0 0% 3.9%` is not a color literal. Other values are in `cssVariables` only: their kind depends on how the variable is used.
- Anything that cannot be read is listed in `unresolved`, never guessed: a file that fails to parse, an inline style value built at runtime, a class name built at runtime (`className={styles.box}`, `` `x-${size}` ``, a variable passed to `cn()`).

## Tailwind resolution

Tailwind classes (from `className`, `cn()`, `clsx()`, `cva()` and `@apply`) are resolved by **the Tailwind installed in the scanned app, with the app's own `tailwind.config.*`**. The audit asks it to generate the CSS for exactly the collected classes, reads that CSS the way it reads any CSS, and attributes each value back to the places the class is written. Nothing is guessed from class names, so a customized scale is respected: if the app sets `text-base` to 12px, that is what is reported.

- Custom scales, opacity modifiers (`text-black/50` is `rgb(0 0 0 / 0.5)`), arbitrary values (`text-[11px]`, `bg-[#5ddef4]`) and prefixes (`hover:`, `md:`, `dark:md:`) are handled. The prefixes are recorded with the value in `variant`, and the class in `className`.
- Colors through CSS variables (`bg-primary` → `hsl(var(--primary))`) are resolved through the variable declared in the app CSS (`:root` wins). A variable declared nowhere stays as `var(...)`.
- Opaque `rgb()` colors are written as hex (`bg-cyan-800` is `#155e75`). `rem` values stay in `rem`.
- Tailwind's internal variables are not design values: the inert `0 0 #0000` shadows, and the `calc()` arithmetic of `space-*` / `divide-*` utilities, are dropped.
- A class gives each of its values once per place it is written, even if several declarations hold the same value (`px-4` is `1rem`, once).
- Class names built at runtime are listed in `unresolved`, never guessed.
- **Tailwind 3 only.** With Tailwind 4, no Tailwind, or a config that fails to load, Tailwind resolution stops: `tailwind.status` and `tailwind.message` say why, the CLI prints the message, and the rest of the scan still runs.

**Dependencies.** Folders in `node_modules` that the app's Tailwind `content` setting includes (for example `./node_modules/toto-react/dist/**/*.js`) are scanned too. Only the string literals of those files are read. Their values are reported per package in `dependencies`, and are **not** counted in `values` or `classNames`, so the counts of the app stay its own.

## `inventory.json`

`schemaVersion` is `2`. It changes on any breaking change of the structure below.

```json
{
  "schemaVersion": 2,
  "values": {
    "color": [
      {
        "value": "#ffffff",
        "count": 2,
        "sources": ["css", "css-variable"],
        "locations": [
          { "file": "app/globals.css", "line": 3, "source": "css-variable" },
          { "file": "components/card.css", "line": 2, "source": "css" }
        ]
      }
    ],
    "fontSize": [],
    "...": "one key per value kind, always present"
  },
  "cssVariables": [
    { "name": "--app-header-height", "value": "56px", "selector": ":root", "file": "app/globals.css", "line": 4 }
  ],
  "tailwind": { "status": "resolved", "version": "3.4.19" },
  "dependencies": [
    {
      "package": "toto-react",
      "values": {
        "color": [
          {
            "value": "#d9f99d",
            "count": 1,
            "sources": ["tailwind"],
            "locations": [{ "file": "node_modules/toto-react/dist/index.js", "line": 4, "source": "tailwind", "className": "bg-lime-200" }]
          }
        ],
        "...": "one key per value kind, always present"
      }
    }
  ],
  "classNames": [
    {
      "name": "px-4",
      "count": 1,
      "locations": [{ "file": "components/card.css", "line": 9, "origin": "apply" }]
    }
  ],
  "unresolved": [
    { "file": "components/Button.tsx", "line": 7, "reason": "Inline style value built at runtime", "snippet": "color: tone" }
  ]
}
```

| Field | Meaning |
| --- | --- |
| `values` | Object with one key per value kind (all present, possibly empty). Each is a list of entries sorted by `count` descending, then `value`. |
| `values.<kind>[].value` | The normalized value. |
| `values.<kind>[].count` | Number of places the value is used. Equals `locations.length`. |
| `values.<kind>[].sources` | Distinct source kinds, sorted. One of `css`, `css-variable` (a color custom property), `inline-style`, `tailwind` (a Tailwind class), `tailwind-arbitrary` (a Tailwind class with a `[...]` value). |
| `values.<kind>[].locations` | Every place, sorted by file, line, source, then class. `file` is relative to the scanned repo with forward slashes, `line` is 1-based. For the Tailwind sources: `className` is the class as written, `variant` its prefixes (`md`, `dark:hover`), absent when it has none. |
| `tailwind` | `status` is `resolved`, `not-installed`, `unsupported` (not Tailwind 3) or `failed` (config or generation error). `version` is the installed version when there is one. `message` says why when `status` is not `resolved`. |
| `dependencies` | One entry per dependency package with values, sorted by name: `package` and `values`, shaped like the top-level `values` (every kind present). Locations point into `node_modules`. Empty when the Tailwind `content` has no `node_modules` entry. |
| `cssVariables` | Every custom property declaration with its value as written (whitespace collapsed) and the selector (or `@at-rule`) of its block. Sorted by file, line, name. |
| `classNames` | Raw class names of the app, sorted by `count` descending then name. `origin` is one of `apply`, `className`, `cn`, `clsx`, `cva`. Prefixes such as `md:` are kept in `name`. |
| `unresolved` | What could not be read. `snippet` is the source text involved, when there is one. A file that fails to parse has `line` of the first syntax error. Sorted by file and line. |

The output holds no timestamps and no absolute paths.

## `report.md`

A readable summary of the same data: the Tailwind status, per value kind a table sorted by count, then the CSS variables, the class names, the values from dependencies (per package) and the unresolved list.

## Development

```bash
npm run build --workspace toto-design-audit
npm test --workspace toto-design-audit
```

Tests are Mocha tests in `test/`, mirroring `src/`. The fixture apps used by the tests are in `test/fixtures/`. The `tailwind-app` fixture resolves the `tailwindcss` 3 dev dependency of this package and has a committed `node_modules/fake-ui` (force-added, since `node_modules` is git-ignored) to stand in for a dependency.
