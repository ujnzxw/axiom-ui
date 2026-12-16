# @ujnzxw/axiom-markdown

Optional, dependency-free content rendering for React and Vue. Importing the base Axiom packages does not load this module.

## Entry points

- @ujnzxw/axiom-markdown — safe AST parser, heading extraction, plain-text projection and syntax tokenization.
- @ujnzxw/axiom-markdown/react — native React components.
- @ujnzxw/axiom-markdown/vue — native Vue render functions.
- @ujnzxw/axiom-markdown/styles.css — semantic-token reading layout.

Components: Markdown, MarkdownViewer, StreamingMarkdown, CodeBlock, SyntaxHighlight, InlineCode, Math, Table, Citation, RichContent and DocumentViewer.

## Security and interaction contracts

- Raw HTML is never parsed or executed. It remains visible text.
- Links accept only HTTP(S), mailto, fragments and relative sources. Executable protocols are dropped.
- Syntax highlighting returns plain-text tokens with CSS classes; it does not emit HTML strings.
- Streaming renders only caller-supplied source. Unclosed fences become pending blocks and never invent completion.
- Math is accessible typographic display, not a full LaTeX/KaTeX/MathML engine.
- Tables scroll inside their own container; the rest of the page keeps its width.
- Vue exports both plain names and Axiom-prefixed aliases, such as Markdown and AxiomMarkdown.
