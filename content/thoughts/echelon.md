---
title: "Echelon - Test-First Code Review"
date: "2026-10-01"
tag: "Dev Tools"
excerpt: "A code-review platform that opens a PR as plain-language behaviors with an AI verdict up top, revealing the code only when you choose to go deeper."
cover: 1
---

<style>
.ec-fig .b1 { fill: #5b6cf0; }
.ec-fig .b2 { fill: #7d89f4; }
.ec-fig .b3 { fill: #a6aef8; }
.ec-fig .lbl { fill: #fff; font-family: var(--font-mono); font-size: 15px; font-weight: 600; }
.ec-fig .sub { fill: #fff; font-family: var(--font-sans, sans-serif); font-size: 12px; opacity: 0.9; }
.ec-fig .side { fill: var(--muted); font-family: var(--font-mono); font-size: 12px; }
.ec-fig .node { fill: var(--card-bg); stroke: #5b6cf0; stroke-width: 2; }
.ec-fig .node.flag { stroke: #f24b4b; }
.ec-fig .ntxt { fill: var(--heading); font-family: var(--font-mono); font-size: 13px; }
.ec-fig .edge { stroke: var(--muted); stroke-width: 1.6; fill: none; }
.ec-fig .arrowhead { fill: var(--muted); }

.ec-views { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px; margin: 2.2rem 0; }
.ec-views article { border: 1px solid var(--border); border-radius: 12px; padding: 18px; background: var(--card-bg); border-top: 3px solid #5b6cf0; }
.ec-views h4 { margin: 0 0 6px; color: var(--heading); font-size: 1.02rem; font-family: var(--font-mono); }
.ec-views p { margin: 0; color: var(--muted); font-size: 0.95rem; line-height: 1.6; }

.ec-pull { margin: 2.4rem 0; padding: 4px 0 4px 22px; border-left: 3px solid #5b6cf0; font-size: 1.35rem; line-height: 1.5; color: var(--heading); font-weight: 600; }

.ec-note { margin: 2.6rem 0 1rem; padding: 22px 24px; border-radius: 14px; border-left: 4px solid #f5a623; background: var(--tag-band-bg); font-size: 1.08rem; line-height: 1.75; }
.ec-note b { color: var(--heading); }
</style>

Code review has looked essentially the same for fifteen years. You open a pull request and you are shown a diff: a wall of added and removed lines, colored green and red, grouped by file. From that, you are expected to reconstruct what the change *does*, whether it does it correctly, and whether it should exist at all. The diff is the artifact, and reading the diff is the job.

This made sense when writing code was the expensive part. If a human labored to produce every line, then every line was a considered decision worth a reviewer's eyes, and the diff was a faithful record of those decisions. But that assumption is quietly collapsing. When an agent can generate a thousand lines in a minute, the diff stops being a record of deliberate choices and becomes something more like output - voluminous, mostly routine, and occasionally hiding one decision that actually matters. Reviewing it line by line is both more work and less valuable than it used to be.

**Echelon** is a code-review platform built for that shift. Instead of opening a pull request as its diff, it opens it as its *behaviors* - the test cases, read as a plain-language specification, with an AI verdict sitting at the top - and lets you descend into the actual code only when, and only as far as, a given change requires. The raw diff is still there, one keystroke away. It is just no longer the first thing you look at, because it is no longer the thing most worth your attention.

## Two bets about where review is heading

Echelon rests on two convictions about how AI is changing the economics of software, and the whole design follows from them.

The first is **test-first**. AI is now genuinely good at the local question - "is this line correct, is it clean, does it follow the pattern?" That is exactly the kind of judgment a model can make reliably, which means it is exactly the kind of judgment a human no longer needs to spend scarce attention on. What AI is *not* reliably good at, and what therefore remains a human responsibility, is the question one level up: are we testing the right behavior at all? Is this the correct thing for the code to do? So Echelon makes the tests - the executable statement of intended behavior - the front door, and pushes the line-level verdict to an AI that renders it before you even start.

The second is **write-first**. The old adage held that code is read far more often than it is written, which justified optimizing everything for the reader. AI inverts the ratio: writing is now cheap and fast, so the scarce, valuable human act is no longer *reading* someone else's lines but *authoring and confirming intent*. A review tool built for this world should optimize for expressing and checking what a change is supposed to do, not for decoding how it does it.

<div class="ec-pull">When writing code is cheap, the scarce act is confirming it does the right thing. So that's what review should put first - and everything else one keystroke deeper.</div>

## The inversion, made concrete

Put those two bets together and they invert the order in which you look at things. Traditional review starts you at the bottom - the raw code - and asks you to work upward toward meaning, reconstructing intent from implementation. Echelon starts you at meaning and lets you descend only as far as the change actually warrants. Most of the time you confirm the behavior is right and move on; occasionally you drop all the way to the executed values of a tricky function. The depth is yours to choose, change by change.

<svg class="fig ec-fig" viewBox="0 0 760 300" role="img" aria-label="Review depth inverts: start at behaviors, then code, then execution">
  <text x="380" y="26" text-anchor="middle" class="side">START HERE — descend only when needed ↓</text>
  <rect class="b1" x="80" y="48" width="600" height="60" rx="10"/>
  <text x="380" y="74" text-anchor="middle" class="lbl">BEHAVIORS</text>
  <text x="380" y="94" text-anchor="middle" class="sub">the spec, in plain language, with an AI verdict</text>
  <rect class="b2" x="160" y="130" width="440" height="60" rx="10"/>
  <text x="380" y="156" text-anchor="middle" class="lbl">CODE</text>
  <text x="380" y="176" text-anchor="middle" class="sub">the diff, grouped by file, untested lines flagged</text>
  <rect class="b3" x="250" y="212" width="260" height="60" rx="10"/>
  <text x="380" y="238" text-anchor="middle" class="lbl">EXECUTION</text>
  <text x="380" y="258" text-anchor="middle" class="sub">real values, step by step</text>
</svg>

The difference is not cosmetic, because it changes what a reviewer's time buys. A diff tells you *what changed*; a behavior tells you *what the change is supposed to do*. Those are different questions, and only the second one is really a judgment call worth a human. Echelon leads with it.

| | Traditional review | Echelon |
| --- | --- | --- |
| Front door | The raw diff | The behaviors (tests as a spec) |
| First question | "What lines changed?" | "Is this the right behavior to test?" |
| Code | All of it, always | On demand, when a behavior needs it |
| Test context | Scattered across files | The other tests touching the same code, inline |
| Data shown | Whatever the demo faked | Only real, generated output |
| AI's role | A comment, maybe | A verdict up top, before you start |

Concretely, for each behavior Echelon shows its test source - the original versus the new version when a test changed, or just the new design when it's a new test - alongside every *other* test that exercises the same code, and only then the diff itself. One principle it holds to strictly: there are no synthetic fixtures. The interface only ever renders real, generated data, because a review tool that shows you made-up examples is teaching you to trust a picture instead of the system.

## Four ways to read a change

The interface is organized as four views, each answering a different question, so you can move between "what is this supposed to do" and "how exactly does it do it" fluidly.

<div class="ec-views">
  <article><h4>Review</h4><p>Step through the PR's behaviors one at a time, keyboard-driven - verify, flag, or go deeper - with the AI verdict up top.</p></article>
  <article><h4>Code</h4><p>The raw change grouped by file, with added-but-untested lines flagged so gaps in coverage are visible at a glance.</p></article>
  <article><h4>Discussion</h4><p>The PR description, the AI verdict, and the comment thread gathered in one place.</p></article>
  <article><h4>Flow</h4><p>A pipeline graph of the change - real functions and the call edges between them - that works for any language, no execution required.</p></article>
</div>

## Structure without running anything - and then, with

The Flow view deserves singling out, because it is what makes the approach universal rather than tied to one ecosystem. It builds a graph of the change by parsing the code with **tree-sitter**, so it can draw the real functions and the call edges between them for *any* language, without executing a single line. A Rust PR, a Scala PR, a Python PR - all of them get a navigable map of what calls what, with added-but-untested functions marked.

<svg class="fig ec-fig" viewBox="0 0 760 240" role="img" aria-label="Flow view: a call graph of the changed functions">
  <defs>
    <marker id="ec-ah" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path class="arrowhead" d="M0,0 L7,3 L0,6 z"/></marker>
  </defs>
  <path class="edge" d="M150,60 H250" marker-end="url(#ec-ah)"/>
  <path class="edge" d="M150,60 Q200,120 250,170" marker-end="url(#ec-ah)"/>
  <path class="edge" d="M360,60 H460" marker-end="url(#ec-ah)"/>
  <path class="edge" d="M360,170 H460" marker-end="url(#ec-ah)"/>
  <path class="edge" d="M570,60 Q620,115 570,165" marker-end="url(#ec-ah)"/>
  <rect class="node" x="40" y="40" width="110" height="40" rx="8"/><text class="ntxt" x="95" y="65" text-anchor="middle">parse()</text>
  <rect class="node" x="250" y="40" width="110" height="40" rx="8"/><text class="ntxt" x="305" y="65" text-anchor="middle">analyze()</text>
  <rect class="node flag" x="250" y="150" width="110" height="40" rx="8"/><text class="ntxt" x="305" y="175" text-anchor="middle">validate()</text>
  <rect class="node" x="460" y="40" width="110" height="40" rx="8"/><text class="ntxt" x="515" y="65" text-anchor="middle">emit()</text>
  <rect class="node" x="460" y="150" width="110" height="40" rx="8"/><text class="ntxt" x="515" y="175" text-anchor="middle">report()</text>
  <text x="305" y="210" text-anchor="middle" class="side">red outline = added lines with no test</text>
</svg>

For repositories whose tests run in-process under Node, the Flow view goes a step further and actually *executes* the code. You can edit an input and watch a data-flow diagram recompute with real values, or scrub forward and backward through a recorded execution trace, watching variables change line by line. At that point review of a gnarly function stops resembling reading and starts resembling stepping through a debugger - except the steps are the behaviors you care about, not raw breakpoints you have to set yourself.

## Proving it on something hard

Echelon ships pointed at a genuine, large Apache Texera observability pull request - a change on the order of a thousand-plus lines, the kind where a handful of real behavioral decisions are buried inside a mountain of mechanical diff. That choice is deliberate. The entire claim of the project is that behavior-first review pays off *most* exactly when the diff is too big to hold in your head, so the thing it demonstrates itself on is a genuinely hard case rather than a tidy toy. If the approach works there, the wall-of-diff problem it was built to solve is one it has actually met.

<div class="ec-note"><b>The shift:</b> review the behavior first, drill into the code second. When writing code is cheap, the valuable human act is confirming the change does the right thing - so that is what Echelon puts in front of you, and the raw diff waits, one keystroke deeper, for the moments you actually need it.</div>
