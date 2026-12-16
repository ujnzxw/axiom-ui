# Axiom UI documentation

Axiom UI is a general-purpose design system. Product-specific migration records and visual approvals belong with the consuming application. This directory contains only generic engineering, design and research material.

| Document | Purpose |
| --- | --- |
| [Architecture](architecture/architecture.md) | Package boundaries, token pipeline, themes and verification |
| [Design language](design/design-language.md) | Principles, tokens, presets, components and accessibility |
| [Reference research](research/reference-implementation-research.md) | Source-backed review of Tone UI, Radix UI and Reka UI |
| [Runbook](delivery/runbook.md) | Local development, packaging, rollback and evidence |

The live documentation application is under `apps/docs`. Its routes are the rendered reference for Foundations, Components, AI Native, Generative UI, Agent Skills, Patterns, Templates and Theme Playground.

Copy-ready pattern and template components live in apps/docs/src/examples/patterns and apps/docs/src/examples/templates with their companion CSS. The live pages import and render those files directly and expose their raw source for copying.
