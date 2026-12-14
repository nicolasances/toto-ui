# How to use `TotoList`

> **Deprecated.** `TotoList` is built on `toto-design` and is removed in `toto-react` 2.0.0. Use List and ListItem from `toto-design` instead; see the `migration` table in List.json and ListItem.json.


## What it does

`TotoList` displays a clickable list of items with icon, title, and optional subtitle, plus a loading skeleton mode.

## Usage

```tsx
import { TotoList, type TotoListItem } from "toto-react";

const items: TotoListItem[] = [
  {
    id: "spotify",
    icon: { src: "/images/spotify.svg", alt: "Spotify" },
    title: "Spotify",
    subtitle: "Music source",
    onClick: () => console.log("spotify"),
  },
];

export default function SourcesList() {
  return <TotoList items={items} loading={false} />;
}
```
