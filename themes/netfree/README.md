# Netfree Compatibility Theme

This theme is a frozen extract of Netfree's production visual baseline at `9cfbd3cabfed33f41adee6627a3e358cdb8e5ece`. It owns the original Apple-gray surfaces, Radix Indigo action palette, AI Violet identity, school-badge red, typography, spacing, radii, shadows, control sizes, icons, z-index and motion values.

The generated `--ax-netfree-*` variables are the compatibility contract. They are not globally applied to Netfree. Any future adapter must:

1. load only `@ujnzxw/axiom-css/themes/netfree.css`;
2. scope Axiom markup under `.ax-root[data-axiom-theme="netfree"]`;
3. preserve the existing `--ui-*` implementation until pixel comparisons pass;
4. never import Axiom Default or mutate host page elements outside the explicit adapter root.

Current Netfree uses its original Sass/CSS implementation directly and does not load Axiom runtime CSS.
