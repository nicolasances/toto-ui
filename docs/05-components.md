# Components

## Styling
Components are styled with **plain CSS and CSS custom properties**:

- Class names are prefixed: `.tds-button`, `.tds-list-item`.
- Every value comes from a token: `padding: var(--tds-space-2)`. No hardcoded values.
- The package ships one stylesheet, `toto-ds/styles.css`. A consuming app imports it once.

No Tailwind inside the library. Rejected options and why:

| Option | Why not |
|--------|---------|
| Tailwind classes in components (what `toto-react` does today) | Every app must scan `node_modules` for classes and stay on a compatible Tailwind version. Fragile, especially with Tailwind 4. |
| CSS Modules | Awkward to bundle in a library. |
| Runtime CSS-in-JS | Doesn't fit React Server Components. |

Apps can still use Tailwind for their own screens, through the `toto-ds` Tailwind preset (see [tokens](03-tokens.md)).

## v1 scope

### Primitives (in `toto-ds`)
| Component | Comes from |
|-----------|------------|
| `Button` | `TotoButton` (expenses), `RoundButton` (toto-react) |
| `IconButton` | `TotoIconButton` (expenses) |
| `Icon` | `TotoIcon` (expenses), `MaskedSvgIcon` (toto-react) |
| `TextInput` | `TextInput` (expenses) |
| `Checkbox` | `Checkbox` (expenses) |
| `List`, `ListItem`, `ListAvatar` | `TotoList`, `TotoListAvatar` (expenses), `TotoList` (toto-react) |
| `TitleBar` | `TitleBar` (expenses) |
| `SideMenu` | `SideMenu` (toto-react) |
| `Touchable` | `TouchableOpacity` (expenses) |

Where two versions exist, they're merged into one.

### Layout (in `toto-ds`)
| Component | What it does |
|-----------|--------------|
| `AppShell` | Full-height PWA frame: safe-area insets (notch, home bar), a `TitleBar` slot, a scrollable content area. |
| `Stack`, `Row` | Vertical / horizontal flex with `gap` from the spacing scale. |
| `Screen` / `Section` | Content width and padding that respond to breakpoints. |

`AppShell` matters most: it's what makes every new app look like part of the same family from the first screen, and it gives agents one obvious starting point for page structure. No full grid system.

### Stays in the app (domain-specific)
`AmountSelector`, `CurrencySwitcher`, `MonthNavigator`, `ExpenseListItem`, `MonthSpendingBubble`, the graphs, `MonkeyLoader`.

### Stays in `toto-react`
API clients, voice and audio, `ChatDock`, `VoiceAgentDock`, `AgentConversationView`. These get restyled to use `toto-ds` tokens.

### Out of v1
Charts and data visualization.

## Component manifests
Every component has a manifest, `manifests/<Component>.json`, written together with the component:

- name and purpose (when to use it, when not to)
- props, with types and defaults
- variants
- do's and don'ts
- examples (code snippets)

The docs site renders the manifests for people, and agents read the same files. The exact schema is decided when the first component is built.

## First consumer
`toto-reactjs-expenses` is migrated onto `toto-ds` as part of v1:
- local primitives are replaced by `toto-ds` imports and deleted
- hardcoded values are replaced by tokens

Done means: the app looks the same as before (except where near-duplicate colors were merged), and the audit reports no drift.
