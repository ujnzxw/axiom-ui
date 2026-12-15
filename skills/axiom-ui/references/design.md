# Axiom design decisions

## Visual direction

Axiom is a calibrated instrument: cool mineral neutrals, a narrow teal brand signal, square-ish geometry and typography that creates hierarchy without shouting. The memorable device is the **measurement rail**: a thin vertical axis with compact annotations used in navigation and documentation. It must encode position or progress, never act as decoration.

- Density: comfortable by default; compact for operator tables and side lists.
- Geometry: 6–12px radii, hairline borders, shadows only for real elevation.
- Layout: content left aligned; one reading column of 46–52rem; operator tables may use the full width.
- Color: brand marks the next action or active state. Success, warning, danger and info appear only with their semantic meaning.
- Type: system Chinese/Latin stack with tabular numbers. Do not load remote fonts.
- Motion: 120–260ms, interruptible, no decorative loop. Streaming cursor and spinner are allowed only for a real active state.

## Page anatomy

```text
┌ rail ┬──────── page header ────────────────┐
│ nav  │ title                         actions│
│      ├──────────────┬─────────────────────┤
│      │ context/list │ focused work        │
│      │              │                     │
└──────┴──────────────┴─────────────────────┘
```

For mobile, collapse the rail behind a named button; keep one bottom composer only when chat is the page's primary job. Add bottom padding equal to safe area plus the composer height.

## Feedback selection

| Need | Use |
| --- | --- |
| Short success with undo | Toast |
| Persistent validation | Inline message |
| Page-level ongoing condition | Banner |
| Must resolve before continuing | Alert or ApprovalRequest |
| Detailed side task | Drawer |
| Short focused decision | Dialog |

## Theme identities

- Axiom: teal instrument + mineral neutral.
- DeepWork: black, white and gray neutral workspace with tight geometry and restrained shadows; color appears only for semantic success, warning, error and info.
- Netfree: frozen production baseline `9cfbd3c` — Apple gray surfaces, Radix Indigo primary, AI Violet identity, restrained school-badge red, original typography, spacing, radius, shadows, controls and responsive layouts. It does not inherit Axiom Default.
- A default theme must never leak into a host product. Use explicit `data-axiom-theme`; keep reset scoped to `.ax-root`.

## Product evolution policy

- Netfree is a live product: visual compatibility is the default and a large visual redesign requires explicit project-owner authorization.
- DeepWork is still in development: neutral, quiet, content-first redesign may continue, but semantic colors and real runtime truth remain mandatory.
- Axiom is independent: if a component cannot match a product theme without changing its appearance or behavior, keep/restore the original product implementation first and improve the Axiom adapter separately.
