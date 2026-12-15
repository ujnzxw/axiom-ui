# Review checklist

1. Visual hierarchy: one clear page title, quiet secondary actions, no decorative card nesting.
2. Tokens: no literal colors, ad-hoc shadows or new type scales in component code.
3. States: loading, empty, error, disabled, retry and long text exist where applicable.
4. Keyboard: logical order, visible focus, Escape closes overlays and focus returns to the trigger.
5. Names: icon buttons and landmark regions expose accessible names.
6. Theme: check light and dark; check the product palette, not only the default.
7. Responsive: check narrow and wide layouts; mobile targets remain at least 44px.
8. AI truth: status, steps, sources and usage originate in runtime data; no fabricated progress or hidden reasoning.
9. Safety: no untrusted HTML, no arbitrary JavaScript in structured UI, actions resolved by an allowlist.
10. Verification: run `axiom-ui audit` and the product's existing type, test and build gates.
11. Product policy: for Netfree, reject visual changes that are not required bug fixes or explicitly approved; A/B/C screenshot parity against `9cfbd3c` is required. For DeepWork, reject saturated brand surfaces, gradients and decorative blue/purple accents.
