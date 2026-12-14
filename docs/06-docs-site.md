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
| Home | What the design system is, getting started steps, links to the other pages, the `toto-design` version. |
| Tokens | Color swatches, type scale, spacing scale, radii, shadows. Generated from `tokens/*.json`. |
| Components | List of all components, with purpose. |
| Component | One page per component: live examples, props, variants, do's and don'ts. Generated from the manifest. |
| Layout | `AppShell` and the layout primitives, shown in a phone-sized frame. |
| Drift | Latest audit report for the Toto apps. |

The site is built with `toto-design` itself, so it's also a working example of the design system. Every page is framed by `AppShell`: a `SideMenu` sidebar on wide screens, and on narrow ones a header whose menu button opens the same `SideMenu` as an overlay. The navigation is generated from the manifests (`apps/ds-site/lib/siteNav.ts`). See [F04, section 8](features/F04-app-shell-and-layout.md#8-ds-site-built-on-appshell-23).

## Hosting
Deployed like the other Toto apps. To be decided when we get there.
