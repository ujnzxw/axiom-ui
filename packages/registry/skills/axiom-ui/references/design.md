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
- DeepWork: cobalt signal + quiet graphite workspace; accent violet is reserved for agent context.
- Netfree: 理工蓝 for primary action, 理工红 only for urgent/critical emphasis.
