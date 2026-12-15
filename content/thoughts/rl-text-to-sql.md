---
title: "Reinforcement Learning for Text-to-SQL & Query Optimization"
date: "2023-06-01"
tag: "Databases"
excerpt: "Applied Q-learning and reward shaping to improve text-to-SQL generation and query-plan optimization."
cover: 0
---

<style>
.rl-fig .box { fill: var(--card-bg); stroke: var(--border); stroke-width: 1.5; }
.rl-fig .agent { fill: #b5531f; }
.rl-fig .db { fill: var(--card-bg); stroke: #b5531f; stroke-width: 2; }
.rl-fig .wtxt { fill: #fff; font-family: var(--font-mono); font-size: 13px; font-weight: 600; }
.rl-fig .txt { fill: var(--heading); font-family: var(--font-mono); font-size: 12px; }
.rl-fig .cap { fill: var(--muted); font-family: var(--font-sans, sans-serif); font-size: 12px; }
.rl-fig .edge { stroke: var(--muted); stroke-width: 1.7; fill: none; }
.rl-fig .rwd { stroke: #b5531f; stroke-width: 1.8; fill: none; stroke-dasharray: 5 4; }
.rl-fig .ah { fill: var(--muted); }
.rl-fig .ahr { fill: #b5531f; }
.rl-fig .sparse { fill: var(--border); opacity: 0.5; }
.rl-fig .shaped { fill: #b5531f; opacity: 0.8; }

.rl-pull { margin: 2.4rem 0; padding: 4px 0 4px 22px; border-left: 3px solid #b5531f; font-size: 1.35rem; line-height: 1.5; color: var(--heading); font-weight: 600; }

.rl-note { margin: 2.6rem 0 1rem; padding: 22px 24px; border-radius: 14px; border-left: 4px solid #b5531f; background: var(--tag-band-bg); font-size: 1.08rem; line-height: 1.75; }
.rl-note b { color: var(--heading); }
</style>

Text-to-SQL is one of those problems that sounds solved the moment you describe it and turns out to be genuinely hard the moment you try. The pitch is irresistible: let anyone ask a database a question in plain English and get the answer, no SQL required. But "turn this question into SQL" hides two requirements that pull in different directions. The query has to be *correct* - it has to return the answer the person actually asked for - and it has to be *efficient* - it has to run in a way the database can execute quickly. A system that nails one and ignores the other isn't much use: a correct query that takes minutes is a bad query, and a fast query that returns the wrong rows is worse.

The usual way to attack this is supervised learning: collect a large set of question/query pairs and train a model to imitate them. It works to a point, but it optimizes the wrong target. Imitation rewards *resembling the reference query*, and resemblance is a poor proxy for either thing you care about. Two queries can be textually quite different and both perfectly correct; two correct queries can differ by orders of magnitude in execution cost. A model trained to match surface form is blind to both of those facts - it is learning to look like the answer rather than to *be* a good one.

This project treated text-to-SQL as a **reinforcement-learning** problem instead, using **Q-learning and reward shaping** to optimize the outcomes that actually matter - correctness and query-plan cost - rather than similarity to a reference string. The shift is from "write SQL that looks like the training data" to "write SQL that, when you run it, returns the right answer cheaply."

<div class="rl-pull">Supervised learning teaches a model to look like the answer. Reinforcement learning can teach it to be a good one.</div>

## Why reinforcement learning fits

The appeal of RL here is that it lets you optimize the real objective directly instead of through a proxy. You don't tell the model what the query should look like; you let it propose one, run it, and judge it by what happened. If the result is correct and the plan was cheap, that is good, and the signal says so - regardless of whether the query matches any particular reference. This frees the model to find correct, efficient queries that a supervised approach, anchored to imitation, would never be rewarded for.

The learning loop is grounded in execution. The agent proposes SQL, the query actually runs against the database, and the outcome - did it return the right answer, and how expensive was the plan - becomes the reward that updates the policy. The database itself, not a reference answer, is the judge.

<svg class="fig rl-fig" viewBox="0 0 780 220" role="img" aria-label="RL loop: question to agent to SQL, executed on a database, returning a reward">
  <defs>
    <marker id="rl-ah" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path class="ah" d="M0,0 L7,3 L0,6 z"/></marker>
    <marker id="rl-ahr" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path class="ahr" d="M0,0 L7,3 L0,6 z"/></marker>
  </defs>
  <rect class="box" x="30" y="90" width="130" height="46" rx="9"/><text class="txt" x="95" y="112" text-anchor="middle">NL question</text><text class="cap" x="95" y="128" text-anchor="middle">"top 5 by revenue"</text>
  <rect class="agent" x="220" y="90" width="130" height="46" rx="9"/><text class="wtxt" x="285" y="118" text-anchor="middle">Agent</text>
  <rect class="box" x="410" y="90" width="130" height="46" rx="9"/><text class="txt" x="475" y="118" text-anchor="middle">SQL query</text>
  <rect class="db" x="600" y="90" width="150" height="46" rx="9"/><text class="txt" x="675" y="112" text-anchor="middle">Execute on DB</text><text class="cap" x="675" y="128" text-anchor="middle">result + plan cost</text>
  <path class="edge" d="M160,113 H218" marker-end="url(#rl-ah)"/>
  <path class="edge" d="M350,113 H408" marker-end="url(#rl-ah)"/>
  <path class="edge" d="M540,113 H598" marker-end="url(#rl-ah)"/>
  <path class="rwd" d="M675,136 Q675,190 400,190 Q285,190 285,138" marker-end="url(#rl-ahr)"/>
  <text x="430" y="184" text-anchor="middle" class="cap" style="fill:#b5531f">reward: correct? cheap?</text>
</svg>

| | Supervised | Reinforcement learning |
| --- | --- | --- |
| Optimizes | Resemblance to a reference string | The outcome: correct result, low plan cost |
| Needs | Large labeled query pairs | A reward signal from executing the query |
| Blind to | Alternative correct queries; execution cost | Nothing it can measure from the run |
| Failure mode | Plausible SQL that's wrong or slow | Sparse, delayed reward - the hard part |

## The sparse-reward problem, and shaping

RL's strength - judging by outcome - is also its central difficulty here. "Did the final query execute correctly and cheaply?" is a reward that arrives only at the very end and is zero almost everywhere along the way. A signal that sparse is extremely hard to learn from: the agent takes a long sequence of decisions to build a query and hears nothing about whether any of them was good until the whole thing is done.

**Reward shaping** is the technique that fixes this. Instead of a single far-off payoff, you structure intermediate signal so the agent gets usable feedback as it goes - turning one distant reward into a trail of smaller ones that point in the right direction. The agent learns which partial moves tend toward correct, cheap queries long before it ever completes one, which is what makes the problem tractable.

<svg class="fig rl-fig" viewBox="0 0 780 150" role="img" aria-label="Sparse reward versus shaped reward across the steps of building a query">
  <text class="cap" x="60" y="30">sparse reward — signal only at the end</text>
  <rect class="sparse" x="60" y="40" width="80" height="20" rx="4"/>
  <rect class="sparse" x="150" y="40" width="80" height="20" rx="4"/>
  <rect class="sparse" x="240" y="40" width="80" height="20" rx="4"/>
  <rect class="shaped" x="330" y="40" width="80" height="20" rx="4"/>
  <text class="cap" x="420" y="56">← one payoff, far away</text>
  <text class="cap" x="60" y="100">shaped reward — signal along the way</text>
  <rect class="shaped" x="60" y="110" width="80" height="20" rx="4"/>
  <rect class="shaped" x="150" y="110" width="80" height="20" rx="4"/>
  <rect class="shaped" x="240" y="110" width="80" height="20" rx="4"/>
  <rect class="shaped" x="330" y="110" width="80" height="20" rx="4"/>
  <text class="cap" x="420" y="126">← feedback at every step</text>
</svg>

The reward itself blends the two things that can be measured from actually running the query: whether the *result* is correct, and how expensive the *plan* was. Folding plan cost into the signal is what connects this to query optimization - the agent isn't just rewarded for a right answer, it's rewarded for reaching that answer through a plan the database can execute efficiently.

## Why it matters

Grounding the objective in execution - correctness plus plan cost - nudges the model toward queries that are genuinely good rather than merely plausible-looking. It is an early piece of a thread that runs straight through my later research: making data systems usable by people who shouldn't have to hand-write SQL, without surrendering the performance a hand-tuned query would have given them. The goal was never just to translate English into *some* SQL, but into SQL you would have been glad to write yourself.

<div class="rl-note"><b>The idea:</b> optimize for what you actually want - correct, efficient queries - rather than textual resemblance to an answer key. Grounding the reward in execution, and shaping it so the agent can learn, is what makes that possible.</div>
