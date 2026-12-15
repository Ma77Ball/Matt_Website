---
title: "Semantic Search & Vector Retrieval for Mission-Critical IR"
date: "2024-12-01"
tag: "Information Retrieval"
excerpt: "Benchmarked Microsoft Semantic Kernel and Elasticsearch against production vector search for low-latency retrieval (U.S. DoD)."
cover: 2
---

<style>
.ss-fig .axis { stroke: var(--border); stroke-width: 1.5; }
.ss-fig .frontier { fill: none; stroke: #0064a4; stroke-width: 2.5; }
.ss-fig .target { fill: #0064a4; opacity: 0.12; stroke: #0064a4; stroke-width: 1.5; stroke-dasharray: 5 4; }
.ss-fig .lbl { fill: var(--heading); font-family: var(--font-mono); font-size: 12px; }
.ss-fig .cap { fill: var(--muted); font-family: var(--font-sans, sans-serif); font-size: 12px; }
.ss-fig .arrow { stroke: var(--muted); stroke-width: 1.4; fill: none; }
.ss-fig .ah { fill: var(--muted); }

.ss-pull { margin: 2.4rem 0; padding: 4px 0 4px 22px; border-left: 3px solid #0064a4; font-size: 1.35rem; line-height: 1.5; color: var(--heading); font-weight: 600; }

.ss-note { margin: 2.6rem 0 1rem; padding: 22px 24px; border-radius: 14px; border-left: 4px solid #0064a4; background: var(--tag-band-bg); font-size: 1.08rem; line-height: 1.75; }
.ss-note b { color: var(--heading); }
</style>

In most applications, a retrieval system that is *usually* fast and *usually* relevant is perfectly acceptable. If a search occasionally misses a document or takes an extra half-second, a user shrugs and tries again, and nothing is lost. That tolerance is what lets most systems optimize for the average case and quietly accept a long tail of slow or incomplete responses.

Mission-critical information retrieval doesn't get that luxury. When the retrieval sits inside a system where a missed document or a late answer has real consequences, "usually" stops being good enough - you need relevance *and* predictable low latency, together, under real operational load, not on average but reliably. This project benchmarked the leading options for a U.S. Department of Defense use case to find where that line actually falls: not to crown a best system in the abstract, but to understand which trade-offs are acceptable in a setting where the usual ones aren't.

The reframing matters. The question was never "which retrieval system is best?" - a question with no context-free answer - but "which of these systems can reach the specific corner of the trade-off space this use case demands, and what does each give up to get there?" That is a benchmarking question, and answering it honestly meant measuring the things vendors usually report one at a time, all at once.

## Why "usually good" fails here

The fundamental tension in retrieval is that quality and speed pull against each other. Pushing recall higher - making sure you surface *everything* relevant - tends to cost latency, and squeezing latency down tends to cost recall. Most benchmarks report only one side of that trade, which is exactly what makes them misleading: a system can look excellent on recall while hiding a punishing tail latency, or look blazing fast while quietly missing results.

For a mission-critical system you cannot pick one and ignore the other. Low recall means missing something that matters; unpredictable latency means the right answer arrives too late to act on. Both failure modes are unacceptable, which means the only useful way to evaluate is to hold the whole trade-off in view at once.

<svg class="fig ss-fig" viewBox="0 0 780 300" role="img" aria-label="Recall versus latency: a trade-off frontier, with a high-recall low-latency target corner">
  <defs>
    <marker id="ss-ah" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path class="ah" d="M0,0 L7,3 L0,6 z"/></marker>
  </defs>
  <line class="axis" x1="90" y1="40" x2="90" y2="250"/>
  <line class="axis" x1="90" y1="250" x2="720" y2="250"/>
  <text class="lbl" x="60" y="38" text-anchor="middle" transform="rotate(-90 60 145)">recall →</text>
  <text class="lbl" x="400" y="285" text-anchor="middle">latency →</text>
  <rect class="target" x="90" y="55" width="150" height="90" rx="8"/>
  <text class="cap" x="165" y="95" text-anchor="middle">what mission-</text>
  <text class="cap" x="165" y="112" text-anchor="middle">critical needs:</text>
  <text class="cap" x="165" y="129" text-anchor="middle">high recall, low latency</text>
  <path class="frontier" d="M110,230 C260,210 300,120 420,95 C540,70 640,66 690,64"/>
  <text class="cap" x="560" y="120" text-anchor="middle">achievable frontier</text>
  <path class="arrow" d="M300,150 Q230,130 200,120" marker-end="url(#ss-ah)"/>
  <text class="cap" x="340" y="165" text-anchor="middle">every system lands somewhere on this curve</text>
</svg>

<div class="ss-pull">For mission-critical retrieval, the honest output isn't a winner. It's a trade-off you can choose on purpose instead of discovering in production.</div>

## The three contenders

The project put three distinct approaches on the same realistic workloads and measured them head to head. Each represents a different philosophy of how to do semantic retrieval, and each reaches a different part of the frontier.

| | Approach | Strength | Tension |
| --- | --- | --- | --- |
| Microsoft Semantic Kernel | Orchestration-centric semantic retrieval | Composable, integrates reasoning and tools | Orchestration overhead eats into the latency budget |
| Elasticsearch | Mature search engine with vector support | Hybrid keyword + vector, battle-tested operations | Vector path bolted onto a text-first core |
| Production vector search | Purpose-built dedicated vector index | Strong on nearest-neighbor speed and recall | A separate system to run and keep in sync |

Semantic Kernel brings orchestration and composability, which is powerful but spends part of the latency budget on coordination. Elasticsearch brings a mature, operationally proven engine and the ability to blend classic keyword relevance with vector similarity, at the cost of a vector capability that sits on top of a system designed for text first. A dedicated vector search brings the strongest raw nearest-neighbor performance, at the cost of being one more system to operate and keep consistent with the source of truth.

## Methodology: measure the trade-off, not a headline

The discipline of the evaluation was to refuse the single-number summary and instead characterize each system across the full shape of the problem:

- **Recall** - does it actually surface the relevant documents, not merely plausible-looking ones? A fast system that misses what matters has failed, however good its latency looks.
- **Latency, including the tail** - because mission-critical cares about the worst case, not the average. A good median with an ugly tail is a liability, since the tail is where the time-critical miss happens.
- **Operational complexity** - what it takes to actually run, scale, and keep correct in production, which is a real cost even when it never shows up in a speed chart.

Holding the workload constant across all three - the same queries, the same corpus, the same conditions - is what makes the comparison honest. Anything less and you are back to comparing marketing artifacts.

## What it surfaced

The value of the work was concrete trade-offs rather than a leaderboard. Some systems bought recall at the cost of tail latency; others were fast and simple but gave up relevance; others were strong on both axes but heavier to operate and keep in sync. None of those is a "loss" in the abstract - each is a different point on the frontier, suited to a different set of constraints. What the benchmark produced was the map that let the retrieval architecture decision be made deliberately, with the trade-offs named in advance, rather than inherited by accident and discovered once it was in production and too late to change cheaply.

<div class="ss-note"><b>The lesson:</b> for mission-critical retrieval, the honest answer is a trade-off, not a champion. Measuring recall, tail latency, and operational cost together is what turns the choice from a gamble into a decision.</div>
