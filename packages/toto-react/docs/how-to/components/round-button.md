# How to use `RoundButton`

> **Deprecated.** `RoundButton` is built on `toto-design` and is removed in `toto-react` 2.0.0. Use Button from `toto-design` instead; see the `migration` table in Button.json.


## What it does

`RoundButton` renders a circular button with icon support, visual variants, sizes, disabled state, and loading state.

## Usage

```tsx
import { RoundButton } from "toto-react";

export default function SendButton() {
  return (
    <RoundButton
      svgIconPath={{ src: "/images/send.svg", alt: "Send" }}
      onClick={() => console.log("send")}
      type="filled"
      size="s"
    />
  );
}
```
