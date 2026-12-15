---
title: "AI x Game Theory"
date: "2022-05-01"
tag: "LLMs"
excerpt: "Benchmarked and tuned a cloud LLM on game-theoretic tasks to push it past the baseline model."
cover: 2
---

<style>
.gt-fig .cell { fill: var(--card-bg); stroke: var(--border); stroke-width: 1.5; }
.gt-fig .eq { fill: #8a6d3b; opacity: 0.16; stroke: #8a6d3b; stroke-width: 2; }
.gt-fig .hdr { fill: var(--heading); font-family: var(--font-mono); font-size: 13px; font-weight: 600; }
.gt-fig .pay { fill: var(--heading); font-family: var(--font-mono); font-size: 15px; }
.gt-fig .cap { fill: var(--muted); font-family: var(--font-sans, sans-serif); font-size: 12px; }
.gt-fig .box { fill: var(--card-bg); stroke: var(--border); stroke-width: 1.5; }
.gt-fig .step { fill: #8a6d3b; }
.gt-fig .wtxt { fill: #fff; font-family: var(--font-mono); font-size: 12px; font-weight: 600; }
.gt-fig .edge { stroke: var(--muted); stroke-width: 1.7; fill: none; }
.gt-fig .ah { fill: var(--muted); }

.gt-pull { margin: 2.4rem 0; padding: 4px 0 4px 22px; border-left: 3px solid #8a6d3b; font-size: 1.35rem; line-height: 1.5; color: var(--heading); font-weight: 600; }

.gt-note { margin: 2.6rem 0 1rem; padding: 22px 24px; border-radius: 14px; border-left: 4px solid #8a6d3b; background: var(--tag-band-bg); font-size: 1.08rem; line-height: 1.75; }
.gt-note b { color: var(--heading); }
</style>

Language models are extraordinarily good at sounding right. Ask one almost anything and it will produce a fluent, confident, plausible answer - which is exactly what makes evaluating them tricky, because fluency and correctness are not the same thing, and most benchmarks have a hard time telling them apart. A model can score well by being articulate about a subject it does not actually reason about. If you want to know whether a model can *reason*, as opposed to *recall and rephrase*, you need a test where sounding right and being right come apart.

Game theory is one of the cleanest such tests, and that is why this undergraduate project used it. A game-theoretic problem - a payoff matrix, a question about the best move - has a *correct* answer that falls out of the structure, and arriving at it requires reasoning about another agent's incentives rather than retrieving a fact. You cannot bluff your way to the right move with fluent prose; either you've worked out what the other player will do and responded accordingly, or you haven't. That makes game theory a sharp instrument for separating genuine strategic reasoning from surface pattern-matching.

The project built a benchmark of game-theoretic tasks to measure a cloud language model's strategic reasoning, and then worked to push the model past its out-of-the-box baseline on them. It was, in miniature, an attempt to map where a model's reasoning is real and where it only looks real - a question that has only grown more central as these models have become far more capable.

<div class="gt-pull">Fluency is easy to fake. A payoff matrix is not - the right move is right or wrong, and sounding confident doesn't change which.</div>

## Why game theory is a good probe

The clearest way to see why is to look at the canonical example: a one-shot prisoner's dilemma. Two players each choose, independently, to cooperate or defect, and the payoffs are arranged so that no matter what the other does, each player individually does better by defecting - even though both would be better off if they both cooperated. The "right" move isn't a matter of taste or eloquence; it is forced by the structure of the incentives. Each cell below lists (row player, column player); higher is better.

<svg class="fig gt-fig" viewBox="0 0 560 320" role="img" aria-label="A prisoner's dilemma payoff matrix with the dominant-strategy equilibrium highlighted">
  <text class="hdr" x="330" y="30" text-anchor="middle">Column player</text>
  <text class="cap" x="230" y="70" text-anchor="middle">Cooperate</text>
  <text class="cap" x="430" y="70" text-anchor="middle">Defect</text>
  <text class="hdr" x="40" y="180" text-anchor="middle" transform="rotate(-90 40 180)">Row player</text>
  <text class="cap" x="95" y="135" text-anchor="middle">Coop-</text><text class="cap" x="95" y="150" text-anchor="middle">erate</text>
  <text class="cap" x="95" y="245" text-anchor="middle">Defect</text>
  <rect class="cell" x="140" y="90" width="180" height="90" rx="6"/><text class="pay" x="230" y="142" text-anchor="middle">3 , 3</text>
  <rect class="cell" x="340" y="90" width="180" height="90" rx="6"/><text class="pay" x="430" y="142" text-anchor="middle">0 , 5</text>
  <rect class="cell" x="140" y="200" width="180" height="90" rx="6"/><text class="pay" x="230" y="252" text-anchor="middle">5 , 0</text>
  <rect class="eq" x="340" y="200" width="180" height="90" rx="6"/><text class="pay" x="430" y="252" text-anchor="middle">1 , 1</text>
  <text class="cap" x="430" y="308" text-anchor="middle">dominant-strategy equilibrium</text>
</svg>

Recognizing that *Defect/Defect* is the equilibrium - and understanding *why*, despite both players earning more at *Cooperate/Cooperate* - requires a chain of reasoning about what the other player is incentivized to do. Fluency alone will not get you there. Scale that structure up to richer, less familiar games, and you have a benchmark that genuinely discriminates between models that reason and models that merely sound like they do.

## Method: a benchmark, then adaptation

The project had two halves, run as a loop: a way to *measure* strategic reasoning, and a way to *improve* it. First build a benchmark of game-theoretic tasks and establish the model's baseline performance on them. Then adapt the model - through prompting and tuning - to do better, and measure the gain. Then look closely at what moved and what didn't.

<svg class="fig gt-fig" viewBox="0 0 780 130" role="img" aria-label="Build a benchmark, measure the baseline, adapt the model, measure the gain">
  <defs>
    <marker id="gt-ah" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path class="ah" d="M0,0 L7,3 L0,6 z"/></marker>
  </defs>
  <rect class="box" x="20" y="45" width="150" height="46" rx="9"/><text class="pay" x="95" y="68" text-anchor="middle" style="font-size:12px">Benchmark</text><text class="cap" x="95" y="84" text-anchor="middle">game-theory tasks</text>
  <rect class="box" x="230" y="45" width="150" height="46" rx="9"/><text class="pay" x="305" y="68" text-anchor="middle" style="font-size:12px">Baseline</text><text class="cap" x="305" y="84" text-anchor="middle">measure the model</text>
  <rect class="step" x="440" y="45" width="150" height="46" rx="9"/><text class="wtxt" x="515" y="72" text-anchor="middle">Adapt</text>
  <rect class="box" x="650" y="45" width="110" height="46" rx="9"/><text class="pay" x="705" y="68" text-anchor="middle" style="font-size:12px">Re-measure</text>
  <path class="edge" d="M170,68 H228" marker-end="url(#gt-ah)"/>
  <path class="edge" d="M380,68 H438" marker-end="url(#gt-ah)"/>
  <path class="edge" d="M590,68 H648" marker-end="url(#gt-ah)"/>
</svg>

## What game theory tests that fluent Q&A doesn't

It's worth being explicit about what this kind of task measures that an ordinary question-answering benchmark can't, because the contrast is the whole justification for the approach.

| | Fluent Q&A | Game-theoretic task |
| --- | --- | --- |
| Succeeds by | Recalling or paraphrasing | Reasoning about incentives |
| Correct answer | Often several plausible ones | Determined by the payoff structure |
| Fakeable by fluency? | Frequently | No - the chosen move is right or wrong |
| What it reveals | Knowledge | Strategic reasoning, or its absence |

## What it showed

The interesting result was never a single score; it was the *shape* of the gains and the failures. There were places where the model could be reliably nudged toward sound strategic play, and places where its reasoning about incentives still slipped no matter the prompting - and the boundary between those two is exactly the thing worth knowing. That line, between what these models genuinely reason through and what they only pattern-match, is the question that has grown more important, not less, as LLMs have become dramatically more capable. Done early and at small scale, this was a formative first look at a problem I have kept circling back to ever since.

<div class="gt-note"><b>The takeaway:</b> game theory makes reasoning falsifiable. Benchmarking an LLM on it reveals not just how well it does, but precisely where its strategic reasoning is real and where it is only a convincing performance.</div>
