# Token query guide

The canonical source is `@ujnzxw/axiom-tokens/tokens.json`; semantic theme aliases are in `themes.json`. CSS names use `--ax-<role>` for semantic values and `--ax-<group>-<name>` for primitives.

## Choose by responsibility

- Page background: `--ax-canvas`; navigation rail: `--ax-shell`; raised panel: `--ax-surface-raised`.
- Primary text: `--ax-text`; supporting: `--ax-text-secondary`; metadata: `--ax-text-muted`.
- Action: `--ax-brand-solid`, hover `--ax-brand-hover`, quiet selected state `--ax-brand-subtle`, text `--ax-brand-text`.
- Status: `--ax-success`, `--ax-warning`, `--ax-danger`, `--ax-info` with matching `-subtle` surfaces.
- Structure: `--ax-space-{1,2,3,4,5,6,8,10,12,16,20}`, `--ax-radius-{xs,sm,md,lg,xl,pill}`.
- Type: `--ax-text-{display,page-title,section-title,body-lg,body,label,caption,metadata,code}` and `--ax-leading-*`.
- Elevation and motion: `--ax-shadow-{xs,sm,md,lg}`, `--ax-motion-{fast,normal,slow,ease}`.

Do not use primitive color steps in page CSS when a semantic role exists. Do not mix `--ui-*` and `--ax-*` in newly written rules; transitional adapters live at the product boundary.
