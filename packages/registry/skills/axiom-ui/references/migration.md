# Migration guide

Preserve existing behavior. Save a reproducible baseline before replacing components.

1. Capture baseline and candidate images with identical data, theme, viewport and animation settings.
2. Map host variables to semantic roles with createTheme. Do not copy full palettes into each application.
3. Move base controls and shared layout to Axiom wrappers; preserve business props and events.
4. Redesign page composition and state presentation with Axiom patterns.
5. Migrate routes in product priority order; record every route's status.
6. Run the old quality gates unchanged and add `axiom-ui audit` for new rules.

Historical findings belong in a versioned baseline with an owner and exit condition. Never grow the ignore list to hide new findings. Do not delete a legacy component until every consumer is migrated and its tests pass.
