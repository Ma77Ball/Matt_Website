---
title: "Efficient On-Device LLM Adaptation"
date: "2025-05-01"
tag: "LLMs"
excerpt: "Tooling for local LLM fine-tuning (SFT, LoRA) and knowledge distillation - cutting cloud-inference cost while preserving privacy."
cover: 1
---

<style>
.od-fig .frozen { fill: var(--border); opacity: 0.55; }
.od-fig .frozenb { fill: var(--card-bg); stroke: var(--border); stroke-width: 1.5; }
.od-fig .adapter { fill: #2e9e8f; }
.od-fig .wtxt { fill: #fff; font-family: var(--font-mono); font-size: 12px; font-weight: 600; }
.od-fig .txt { fill: var(--heading); font-family: var(--font-mono); font-size: 13px; }
.od-fig .cap { fill: var(--muted); font-family: var(--font-sans, sans-serif); font-size: 12px; }
.od-fig .lock { fill: var(--muted); font-family: var(--font-sans, sans-serif); font-size: 16px; }
.od-fig .edge { stroke: var(--muted); stroke-width: 1.6; fill: none; }
.od-fig .ah { fill: var(--muted); }
.od-fig .barfull { fill: #c9315f; }
.od-fig .barlora { fill: #d4a017; }
.od-fig .bardist { fill: #2e9e8f; }

.od-pull { margin: 2.4rem 0; padding: 4px 0 4px 22px; border-left: 3px solid #2e9e8f; font-size: 1.35rem; line-height: 1.5; color: var(--heading); font-weight: 600; }

.od-note { margin: 2.6rem 0 1rem; padding: 22px 24px; border-radius: 14px; border-left: 4px solid #2e9e8f; background: var(--tag-band-bg); font-size: 1.08rem; line-height: 1.75; }
.od-note b { color: var(--heading); }
</style>

The default way to put a large language model to work is to rent someone else's. You send your data to a cloud GPU for every fine-tune and every inference, and in exchange you get access to an excellent model without owning any hardware. For a great many applications that bargain is exactly right. But it comes with two costs that compound quietly, and for an important class of users they are not costs at all - they are hard walls.

The first cost is money. Cloud inference is metered, and a feature that gets used turns into a bill that never stops and grows with adoption. Fine-tuning adds its own charges on top. The second cost is privacy, and it is the one that most often ends the discussion before it starts. A large share of the world's most valuable data - clinical records, legal documents, proprietary datasets, anything under regulation or contract - cannot be shipped to a third party at all. The organizations sitting on that data are frequently the ones with the most to gain from adapting a model to it, and they are precisely the ones the standard workflow locks out.

This work builds tooling to adapt capable models **locally** - on hardware you control, with the data never leaving it - while retaining most of the capability you would otherwise rent. The question it exists to answer is not "can you run a model on your own machine" (you can; that part is easy) but "can you get *enough* capability out of a model small enough to run where the data already lives." The whole craft is in making that trade-off winnable.

<div class="od-pull">Running a model locally is easy. Getting frontier-level behavior out of one small enough to run privately is the real work.</div>

## A spectrum of adaptation, trading cost for footprint

There is no single way to adapt a model; there is a spectrum of techniques, and they trade training cost and footprint against fidelity. The skill is choosing the *cheapest* technique that still clears the bar for your task, rather than reaching for the heaviest tool by reflex. The tooling spans three points on that spectrum.

<svg class="fig od-fig" viewBox="0 0 780 170" role="img" aria-label="Full fine-tuning, LoRA, and distillation trade training cost against footprint">
  <text x="70" y="30" class="cap">training cost / footprint</text>
  <rect class="barfull" x="60" y="44" width="300" height="26" rx="5"/><text class="wtxt" x="70" y="62">Full fine-tune — all weights trained</text>
  <rect class="barlora" x="60" y="80" width="150" height="26" rx="5"/><text class="wtxt" x="70" y="98">LoRA — &lt;1% trained</text>
  <rect class="bardist" x="60" y="116" width="200" height="26" rx="5"/><text class="wtxt" x="70" y="134">Distillation — smaller model entirely</text>
  <text x="620" y="62" class="cap">heaviest, highest fidelity</text>
  <text x="620" y="98" class="cap">cheap to train, specialize fast</text>
  <text x="620" y="134" class="cap">cheapest to run on-device</text>
</svg>

At one end, **supervised fine-tuning** updates the model's weights on your labeled data - the most direct and highest-fidelity option, and the most expensive. In the middle, **LoRA** achieves specialization while training only a tiny fraction of the parameters. At the far end, **knowledge distillation** produces an entirely new, smaller model that mimics a larger one - the cheapest thing to actually run, which is what matters most on-device.

| Method | What it trains | Good for |
| --- | --- | --- |
| Supervised fine-tuning (SFT) | The model's weights, on your labeled data | Direct, high-fidelity specialization to a task |
| LoRA | A tiny low-rank adapter; base weights stay frozen | Cheap, fast specialization you can run and swap locally |
| Knowledge distillation | A new, smaller student model | Shrinking capability into an on-device footprint |

## How LoRA makes local tuning cheap

LoRA is the workhorse that makes tuning on modest hardware practical, and the idea behind it is elegant. Instead of updating a model's billions of weights - which demands the memory and compute of the original training run - it *freezes* those weights entirely and trains a small pair of low-rank matrices that sit alongside them and nudge the model's behavior. You end up training a fraction of a percent of the parameters: small enough to fit on hardware you own, fast enough to iterate on, and portable enough that you can keep several task-specific adapters around a single frozen base and swap them in as needed.

<svg class="fig od-fig" viewBox="0 0 780 180" role="img" aria-label="LoRA freezes the base model and trains only a small adapter">
  <defs>
    <marker id="od-ah" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path class="ah" d="M0,0 L7,3 L0,6 z"/></marker>
  </defs>
  <rect class="frozenb" x="120" y="50" width="200" height="80" rx="12"/>
  <rect class="frozen" x="138" y="68" width="60" height="44" rx="5"/>
  <rect class="frozen" x="208" y="68" width="60" height="44" rx="5"/>
  <text class="txt" x="220" y="40" text-anchor="middle">Base model — frozen</text>
  <text class="lock" x="290" y="46" text-anchor="middle">🔒</text>
  <rect class="adapter" x="430" y="68" width="150" height="44" rx="10"/><text class="wtxt" x="505" y="95" text-anchor="middle">LoRA adapter</text>
  <text class="txt" x="505" y="40" text-anchor="middle">Trained — tiny</text>
  <path class="edge" d="M320,90 H428" marker-end="url(#od-ah)"/>
  <text x="505" y="135" text-anchor="middle" class="cap">&lt; 1% of parameters updated</text>
  <text x="375" y="78" text-anchor="middle" class="cap" style="font-size:10px">adds to</text>
</svg>

## Distillation: keeping the capability, dropping the size

Where LoRA adapts an existing model, distillation goes further and produces a smaller one. A large, capable *teacher* generates training signal, and a compact *student* is trained to reproduce the teacher's behavior on the tasks that matter. The student will never be the teacher in full generality, but on the specific jobs you distilled it for it can come remarkably close - at a size and cost that fit on-device. This is the technique that most directly answers the "small enough to run where the data lives" problem, because it attacks the footprint head-on rather than shaving it.

## Where it leads

The through-line across all three techniques is **efficiency**: getting as close as possible to a large model's behavior on the tasks you actually care about, in a footprint small and cheap enough to run where the data already is. That conviction isn't abstract - it's the same one that drives my [local-AI work in Texera](/thoughts/local-ai-texera), which is this general tooling meeting a real product with real, privacy-constrained users. For a large class of people, a smaller adapted model that runs on their own hardware isn't a worse version of the cloud option; it is the *only* version that is usable at all.

<div class="od-note"><b>The bet:</b> most of the value of a frontier model can be adapted down to something small, cheap, and private - and for the users who can't send their data away, that trade isn't a compromise, it's the whole game.</div>
