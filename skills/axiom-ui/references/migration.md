# Migration guide

**Policy gate (2026-12-16):** Netfree has moved from broad visual redesign to strict visual compatibility. Its original production baseline is `9cfbd3cabfed33f41adee6627a3e358cdb8e5ece`. Do not apply new Axiom Default resets, typography, geometry or components to Netfree without pixel-level validation and explicit approval. Reuse existing Netfree components first. DeepWork is on a restrained, incremental refinement track from its pre-Axiom baseline `467dbf5`, using the dedicated zero-Chroma Grayscale theme and preserving the quiet centered home, soft geometry and existing interaction paths; Axiom Default serves docs and new products.

1. Record a before state and protect existing work. For Netfree, run the old baseline and restored version side by side and compare A/C screenshots before claiming recovery.
2. Add the product's semantic mapping first (`--ui-*` or `--deepwork-*` to `--ax-*`).
3. Move base controls and shared layout to Axiom wrappers; preserve business props and events.
4. Redesign page composition and state presentation with Axiom patterns.
5. Migrate routes in product priority order; record every route's status.
6. Run the old quality gates unchanged and add `axiom-ui audit` for new rules.

Historical findings belong in a versioned baseline with an owner and exit condition. Never grow the ignore list to hide new findings. Do not delete a legacy component until every consumer is migrated and its tests pass.
