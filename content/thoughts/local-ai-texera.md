---
title: "Local AI for Texera"
date: "2026-11-01"
tag: "Local LLMs"
excerpt: "An in-platform local-LLM feature for Texera - better privacy, lower cost, and competitive accuracy by keeping inference on your own compute."
cover: 0
---

<style>
.la-fig .box { fill: var(--card-bg); stroke: var(--border); stroke-width: 1.5; }
.la-fig .cloud { fill: #f24b4b; }
.la-fig .local { fill: #1aa179; }
.la-fig .wtxt { fill: #fff; font-family: var(--font-mono); font-size: 13px; font-weight: 600; }
.la-fig .txt { fill: var(--heading); font-family: var(--font-mono); font-size: 13px; }
.la-fig .cap { fill: var(--muted); font-family: var(--font-sans, sans-serif); font-size: 12px; }
.la-fig .edge { stroke: var(--muted); stroke-width: 1.8; fill: none; }
.la-fig .edger { stroke: #f24b4b; stroke-width: 1.8; fill: none; stroke-dasharray: 5 4; }
.la-fig .ah { fill: var(--muted); }
.la-fig .ahr { fill: #f24b4b; }
.la-fig .barrier { stroke: #1aa179; stroke-width: 2; stroke-dasharray: 3 4; }

.la-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin: 2.2rem 0; }
.la-grid article { border: 1px solid var(--border); border-top: 3px solid #1aa179; border-radius: 10px; padding: 16px 18px; background: var(--card-bg); }
.la-grid h4 { margin: 0 0 6px; color: var(--heading); font-size: 1.02rem; }
.la-grid p { margin: 0; color: var(--muted); font-size: 0.95rem; line-height: 1.6; }

.la-pull { margin: 2.4rem 0; padding: 4px 0 4px 22px; border-left: 3px solid #1aa179; font-size: 1.35rem; line-height: 1.5; color: var(--heading); font-weight: 600; }

.la-note { margin: 2.6rem 0 1rem; padding: 22px 24px; border-radius: 14px; border-left: 4px solid #1aa179; background: var(--tag-band-bg); font-size: 1.08rem; line-height: 1.75; }
.la-note b { color: var(--heading); }
</style>

When a platform adds an AI feature today, the default implementation is a call to a cloud API. It's the path of least resistance: someone else hosts an excellent model, you send it text, you get text back, and you ship. Texera's AI features, like almost everyone's, were built this way, and for a lot of use cases that is entirely fine.

But "send it to a cloud API" carries three costs that are easy to wave away in a demo and impossible to ignore in production. The first is money: every single call is metered, and an AI feature that is actually used turns into a bill that grows with your success rather than a fixed cost you pay once. The second is latency and control: every call is a network round trip subject to rate limits and the provider's uptime, and the model underneath you can change without warning, quietly altering your results. The third, and the one that most often ends the conversation entirely, is privacy. A great deal of genuinely valuable data - clinical records, legal documents, proprietary research, anything embargoed or regulated - cannot be sent to a third party at all. For the people working with that data, the cloud default isn't expensive or slow; it's simply off the table.

**Local AI for Texera** is an in-progress feature to lift that constraint by running the intelligence on models you host yourself. The goal is not to be anti-cloud - it's to make "keep it on your own compute" a real, first-class option inside the platform, for the growing set of deployments where that is the only option that works.

## Follow the data

The quietest and most consequential cost of cloud AI is not the per-call fee - it's the round trip itself. Every request carries your data out of your network to someone else's hardware and brings a result back. For sensitive data, that trip is the whole problem, independent of price or quality. Local inference removes the trip: the data and the model are on the same side of a line you control, and nothing has to cross it.

<svg class="fig la-fig" viewBox="0 0 780 250" role="img" aria-label="Cloud inference sends data off-site; local inference keeps it on your network">
  <defs>
    <marker id="la-ah" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path class="ah" d="M0,0 L7,3 L0,6 z"/></marker>
    <marker id="la-ahr" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path class="ahr" d="M0,0 L7,3 L0,6 z"/></marker>
  </defs>
  <text x="195" y="24" text-anchor="middle" class="cap">Cloud by default — data leaves the building</text>
  <rect class="box" x="40" y="44" width="110" height="46" rx="9"/><text class="txt" x="95" y="72" text-anchor="middle">Your data</text>
  <rect class="cloud" x="280" y="44" width="110" height="46" rx="9"/><text class="wtxt" x="335" y="72" text-anchor="middle">Vendor GPU</text>
  <path class="edger" d="M150,60 H278" marker-end="url(#la-ahr)"/>
  <path class="edger" d="M280,80 H152" marker-end="url(#la-ahr)"/>
  <text x="215" y="54" text-anchor="middle" class="cap" style="font-size:10px">public internet</text>
  <text x="585" y="24" text-anchor="middle" class="cap">Local AI — data never crosses the line</text>
  <line class="barrier" x1="470" y1="40" x2="470" y2="210"/>
  <rect class="box" x="500" y="44" width="110" height="46" rx="9"/><text class="txt" x="555" y="72" text-anchor="middle">Your data</text>
  <rect class="local" x="640" y="44" width="110" height="46" rx="9"/><text class="wtxt" x="695" y="72" text-anchor="middle">Local model</text>
  <path class="edge" d="M610,60 H638" marker-end="url(#la-ah)"/>
  <path class="edge" d="M640,80 H612" marker-end="url(#la-ah)"/>
  <text x="625" y="150" text-anchor="middle" class="cap" style="fill:#1aa179">stays on hardware you control</text>
</svg>

## The real challenge isn't running it locally - it's keeping it good

Nobody struggles to run *a* model on their own hardware; open-weight models and local runtimes have made that routine. The hard part is that a small model you can comfortably self-host rarely matches a frontier cloud model out of the box. If local AI means a visible drop in quality, most people will hold their nose and go back to the cloud. So the entire feature lives or dies on closing that gap.

<div class="la-pull">Running a model locally is easy. Running one that's good enough that you don't miss the cloud is the actual problem.</div>

The approach is **knowledge distillation**. Rather than hoping a small model is simply good enough, you use a strong cloud model as a *teacher* to generate high-quality training signal on exactly the tasks Texera cares about, then train a smaller local *student* to reproduce the teacher's behavior on those tasks. You end up leaning on the cloud for the one thing it is unambiguously best at - producing excellent supervision - and for nothing else. The expensive, capable model does its work once, up front, during training; the cheap, private model does the work forever after, on your hardware.

<svg class="fig la-fig" viewBox="0 0 780 170" role="img" aria-label="Distillation: a cloud teacher trains a smaller local student that is then deployed">
  <defs>
    <marker id="la-ah2" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path class="ah" d="M0,0 L7,3 L0,6 z"/></marker>
  </defs>
  <rect class="cloud" x="40" y="55" width="150" height="56" rx="10"/><text class="wtxt" x="115" y="80" text-anchor="middle">Cloud teacher</text><text class="wtxt" x="115" y="98" text-anchor="middle" style="font-size:11px;opacity:.9">(large, capable)</text>
  <rect class="box" x="290" y="55" width="150" height="56" rx="10"/><text class="txt" x="365" y="80" text-anchor="middle">Training signal</text><text class="cap" x="365" y="98" text-anchor="middle">on Texera's tasks</text>
  <rect class="local" x="540" y="55" width="150" height="56" rx="10"/><text class="wtxt" x="615" y="80" text-anchor="middle">Local student</text><text class="wtxt" x="615" y="98" text-anchor="middle" style="font-size:11px;opacity:.9">(small, on-device)</text>
  <path class="edge" d="M190,83 H288" marker-end="url(#la-ah2)"/>
  <path class="edge" d="M440,83 H538" marker-end="url(#la-ah2)"/>
  <text x="239" y="48" text-anchor="middle" class="cap">generates</text>
  <text x="489" y="48" text-anchor="middle" class="cap">trains</text>
</svg>

This is the applied face of a broader thread in my research on adapting capable models - supervised fine-tuning, low-rank adaptation, and distillation - to run cheaply and privately, close to the data. Local AI for Texera is where that general tooling meets a real product with real users.

## Cloud vs local, honestly

Neither option wins on every axis, and pretending otherwise would be dishonest. The feature exists because, for a specific and expanding set of deployments, the local column wins precisely where it counts - and the distillation work is what keeps the one row where the cloud leads from being a dealbreaker.

| | Cloud inference | Local AI |
| --- | --- | --- |
| Data exposure | Leaves your network on every call | Never leaves your hardware |
| Cost model | A per-call meter, forever | The fixed cost of hardware you own |
| Latency | Network round trip, plus rate limits | No round trip, no limits |
| Model stability | Can change underneath you | Pinned to exactly what you deployed |
| Out-of-box accuracy | Highest | Lower - closed via distillation |

## Where it fits

<div class="la-grid">
  <article><h4>Restricted data</h4><p>Labs and organizations working with data that legally or contractually cannot be sent off-site - the case where cloud isn't a trade-off, it's a prohibition.</p></article>
  <article><h4>Cost-sensitive scale</h4><p>Deployments running enough inference that a per-call bill dwarfs the cost of simply owning the compute.</p></article>
  <article><h4>Reliability-critical</h4><p>Pipelines that can't depend on an external API's uptime, rate limits, or silent model swaps to keep producing stable results.</p></article>
</div>

<div class="la-note"><b>The bet:</b> with the right adaptation, a self-hosted model can deliver most of the capability at a fraction of the cost and none of the data exposure - turning "keep it on our own compute" from a compromise into the obviously correct choice for the people who need it. Details are kept light while the work is in progress.</div>

Part of [Apache Texera](https://github.com/apache/texera).
