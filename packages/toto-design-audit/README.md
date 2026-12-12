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
| `className` strings and `cn()` / `clsx()` / `cva()` calls | Raw class names, **not resolved yet** |

Tracked value kinds: `color`, `fontSize`, `fontWeight`, `fontFamily`, `lineHeight`, `spacing` (padding, margin, gap), `size` (width, height and their min / max), `radius`, `border`, `shadow`, `opacity`, `zIndex`, `breakpoint` (width / height conditions in media queries), `transitionDuration`.

Rules worth knowing:
- Values are normalized: whitespace is collapsed and the case is lowered (except `var()` references and font families), so `#FFF` and `#fff` are one value.
- Shorthands give one value per part: `padding: 8px 16px` is `8px` and `16px`. `box-shadow` gives one value per shadow, `transition` one duration per transition.
- A number in an inline style gets `px`, except for `opacity`, `zIndex`, `fontWeight` and `lineHeight` (as in React). `0` stays `0`.
- A custom property is recorded as a `color` value only when its value is a color literal (hex, `rgb()`, `hsl()`...). An HSL triple like `0 0% 3.9%` is not a color literal. Other values are in `cssVariables` only: their kind depends on how the variable is used.
- Anything that cannot be read is listed in `unresolved`, never guessed: a file that fails to parse, an inline style value built at runtime, a class name built at runtime (`className={styles.box}`, `` `x-${size}` ``, a variable passed to `cn()`).

## `inventory.json`

`schemaVersion` is `1`. It changes on any breaking change of the structure below.

```json
{
  "schemaVersion": 1,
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
| `values.<kind>[].sources` | Distinct source kinds, sorted. One of `css`, `css-variable` (a color custom property), `inline-style`. |
| `values.<kind>[].locations` | Every place, sorted by file then line. `file` is relative to the scanned repo with forward slashes, `line` is 1-based. |
| `cssVariables` | Every custom property declaration with its value as written (whitespace collapsed) and the selector (or `@at-rule`) of its block. Sorted by file, line, name. |
| `classNames` | Raw class names, sorted by `count` descending then name. `origin` is one of `apply`, `className`, `cn`, `clsx`, `cva`. Prefixes such as `md:` are kept in `name`. |
| `unresolved` | What could not be read. `snippet` is the source text involved, when there is one. A file that fails to parse has `line` of the first syntax error. Sorted by file and line. |

The output holds no timestamps and no absolute paths.

## `report.md`

A readable summary of the same data: per value kind a table sorted by count, then the CSS variables, the raw class names and the unresolved list.

## Development

```bash
npm run build --workspace toto-design-audit
npm test --workspace toto-design-audit
```

Tests are Mocha tests in `test/`, mirroring `src/`. The fixture apps used by the tests are in `test/fixtures/`.
