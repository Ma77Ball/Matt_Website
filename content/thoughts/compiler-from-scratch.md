---
title: "Compiler From Scratch"
date: "2021-11-01"
tag: "Compilers"
excerpt: "Built a full compiler end to end - lexer, parser, and code generation - from the ground up."
cover: 0
---

<style>
.cp-fig .box { fill: var(--card-bg); stroke: var(--border); stroke-width: 1.5; }
.cp-fig .stage { fill: #3a6ea5; }
.cp-fig .data { fill: var(--card-bg); stroke: #3a6ea5; stroke-width: 2; }
.cp-fig .wtxt { fill: #fff; font-family: var(--font-mono); font-size: 12px; font-weight: 600; }
.cp-fig .txt { fill: var(--heading); font-family: var(--font-mono); font-size: 12px; }
.cp-fig .cap { fill: var(--muted); font-family: var(--font-sans, sans-serif); font-size: 11px; }
.cp-fig .edge { stroke: var(--muted); stroke-width: 1.6; fill: none; }
.cp-fig .ah { fill: var(--muted); }
.cp-fig .node { fill: var(--card-bg); stroke: #3a6ea5; stroke-width: 2; }
.cp-fig .ntxt { fill: var(--heading); font-family: var(--font-mono); font-size: 15px; font-weight: 600; }
.cp-fig .tree { stroke: var(--muted); stroke-width: 1.6; }

.cp-pull { margin: 2.4rem 0; padding: 4px 0 4px 22px; border-left: 3px solid #3a6ea5; font-size: 1.35rem; line-height: 1.5; color: var(--heading); font-weight: 600; }

.cp-note { margin: 2.6rem 0 1rem; padding: 22px 24px; border-radius: 14px; border-left: 4px solid #3a6ea5; background: var(--tag-band-bg); font-size: 1.08rem; line-height: 1.75; }
.cp-note b { color: var(--heading); }
</style>

For most programmers, the compiler is the deepest layer of magic they never look inside. You write code, something turns it into a program, and the something is a black box - a tool so reliable and so opaque that it is easy to forget it is a program too, written by people, doing something explicable. Of all the ways to dispel that particular magic, few are as effective as building a compiler yourself, from the raw source text all the way down to executable output, because there is no way to do it without understanding, concretely, every translation that happens in between.

That is what this project was: a full compiler, implemented end to end by hand in C++ - a lexer, a parser, and a code generator, built from the ground up with no compiler frameworks doing the hard parts for you. Writing each stage yourself is the difference between knowing *that* a language gets compiled and knowing *how*. The abstractions that normally sit comfortably below your notice - tokens, grammars, syntax trees - become things you have to actually construct, and in constructing them you stop seeing a programming language as a given and start seeing it as a sequence of concrete, mechanical steps.

<div class="cp-pull">A compiler turns a language from something you use into something you understand - because you cannot build one without seeing every step in between.</div>

## A compiler is a chain of translations

The central idea is that compilation is not one magical leap but a pipeline of smaller, well-defined transformations, each lowering the program toward the machine. Source text becomes a stream of tokens; tokens become a tree that captures structure; the tree becomes executable output. Each arrow in that chain is a stage you can understand on its own, and building them in order is building the whole.

<svg class="fig cp-fig" viewBox="0 0 780 170" role="img" aria-label="Compiler pipeline: source to lexer to tokens to parser to AST to codegen to output">
  <defs>
    <marker id="cp-ah" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path class="ah" d="M0,0 L7,3 L0,6 z"/></marker>
  </defs>
  <rect class="data" x="20" y="60" width="90" height="44" rx="8"/><text class="txt" x="65" y="86" text-anchor="middle">Source</text>
  <rect class="stage" x="150" y="60" width="90" height="44" rx="8"/><text class="wtxt" x="195" y="86" text-anchor="middle">Lexer</text>
  <rect class="data" x="280" y="60" width="90" height="44" rx="8"/><text class="txt" x="325" y="86" text-anchor="middle">Tokens</text>
  <rect class="stage" x="410" y="60" width="90" height="44" rx="8"/><text class="wtxt" x="455" y="86" text-anchor="middle">Parser</text>
  <rect class="data" x="540" y="60" width="90" height="44" rx="8"/><text class="txt" x="585" y="86" text-anchor="middle">AST</text>
  <rect class="stage" x="670" y="60" width="90" height="44" rx="8"/><text class="wtxt" x="715" y="80" text-anchor="middle">Code-</text><text class="wtxt" x="715" y="94" text-anchor="middle">gen</text>
  <path class="edge" d="M110,82 H148" marker-end="url(#cp-ah)"/>
  <path class="edge" d="M240,82 H278" marker-end="url(#cp-ah)"/>
  <path class="edge" d="M370,82 H408" marker-end="url(#cp-ah)"/>
  <path class="edge" d="M500,82 H538" marker-end="url(#cp-ah)"/>
  <path class="edge" d="M630,82 H668" marker-end="url(#cp-ah)"/>
  <text class="cap" x="65" y="128" text-anchor="middle">characters</text>
  <text class="cap" x="325" y="128" text-anchor="middle">words</text>
  <text class="cap" x="585" y="128" text-anchor="middle">structure</text>
  <text class="cap" x="715" y="128" text-anchor="middle">→ executable</text>
</svg>

| Stage | Input → output | What it does |
| --- | --- | --- |
| Lexer | characters → tokens | Scans raw text into the language's "words" - identifiers, literals, operators, punctuation |
| Parser | tokens → AST | Imposes the grammar, building a tree that captures the program's structure and nesting |
| Code generation | AST → output | Walks the tree and emits lower-level, executable instructions |

The **lexer** comes first and is the most mechanical: it reads the source character by character and groups it into tokens, the atomic units of the language. A run of letters becomes an identifier, a run of digits a number, a `+` an operator. It is the stage that turns a formless stream of characters into a sequence of meaningful words - and handling its edge cases (where does one token end and the next begin?) is the first place the apparent simplicity of a language gets complicated.

## Structure is the whole point

The **parser** is where the real conceptual payoff lives, because it is where a flat sequence of tokens becomes something with *meaning*. Its output - the **abstract syntax tree** - encodes the program's structure in its shape. Operator precedence, grouping, nesting: none of that lives in the text, and all of it lives in the tree. Parsing `a + b * 2`, for example, the parser has to know that multiplication binds more tightly than addition, so that `b * 2` ends up nested *beneath* the `+` rather than beside it. Get that wrong and the program means something different; get it right and precedence is captured once, in the structure, forever after.

<svg class="fig cp-fig" viewBox="0 0 560 280" role="img" aria-label="AST for a plus b times 2, with multiplication nested below addition">
  <line class="tree" x1="280" y1="70" x2="170" y2="140"/>
  <line class="tree" x1="280" y1="70" x2="390" y2="140"/>
  <line class="tree" x1="390" y1="170" x2="320" y2="230"/>
  <line class="tree" x1="390" y1="170" x2="460" y2="230"/>
  <circle class="node" cx="280" cy="55" r="26"/><text class="ntxt" x="280" y="61" text-anchor="middle">+</text>
  <circle class="node" cx="170" cy="155" r="26"/><text class="ntxt" x="170" y="161" text-anchor="middle">a</text>
  <circle class="node" cx="390" cy="155" r="26"/><text class="ntxt" x="390" y="161" text-anchor="middle">×</text>
  <circle class="node" cx="320" cy="245" r="26"/><text class="ntxt" x="320" y="251" text-anchor="middle">b</text>
  <circle class="node" cx="460" cy="245" r="26"/><text class="ntxt" x="460" y="251" text-anchor="middle">2</text>
  <text class="cap" x="280" y="20" text-anchor="middle">parsed from:  a + b * 2</text>
</svg>

Once the structure exists, **code generation** becomes almost pleasant: it is a walk over the tree. Evaluate the children, combine them according to the node, emit the result. Because the tree already encodes precedence and nesting, the generator doesn't have to re-derive any of it - the hard thinking was done by the parser, and the final lowering from structured intent to machine-runnable instructions follows the shape of the tree node by node.

## What it teaches - and where it echoes

The real reward of building a compiler is conceptual rather than practical. You come away seeing a programming language not as magic but as a series of well-defined transformations: how a grammar describes valid syntax, how parsing turns a flat token stream into structure, how high-level constructs lower into simple operations a machine can run. Those instincts - thinking in staged transformations, reasoning with precise grammars, lowering abstractions down to primitives - turn out to generalize far beyond compilers. They show up throughout data systems and, in particular, in the distributed execution engines I work on now: a workflow engine is, at bottom, another thing that takes a high-level description and lowers it into operations that actually run. Building a compiler was the first place that pattern became concrete for me.

<div class="cp-note"><b>The takeaway:</b> building a compiler end to end turns a programming language from something you use into something you understand - a pipeline of concrete transformations, not magic. And the way of thinking it builds, lowering intent to primitives through staged transforms, keeps paying off long after the compiler itself.</div>
