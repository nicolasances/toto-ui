# Components

## Styling
Components are styled with **plain CSS and CSS custom properties**:

- Class names are prefixed: `.tds-button`, `.tds-list-item`.
- Every value comes from a token: `padding: var(--tds-space-2)`. No hardcoded values.
- The package ships one stylesheet, `toto-design/styles.css`. A consuming app imports it once.

No Tailwind inside the library. Rejected options and why:

| Option | Why not |
|--------|---------|
| Tailwind classes in components (what `toto-react` does today) | Every app must scan `node_modules` for classes and stay on a compatible Tailwind version. Fragile, especially with Tailwind 4. |
| CSS Modules | Awkward to bundle in a library. |
| Runtime CSS-in-JS | Doesn't fit React Server Components. |

Apps can still use Tailwind for their own screens, through the `toto-design` Tailwind preset (see [tokens](03-tokens.md)).

## v1 scope

### Primitives (in `toto-design`)
Candidates, based on what exists in `tome` and `toto-react` today. The audit confirms the final list.

| Component | Comes from |
|-----------|------------|
| `Button` | `RoundButton` (`tome`'s own, `app/ui/buttons`), `RoundButton` (toto-react), `TextButton` (`tome`), shadcn `button` (`tome`) |
| `Icon` | `MaskedSvgIcon` (toto-react), the SVG icon components in `tome` (`app/ui/graphics/icons`) |
| `TextInput`, `TextArea`, `Label` | shadcn `input` and `label`, `AnswerTextArea`, `TranslationInput` (`tome`) |
| `SearchInput` | `RepoSearch` (`ape-ui`): `TextInput`, an icon and a `<kbd>`, with its own `/` shortcut |
| `Card` | `Card` (`tome`), shadcn `card` |
| `ProgressBar` | `ProgressBar`, `SessionProgressBar`, `TopicProgressBar` (`tome`), shadcn `progress` |
| `List`, `ListItem` | `TotoList` (toto-react) |
| `Loader` | `Loading` (`tome`) |
| `Notification` | The notification of `ape-ui` (a lime-bordered pill at the top of the screen) |
| `SideMenu` | `SideMenu` (toto-react), `DesktopSidebar` (`tome`) |

Where two or more versions exist, they're merged into one. `RoundButton` is the clearest case: `tome` uses its own version in 14 files and `toto-react`'s in about 18.

### Layout (in `toto-design`)
| Component | What it does |
|-----------|--------------|
| `AppShell` | Full-height PWA frame: safe-area insets (notch, home bar), a header slot, a scrollable content area, a footer slot with the bottom fade, a notification slot. Based on `tome`'s `Header`, `Footer`, `BottomFade` and the `.app-header` / `.app-content` / `.app-footer` classes. |
| `Stack`, `Row` | Vertical / horizontal flex with `gap` from the spacing scale. |
| `Screen` / `Section` | Content width and padding that respond to breakpoints. |

`AppShell` matters most: it's what makes every new app look like part of the same family from the first screen, and it gives agents one obvious starting point for page structure. No full grid system.

### Stays in the app (domain-specific)
In `tome`: the flashcards, the practice components (`PracticeSnake`, `PracticeSections`, `AnswerBox`…), the topic and review cards (`PowerCard`, `ScoreCard`, `TopicTitleCard`…), `TopicsCarousel`, `MemLevel`, `TomeLogo`, the graphs and widgets.

Some of these are domain components built on generic patterns (for example a "stat card" or a "segmented bar"). Those patterns may move into `toto-design` later, once a second app needs them.

### Stays in `toto-react`
API clients, voice and audio, `ChatDock`, `VoiceAgentDock`, `AgentConversationView`. These get restyled to use `toto-design` tokens.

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
`tome` is migrated onto `toto-design` as part of v1:
- local primitives (and the shadcn components in `components/ui`) are replaced by `toto-design` imports and deleted
- raw Tailwind palette classes (`bg-cyan-800`, `bg-lime-200`…) and arbitrary values (`text-[11px]`) are replaced by token-based classes from the `toto-design` Tailwind preset

Done means: the app looks the same as before (except where near-duplicate colors were merged), and the audit reports no drift.
