---
name: axiom-ui
description: Build or review web and desktop surfaces with Axiom tokens, native components and audits.
license: MIT
compatibility: Codex, DeepSeek Harness, Gemini and other instruction-following coding agents
metadata:
  version: 0.1.0
  schema: 1.0
---

# Axiom UI

Design from first principles: prefer hierarchy, spacing and clear state over decoration. The repository contract is the installed Axiom version; do not copy rules from a different version.

## Progressive loading

1. Read the product theme in `.axiom/manifest.json` or `data-axiom-theme`.
2. Run `axiom-ui components <need>` or read `.axiom/catalog.json` only for the components in scope.
3. For tokens, read `references/tokens.md`; for layout and visual decisions, read `references/design.md`.
4. Before finishing, read `references/review.md` and run `axiom-ui audit <changed paths>`.
5. For old UI work, read `references/migration.md`.

## Optional modules and composition layers

- Keep basic controls on `@ujnzxw/axiom-react` and `@ujnzxw/axiom-vue`. Load `@ujnzxw/axiom-charts`, `@ujnzxw/axiom-markdown` and `@ujnzxw/axiom-workbench` only from their own `/react`, `/vue` and `/styles.css` entries.
- Use the optional package root exports for framework-neutral models, parsers and geometry. These do not persist layouts, execute business commands, connect notifications, grant access or call models.
- When a consumer owns markup and styling, import from `@ujnzxw/axiom-react/headless` or `@ujnzxw/axiom-vue/headless`. The headless entries keep native roles, form behavior, keyboard handling and focus contracts while emitting no Axiom control classes by default. Reuse the styled entries when the standard visual language is appropriate.
- Treat chart data, command definitions, notification records, memory records, trace events and review decisions as caller-owned input. Never infer completion, authorization or hidden reasoning inside a component.

## Non-negotiable rules

- Use semantic `--ax-*` variables or Axiom component classes. Put new raw values in `tokens.json`, not page CSS.
- Use React components from `@ujnzxw/axiom-react` and Vue render-function components from `@ujnzxw/axiom-vue`; share tokens and CSS, keep framework events native.
- Every icon-only action needs `label` or `aria-label`. A tooltip supplements, never replaces, the name.
- Use one primary action per region. Secondary actions stay quiet; danger is explicit.
- Critical errors, approvals and recovery never rely on auto-dismissing toasts. Empty, loading, error, disabled and long-content states are part of the design.
- AI components only project runtime events. Do not invent steps, completion, citations, token counts or hidden reasoning. Never drive execution feedback with a timer.
- Text and markdown are rendered as text or structured nodes. Never pass untrusted model output to `innerHTML`, `v-html` or executable actions.
- Respect `prefers-reduced-motion`, keyboard focus and 44px mobile touch targets.
- Product themes choose semantic palettes. Business logic, credentials and Electron APIs stay outside Axiom.
- The host owns branding, adapter mappings, business state and visual approval. Keep visible changes in a separate proposal until selected.
- Axiom CSS must never style a host product through unscoped resets, `:root` theme defaults or global typography. Theme variables are opt-in through `data-axiom-theme`; `.ax-root` scopes the reset.
- Review references/design.md and references/migration.md before changing themes.

## Fast workflow

```sh
axiom-ui doctor
axiom-ui components "approval" --category ai
axiom-ui tokens
axiom-ui audit src --baseline .axiom/audit-baseline.json
axiom-ui sync --to ../your-app
```

When a safe rule has an unambiguous replacement, fix it. For ambiguous layout or product behavior, report the source location and explain the tradeoff instead of suppressing the finding.
