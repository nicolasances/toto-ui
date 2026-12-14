# toto-react

A shared React component library for the Toto PWA ecosystem. It provides reusable UI components, hooks, contexts, and API clients used across Toto applications, as well as Next.js API route handlers for backend features such as speech-to-text (STT) and text-to-speech (TTS).

## Installation

```bash
npm install toto-react toto-design
```

`toto-design` is a required peer dependency (`>=0.7.0`). Import both stylesheets once, in your root layout:

```ts
import 'toto-design/styles.css'
import 'toto-react/styles.css'
```

`toto-react` has no Tailwind classes: you do not need `node_modules/toto-react` in your Tailwind `content` any more.

## Usage

### Client-side components, hooks and contexts

```ts
import { /* components, hooks, contexts */ } from 'toto-react';
```

## Components

| Component | How-to |
| --- | --- |
| `AgentConversationView` | [How to use AgentConversationView](docs/how-to/components/agent-conversation-view.md) |
| `AudioVisualizer` | [How to use AudioVisualizer](docs/how-to/components/audio-visualizer.md) |
| `ChatDock` | [How to use ChatDock](docs/how-to/components/chat-dock.md) |
| `ChatInput` | [How to use ChatInput](docs/how-to/components/chat-input.md) |
| `MaskedSvgIcon` | [How to use MaskedSvgIcon](docs/how-to/components/masked-svg-icon.md) |
| `RoundButton` | [How to use RoundButton](docs/how-to/components/round-button.md) |
| `SideMenu` | [How to use SideMenu](docs/how-to/components/side-menu.md) |
| `ToggleableMenuItem` | [How to use ToggleableMenuItem](docs/how-to/components/toggleable-menu-item.md) |
| `TotoList` | [How to use TotoList](docs/how-to/components/toto-list.md) |
| `VoiceAgentDock` | [How to use VoiceAgentDock](docs/how-to/components/voice-agent-dock.md) |

### Deprecated exports

These exports keep their old props, are built on `toto-design`, and log one deprecation hint per page load in development. They are removed in 2.0.0: use the `toto-design` component instead, following the `migration` table in its manifest.

| Deprecated export | Replacement from `toto-design` | Manifest |
| --- | --- | --- |
| `RoundButton` | `Button` | `Button.json` |
| `MaskedSvgIcon` | `Icon` | `Icon.json` |
| `TotoList` | `List` and `ListItem` | `List.json`, `ListItem.json` |
| `SideMenu` | `SideMenu` with `variant="overlay"`, `SideMenuItem`, `SideMenuToggle` | `SideMenu.json` |
| `ToggleableMenuItem` | `SideMenuToggle` | `SideMenuToggle.json` |

### Server-side Next.js API route handlers

Re-export the handlers inside your own `app/api/` routes:

```ts
// app/api/stt/route.ts
export { STTHandler as POST } from 'toto-react/server';
```

## Upgrading to 1.0

`toto-react` 1.0.0 builds on `toto-design`. Breaking changes:

1. `toto-design` is a required **peer dependency**: `npm install toto-design`.
2. Import two stylesheets in your root layout: `toto-design/styles.css` and `toto-react/styles.css`.
3. Looks change slightly where `toto-design` tokens merged colors.
4. `size="car"` on `RoundButton` maps to `m`: car mode is no longer a size.

Nothing else has to change: `RoundButton`, `MaskedSvgIcon`, `TotoList`, `SideMenu` and `ToggleableMenuItem` keep their props (see the deprecated exports above). Their `size` and `color` props still take Tailwind classes, compiled by your own Tailwind. Without a `size`, `MaskedSvgIcon` takes the size of its container (24px by default, no longer 20px).

## Development

### Build

```bash
npm run build
npm test
```

The build produces `dist/` with CommonJS, ESM and TypeScript declaration files, and `dist/styles.css` from the `.css` files next to the components (classes prefixed `.ttr-`, only `--tds-*` tokens). Tests need `toto-design` built (`npm run build` at the root).

### Local consumption

Install the package directly from the local path in another project:

```bash
npm install /path/to/toto-react
```

## Package structure

| Export path      | Description                                             |
| ---------------- | ------------------------------------------------------- |
| `toto-react`     | Client-side components, hooks, contexts and API clients |
| `toto-react/styles.css` | The styles of the components |
| `toto-react/server` | Next.js API route handlers (STT / TTS)               |
