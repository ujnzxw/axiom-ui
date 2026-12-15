# Migration guide

1. Record a before state and protect existing work.
2. Add the product's semantic mapping first (`--ui-*` or `--deepwork-*` to `--ax-*`).
3. Move base controls and shared layout to Axiom wrappers; preserve business props and events.
4. Redesign page composition and state presentation with Axiom patterns.
5. Migrate routes in product priority order; record every route's status.
6. Run the old quality gates unchanged and add `axiom-ui audit` for new rules.

Historical findings belong in a versioned baseline with an owner and exit condition. Never grow the ignore list to hide new findings. Do not delete a legacy component until every consumer is migrated and its tests pass.
