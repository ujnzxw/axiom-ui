# Design language

## Direction

Axiom UI treats an interface as a calibrated instrument. Neutral structure carries most of the surface, typography establishes hierarchy, and a restrained brand signal marks primary action or selection. Semantic color appears when it communicates success, warning, danger or information.

The measurement rail is the visual motif: a thin axis, compact annotations and clear alignment used when expressing position, progress or structure. It is never required for every screen.

## Principles

1. **Hierarchy through structure.** Use spacing, alignment, type scale and boundaries before adding containers or shadows.
2. **One source.** Colors, typography, spacing, geometry, elevation, motion and density derive from tokens. Themes map semantic roles to primitives.
3. **States are explicit.** Hover, focus, active, selected, disabled, loading, empty, error and recovery are designed states with contracts.
4. **Motion explains change.** Duration and easing respond to actions and spatial relationships. Reduced-motion preferences are respected.
5. **Accessible by default.** Names, roles, focus, contrast, keyboard behavior and status text are component responsibilities.
6. **Restraint scales.** A system meant for many products should be quiet enough to carry different brands.

## Color

Primitive ramps use OKLCH. Semantic roles separate surfaces, text, actions, status, data and structure. The default preset has 66 semantic color roles per scheme and uses the original production palette as its reference: Apple-style surfaces and light neutrals, the 12-step Radix Indigo action ramp, AI Violet emphasis, semantic status colors and softened slate dark surfaces. Indigo light and dark steps live in color.indigo and color.indigo-dark; neutral and neutral-dark retain the original grays as OKLCH primitives.

| Preset | Character | Suggested use |
| --- | --- | --- |
| default | Apple gray surfaces, Radix Indigo action color and AI Violet emphasis | docs, new products and general showcases |
| monochrome | achromatic surfaces with semantic status color | focused workspaces and long-running desktop tools |
| sand | warm, low-chroma surfaces | reading, writing and knowledge work |
| slate | cool blue-gray surfaces | technical tools and dense data views |

One deliberate accessibility mapping keeps text-muted at the original secondary ink value instead of the lighter auxiliary gray: the lighter gray remains available as neutral step 9, while semantic captions and metadata retain at least 4.5:1 contrast. A consumer's theme inherits a preset and declares its own brand values. Theme values and derived tokens are checked for WCAG contrast in each preset, scheme and semantic pair. Contrast checks do not replace evaluating the complete interface.

## Typography

Use local system font stacks by default. The type scale covers display, page title, section title, body-large, body, label, caption, metadata, code and numeric roles. Keep hierarchy calm and readable in continuous use. Use tabular numbers for aligned figures and code for paths, tokens and code values. Chinese and Latin punctuation follow their natural rhythms without manually inserted spaces.

## Spacing and geometry

Spacing follows a consistent base rhythm with semantic tokens. Density profiles scale spacing and control sizes together. Radius is assigned by role: inline code uses the smallest radius, controls use a medium radius, cards and panels use a larger radius, and overlays use the largest radius. Presets may adjust geometry while preserving that hierarchy.

Elevation uses a small set of shadows for real layering. Controls, cards and overlays should be distinguishable through surface and boundary before shadow weight increases.

## Components and patterns

Components state purpose, states, accessibility requirements and anti-patterns in the registry. Their React and Vue exports share names and CSS contracts. Complex components are divided by responsibility and tested for keyboard, focus and state behavior.

Patterns assemble components into tasks such as search and filter, approval, multi-step setup and file selection. Templates show how those patterns and foundations form complete screens. Template content is fictional and generic.

## Themes

`createTheme` accepts a preset, optional scheme overrides, foundation variables, density and motion preference. It returns scoped CSS and resolved token maps for each scheme.

```ts
const theme = createTheme({
  name: "example",
  extends: "default",
  density: "compact",
  light: { "brand-solid": "#0f766e" },
  dark: { "brand-solid": "#5eead4", "on-brand": "#042f2e" },
  variables: { "radius-md": "8px" }
});
```

Theme boundaries use `data-axiom-theme="example"` and `data-axiom-color-scheme="light|dark"`. Reset styles are scoped to `.ax-root`. The engine rejects unknown option keys, unregistered semantic roles, invalid CSS values and unresolvable references.

The Theme Playground in the docs demonstrates live adjustment and export. Any brand color entered there is an example: validate contrast and review the complete surface before using it in an application.

## Accessibility and language

Target WCAG 2.2 AA. Provide accessible names for icon-only controls, visible focus indicators, status text that does not rely on color alone, native form relationships, keyboard-operable dialogs and predictable focus return. AI components project runtime events. They do not invent execution steps, completion, citations or hidden reasoning.

Use established terminology for concepts. Explain specialized behavior with concrete nouns and verbs. Visual explanations may use diagrams when they clarify relationships; component examples use real interactions and fictional data.
