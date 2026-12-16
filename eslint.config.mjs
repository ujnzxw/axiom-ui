/**
 * @file eslint.config.mjs
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Enforce strict TypeScript, unused-symbol and unsafe-any rules for Axiom sources.
 */
import eslint from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["**/dist/**", "**/node_modules/**", "**/releases/**", "docs/**", "skills/**"] },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      "no-undef": "off",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    },
  },
  {
    files: ["**/*.mjs"],
    languageOptions: { globals: { process: "readonly", URL: "readonly", console: "readonly" } },
  },
  {
    files: ["packages/**/test/*.mjs"],
    languageOptions: { globals: { process: "readonly", document: "readonly", window: "readonly", Event: "readonly", KeyboardEvent: "readonly", MouseEvent: "readonly", PointerEvent: "readonly", setTimeout: "readonly", clearTimeout: "readonly", requestAnimationFrame: "readonly", cancelAnimationFrame: "readonly", HTMLElement: "readonly", SVGElement: "readonly", Element: "readonly", Node: "readonly", navigator: "readonly" } },
  },
);
