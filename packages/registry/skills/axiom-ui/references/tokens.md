# Token query guide

The canonical source is `@ujnzxw/axiom-tokens/tokens.json`; semantic theme aliases are in `themes.json`. CSS names use `--ax-<role>` for semantic values and `--ax-<group>-<name>` for primitives.

## Choose by responsibility

- Page background: `--ax-canvas`; navigation rail: `--ax-shell`; raised panel: `--ax-surface-raised`.
- Primary text: `--ax-text`; supporting: `--ax-text-secondary`; metadata: `--ax-text-muted`.
- Action: `--ax-brand-solid`, hover `--ax-brand-hover`, quiet selected state `--ax-brand-subtle`, text `--ax-brand-text`.
- Status: `--ax-success`, `--ax-warning`, `--ax-danger`, `--ax-info` with matching `-subtle` surfaces.
- Structure: `--ax-space-{1,2,3,4,5,6,8,10,12,16,20}`, `--ax-radius-{xs,sm,md,lg,xl,pill,circle}`.
- Continuous shape: `--ax-shape-squircle` with `.ax-squircle`; browsers without `corner-shape` keep the normal radius fallback.
- Type: `--ax-text-{display,page-title,section-title,body-lg,body,label,caption,metadata,code}` and `--ax-leading-*`.
- Elevation and motion: `--ax-shadow-{xs,sm,md,lg,inset-subtle,inset-brand,invalid,brand-ring}`, `--ax-motion-{fast,normal,slow,ease}`.
- Charts: semantic `--ax-chart-{1..6,contrast,axis,grid,label,label-bg,tooltip-bg,tooltip-text}`; design defaults `--ax-chart-height-{sm,md,lg}`, `--ax-chart-axis-font-size`, `--ax-chart-label-font-size`, `--ax-chart-line-width`, `--ax-chart-line-smooth`, `--ax-chart-bar-max-width`, `--ax-chart-bar-radius`, `--ax-chart-legend-item-size`, `--ax-chart-symbol-size`, `--ax-chart-grid-top`, `--ax-chart-animation-duration`.

Keep business values such as dates, units, series data, scale domains and annotations in chart configuration or data. Do not promote them into global design Tokens.

Do not use primitive color steps in page CSS when a semantic role exists. Do not mix `--ui-*` and `--ax-*` in newly written rules; transitional adapters live at the product boundary.
