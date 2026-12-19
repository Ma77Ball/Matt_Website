---
title: "Texera Observability Pipeline"
date: "2026-02-01"
tag: "Observability"
excerpt: "Owning Apache Texera's end-to-end observability - the backend metrics and tracing primitives that make the distributed engine legible in production."
cover: 1
---

<style>
.ob-fig .box { fill: var(--card-bg); stroke: var(--border); stroke-width: 1.5; }
.ob-fig .node { fill: #ef7d00; }
.ob-fig .coll { fill: var(--card-bg); stroke: #ef7d00; stroke-width: 2; }
.ob-fig .wtxt { fill: #fff; font-family: var(--font-mono); font-size: 12px; font-weight: 600; }
.ob-fig .txt { fill: var(--heading); font-family: var(--font-mono); font-size: 13px; }
.ob-fig .cap { fill: var(--muted); font-family: var(--font-sans, sans-serif); font-size: 12px; }
.ob-fig .edge { stroke: var(--muted); stroke-width: 1.6; fill: none; }
.ob-fig .ah { fill: var(--muted); }
.ob-fig .span { fill: #ef7d00; opacity: 0.85; }
.ob-fig .span2 { fill: #f5a623; opacity: 0.85; }
.ob-fig .tick { stroke: var(--border); stroke-width: 1; }
.ob-fig .slabel { fill: var(--heading); font-family: var(--font-mono); font-size: 11px; }

.ob-pull { margin: 2.4rem 0; padding: 4px 0 4px 22px; border-left: 3px solid #ef7d00; font-size: 1.35rem; line-height: 1.5; color: var(--heading); font-weight: 600; }

.ob-note { margin: 2.6rem 0 1rem; padding: 22px 24px; border-radius: 14px; border-left: 4px solid #ef7d00; background: var(--tag-band-bg); font-size: 1.08rem; line-height: 1.75; }
.ob-note b { color: var(--heading); }
</style>

There's a particular kind of helplessness that comes from a distributed system misbehaving. On a single machine, when something is slow or wrong, you can reason your way to the cause - you can read the code, add a print statement, watch it run. On a cluster, that instinct fails you. The behavior you care about isn't happening in one place; it's *emergent*, spread across many machines that each see only their own fragment. The system becomes a black box with a run button, and "why is this slow?" turns into guesswork.

**Apache Texera** is exactly this kind of system. It executes data-science workflows by distributing them across many nodes - at its largest, deployments span 100 nodes and 400 cores - and the whole value proposition depends on that work being fast and correct at scale. My role is to own the layer that makes what happens inside legible: the backend metrics and tracing primitives that operators and maintainers use to actually see the engine in production, rather than infer its behavior from the outside.

This is unglamorous infrastructure, and that is precisely why it matters. Nothing above it - performance tuning, debugging, capacity planning, trusting a result - is possible without it. A distributed engine you cannot observe is one you can only hope is working.

## Why a distributed engine needs a spine

The core difficulty is that the questions you most want answered are the ones distribution makes hardest to answer. *Where did the time go?* The time went to several operators on several nodes, and no single node knows the total. *Which stage stalled?* The stall shows up as a gap in a timeline that has to be reassembled from events scattered across the cluster. *How did this particular run actually flow through the graph?* That flow is a story told in fragments, one per machine, with no narrator.

A uniform observability layer is the narrator. Every node reports the same signals in the same way, a central collector assembles them, and the system gets a single coherent picture of itself instead of N disconnected ones.

<svg class="fig ob-fig" viewBox="0 0 780 230" role="img" aria-label="Worker nodes emit metrics and traces to a collector that feeds dashboards">
  <defs>
    <marker id="ob-ah" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path class="ah" d="M0,0 L7,3 L0,6 z"/></marker>
  </defs>
  <text x="110" y="24" text-anchor="middle" class="cap">worker nodes</text>
  <rect class="node" x="40" y="36" width="140" height="40" rx="8"/><text class="wtxt" x="110" y="61" text-anchor="middle">Node 1</text>
  <rect class="node" x="40" y="92" width="140" height="40" rx="8"/><text class="wtxt" x="110" y="117" text-anchor="middle">Node 2</text>
  <rect class="node" x="40" y="148" width="140" height="40" rx="8"/><text class="wtxt" x="110" y="173" text-anchor="middle">Node N</text>
  <path class="edge" d="M180,56 Q300,56 340,105" marker-end="url(#ob-ah)"/>
  <path class="edge" d="M180,112 H338" marker-end="url(#ob-ah)"/>
  <path class="edge" d="M180,168 Q300,168 340,125" marker-end="url(#ob-ah)"/>
  <rect class="coll" x="340" y="88" width="150" height="56" rx="10"/><text class="txt" x="415" y="112" text-anchor="middle">Collector</text><text class="cap" x="415" y="130" text-anchor="middle">metrics + traces</text>
  <path class="edge" d="M490,116 H578" marker-end="url(#ob-ah)"/>
  <rect class="box" x="580" y="88" width="160" height="56" rx="10"/><text class="txt" x="660" y="112" text-anchor="middle">Dashboards</text><text class="cap" x="660" y="130" text-anchor="middle">+ debugging tools</text>
</svg>

## Two primitives for two different questions

The layer provides two complementary things, and the distinction between them is the heart of how it works. Metrics tell you *how much* and *how fast*, aggregated over time - the health of the system in general. Tracing tells you *what happened* on one specific run, in order - the story of a single execution. You reach for metrics when you ask "how is the engine doing?" and for traces when you ask "what did this particular workflow just do?"

| | Metrics | Tracing |
| --- | --- | --- |
| Answers | "How is the system doing, overall?" | "What did this one execution do?" |
| Shape of data | Counters, gauges, timings | Spans that follow a run across operators and nodes |
| Used for | Dashboards, alerts, baselines, capacity planning | Root-causing a slow or wrong run |
| Granularity | Aggregated over time | A single execution, end to end |

Tracing is the part that distribution makes essential rather than merely nice. A trace stitches the lifetime of one execution back together out of events scattered across the cluster, so that a run reads as a coherent timeline instead of a pile of logs you have to correlate by hand. The nested spans show which operator ran when, how long each took, and which node it ran on - the whole shape of an execution, recoverable after the fact.

<svg class="fig ob-fig" viewBox="0 0 780 190" role="img" aria-label="A trace: nested spans for one execution across operators">
  <line class="tick" x1="170" y1="30" x2="170" y2="170"/>
  <line class="tick" x1="740" y1="30" x2="740" y2="170"/>
  <text x="170" y="24" class="cap">start</text><text x="712" y="24" class="cap">end</text>
  <rect class="span" x="170" y="40" width="560" height="22" rx="5"/><text class="slabel" x="176" y="56">workflow.execute</text>
  <rect class="span2" x="200" y="72" width="230" height="22" rx="5"/><text class="slabel" x="206" y="88">operator: scan</text>
  <rect class="span2" x="300" y="104" width="300" height="22" rx="5"/><text class="slabel" x="306" y="120">operator: join  (node 2)</text>
  <rect class="span2" x="470" y="136" width="240" height="22" rx="5"/><text class="slabel" x="476" y="152">operator: aggregate  (node 5)</text>
</svg>

<div class="ob-pull">You can't improve - or trust - what you can't see. Observability is how a distributed system earns the right to be reasoned about.</div>

## A foundation others build on

This work landed as a substantial change: the backend metrics and tracing primitives arrived in a pull request on the order of ~1,400 lines across more than a dozen files, and the work has carried into follow-on efforts since. Just as important as the size is the intent - these are *primitives*, deliberately kept low-level so that other tooling can compose on top of the same signals rather than reinventing them. The [Vantage](/thoughts/echelon) review tool, for instance, ships pointed at exactly this observability pull request, treating it as a real, hard change to reason about. That's the payoff of building a foundation rather than a dashboard: the signals become raw material for things you didn't anticipate.

The downstream effects are concrete. Performance tuning gets a baseline to measure against instead of a feeling. Flaky behavior becomes reproducible because you can see the run that produced it. Operators running real deployments get a way to answer "what is it doing right now?" in the moment it matters. None of that is visible in a feature list, and all of it is what makes the engine above it usable.

<div class="ob-note"><b>The principle:</b> a distributed system you cannot observe is one you can only hope is working. Give it a consistent way to report on itself - metrics for the whole, traces for the single run - and every hard question above it, from performance to trust, becomes answerable.</div>

Part of [Apache Texera](https://github.com/apache/texera).
