# How to use `MaskedSvgIcon`

> **Deprecated.** `MaskedSvgIcon` is built on `toto-design` and is removed in `toto-react` 2.0.0. Use Icon from `toto-design` instead; see the `migration` table in Icon.json.


## What it does

`MaskedSvgIcon` renders an SVG icon with CSS masking so you can tint it with Tailwind color classes.

## Usage

```tsx
import { MaskedSvgIcon } from "toto-react";

export default function ExampleIcon() {
  return (
    <MaskedSvgIcon
      src="/images/menu.svg"
      alt="Menu"
      size="w-5 h-5"
      color="bg-cyan-800"
    />
  );
}
```
