# Reference implementation research

Reviewed 2026-12-16 from public source and rendered documentation. This is a generic capability study. It does not assume that every upstream feature belongs in Axiom UI.

## Tone UI

- Official site: <https://tonenote.chendahuang.com/zh>
- Source: <https://github.com/realchendahuang/tonenote>, repository default branch tree observed at `652f27266f34cb8555da3d5f0301caec8214b20f`.
- License: MIT.

The rendered Chinese site exposes a broad catalog spanning basic inputs, overlays, navigation, data display, AI interaction and page blocks. The components index enumerated 188 links in the inspected HTML, including buttons, dialogs, segmented controls, file dropzones, command dialogs, side navigation, data grids, charts, chat messages, tool traces, approval cards and context trays. That is an inventory of published entries, not a claim that all implementations meet Axiom's runtime or accessibility bar.

Source review established four useful design mechanisms:

1. **Cross-framework geometry schema.** `packages/tokens/src/schema/geometry.ts` defines shared radii, control heights, button padding, input padding, checkbox sizes and switch dimensions for React, Vue, CSS and HTML outputs. This prevents drift between frameworks.
2. **Motion beyond duration presets.** `packages/tokens/src/schema/motion.ts` includes spring parameters and analytical evaluation. Axiom currently keeps compact duration and easing tokens; spring evaluation is a candidate for interaction-heavy components.
3. **Layered token architecture.** `scripts/build-tokens.ts` and palette schemas generate primitive, semantic and component variables from a central source. Axiom uses the same principle with primitive ramps, semantic roles and theme presets compiled by `createTheme`.
4. **Component coverage as recipes.** The CSS and registry split components into categories and modules. Axiom adopts the searchable catalog and category model while keeping runtime packages as the source of behavior.

Potential additions evaluated for Axiom: richer component measures, complete state roles, typography and motion expansion, data-table and chart primitives, command palette, file dropzone, multi-step forms, AI approval and tool traces. Existing Axiom counterparts were retained where they already provide tested behavior. Visual effects such as glass materials and oversized continuous corners were not promoted into default tokens because they are not shared semantic necessities.

## Radix UI Primitives

- Source: <https://github.com/radix-ui/primitives/blob/main/packages/react/dialog/src/dialog.tsx>, blob `6933b76fb5cd55fd0336e312cc4199a40768da59`.
- License: MIT.

The Dialog implementation composes focus scope, dismissal, portal and aria-hidden behavior. It uses `aria-haspopup`, `aria-expanded`, controlled open state and `aria-modal` through its primitive parts. Focus trapping, outside pointer handling and returning focus to the trigger are explicit responsibilities.

Axiom's native dialog tests and focus restoration follow this contract. Axiom does not copy the upstream implementation or add a new runtime dependency for behavior already supplied by native `dialog` and tested focus management.

## Reka UI

- Source: <https://github.com/unovue/reka-ui/blob/v2/packages/core/src/Tabs/TabsTrigger.vue>, blob `595532a72b7b484a9465f8295d296a36f3c1f086`.
- License: MIT.

The Vue Tabs trigger uses a roving focus item, supports automatic and manual activation, sets `aria-selected`, connects `aria-controls` to its panel and prevents focus on disabled items. Axiom's Vue Tabs implementation now uses per-instance IDs, roving `tabindex`, arrow/Home/End navigation, disabled skipping and matching React behavior.

## Capability classification

| Area | Classification | Axiom decision |
| --- | --- | --- |
| OKLCH primitives, semantic roles, density, elevation, focus | A | already present with generated CSS and DTCG data |
| Shared cross-framework control geometry | B | expanded component and focus measures |
| Spring motion | C | duration/easing expanded now; spring solver remains exploratory |
| Theme generator and schema | A/B | preset-based public compiler with validation and JSON Schema |
| Registry, CLI and audit | A/B | manifest and dynamic release discovery improved |
| React/Vue keyboard and state parity | B | tabs, progress, inputs, async state and renderer contracts strengthened |
| Rich components such as data grid, command menu, chart suite | C/E | adopt only with real implementation, tests and accessibility coverage |
| Decorative glass and continuous corner effects | F by default | available as product-level expression if a consumer requires it |

## Adoption rule

A capability enters the core only when it has a clear semantic role, works across themes and schemes, respects density and accessibility, and is implemented and documented for its supported frameworks. Counts are derived from real exports and tested behavior. Planned entries are not reported as completed components.

## Advanced capability follow-up

The 2026-12-16 expansion evaluated capabilities against mature public contracts rather than copying product pages:

- **Charts:** ECharts and Recharts separate series data from visual configuration; visx shows how low-level scales can be reused. Axiom keeps a small, optional SVG geometry layer and a token map instead of shipping a full general charting engine to every consumer. Cross-series brushes and large-data downsampling remain explicit limitations.
- **Headless controls:** Base UI, Radix UI and Reka UI separate state, keyboard interaction and rendered markup. Axiom adopts native HTML behavior where sufficient and publishes `/headless` entries for controls, menus, tabs, tooltips and dialogs. It does not wrap simple native elements in a new abstraction merely for appearance.
- **Markdown and content:** The safe default is a structured AST that never feeds untrusted HTML to an injection sink. Streaming is a projection of caller-provided increments, not a timer animation. Math text and lightweight highlighting remain bounded implementations rather than claims of full TeX or IDE-grade engines.
- **Tables:** Mature data grids rely on controlled column state, stable row identity, explicit server mode and a separate request layer. Axiom keeps sorting, filtering, pagination and layout state local or controlled while the consumer owns caching and transport.
- **Workbench:** Commands, notifications, memory, traces and review surfaces are composed from caller-owned records and callbacks. The framework-neutral package root exposes the deterministic registry, grouping, serialization, filtering and diff behavior so other renderers can reuse it.

These are design comparisons and contracts implemented in this repository. No upstream source was vendored into the optional modules. Icon geometry is the deliberate exception: normalized Lucide 1.81 paths and circles are checked in with license notices so products share the same trusted icon entry.
