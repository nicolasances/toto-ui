# Docs site

A Next.js app in `apps/ds-site` for browsing the design system.

## Why not Storybook
Storybook gives a lot out of the box (props controls, docs pages, visual testing add-ons). But:

- it's a separate build system with its own config and upgrades
- it looks like Storybook, not like a Toto app
- stories would duplicate what the agent docs say, and the two would drift apart

The custom site renders the **same tokens JSON and component manifests that agents read**. Write once, and people and agents see the same thing.

## v1 pages
| Page | Content |
|------|---------|
| Tokens | Color swatches, type scale, spacing scale, radii, shadows. Generated from `tokens/*.json`. |
| Components | List of all components, with purpose. |
| Component | One page per component: live examples, props, variants, do's and don'ts. Generated from the manifest. |
| Layout | `AppShell` and the layout primitives, shown in a phone-sized frame. |
| Drift | Latest audit report for the Toto apps. |

The site is built with `toto-design` itself, so it's also a working example of the design system.

## Hosting
Deployed like the other Toto apps. To be decided when we get there.
