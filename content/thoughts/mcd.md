---
title: "Bridge - Agent Cockpit"
date: "2026-12-01"
tag: "Systems"
excerpt: "A self-hosted board for working with AI agents on your own compute, where every change an agent makes is a proposal a human approves."
cover: 0
---

<style>
.mc-trust { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 2.2rem 0; }
.mc-trust section { border: 1px solid var(--border); border-radius: 14px; padding: 20px 22px; background: var(--card-bg); }
.mc-trust .mc-can { border-top: 3px solid #12a5b4; }
.mc-trust .mc-cant { border-top: 3px solid #f24b4b; }
.mc-trust h4 { margin: 0 0 12px; font-size: 0.74rem; letter-spacing: 0.08em; text-transform: uppercase; font-family: var(--font-mono); color: var(--muted); }
.mc-trust ul { list-style: none; margin: 0; padding: 0; }
.mc-trust li { padding: 7px 0 7px 26px; position: relative; color: var(--text); font-size: 1rem; line-height: 1.5; }
.mc-can li::before { content: "✓"; position: absolute; left: 0; color: #12a5b4; font-weight: 700; }
.mc-cant li::before { content: "✕"; position: absolute; left: 0; color: #f24b4b; font-weight: 700; }

.mc-flow { display: flex; flex-wrap: wrap; margin: 2.4rem 0; border: 1px solid var(--border); border-radius: 14px; overflow: hidden; }
.mc-flow .step { flex: 1 1 0; min-width: 120px; padding: 18px 16px; text-align: center; background: var(--card-bg); border-right: 1px solid var(--border); }
.mc-flow .step:last-child { border-right: none; }
.mc-flow .k { font-family: var(--font-mono); font-size: 0.7rem; color: var(--muted); letter-spacing: 0.08em; text-transform: uppercase; }
.mc-flow .v { margin-top: 6px; font-weight: 600; color: var(--heading); font-size: 0.98rem; }
.mc-flow .gate { background: linear-gradient(135deg, #12a5b4, #0c7f8a); }
.mc-flow .gate .k, .mc-flow .gate .v { color: #fff; }

.mc-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin: 2.2rem 0; }
.mc-cards article { border: 1px solid var(--border); border-radius: 12px; padding: 18px; background: var(--card-bg); }
.mc-cards h4 { margin: 0 0 6px; color: var(--heading); font-size: 1.05rem; }
.mc-cards p { margin: 0; color: var(--muted); font-size: 0.96rem; line-height: 1.6; }

.mc-pull { margin: 2.4rem 0; padding: 4px 0 4px 22px; border-left: 3px solid #12a5b4; font-size: 1.35rem; line-height: 1.5; color: var(--heading); font-weight: 600; }

.mc-note { margin: 2.6rem 0 1rem; padding: 22px 24px; border-radius: 14px; border-left: 4px solid #fcbb45; background: var(--tag-band-bg); font-size: 1.08rem; line-height: 1.75; }
.mc-note b { color: var(--heading); }

.mc-arch .layer { fill: var(--card-bg); stroke: var(--border); stroke-width: 1.5; }
.mc-arch .eng { fill: #12a5b4; }
.mc-arch .inner { fill: var(--card-bg); stroke: #12a5b4; stroke-width: 1.5; }
.mc-arch .ltxt { fill: var(--heading); font-family: var(--font-mono); font-size: 13px; }
.mc-arch .etxt { fill: #fff; font-family: var(--font-mono); font-size: 13px; font-weight: 600; }
.mc-arch .cap { fill: var(--muted); font-family: var(--font-sans, sans-serif); font-size: 11px; }
.mc-arch .edge { stroke: var(--muted); stroke-width: 1.6; fill: none; }
.mc-arch .ah { fill: var(--muted); }

@media (max-width: 640px) { .mc-trust { grid-template-columns: 1fr; } }
</style>

For most of the short history of AI coding tools, the agent was a suggestion engine. It proposed a line, you accepted or rejected it, and nothing happened that you didn't personally type. That boundary made trust a non-issue - the agent could not do anything on its own, so there was nothing to be afraid of. It also made the agent far less useful than it could be, because the interesting work - reading a whole codebase, making a coordinated change across several files, running something to see if it worked - was exactly the work the boundary forbade.

The current generation of agents has crossed that line. They are genuinely capable of doing real work in a project, end to end. But capability and danger turn out to be the same property viewed from two angles: the thing that makes an agent useful - reach into your files, the ability to change and run things - is precisely the thing that makes handing it unsupervised access a decision most people, reasonably, will not make. You are being asked to trade control for leverage, and for anything that matters, that is not a trade worth taking.

Most tools resolve this tension by picking a side. Some trust the agent more or less completely and hope the guardrails hold; the failure mode there is an agent that quietly does the wrong thing to something you cared about. Others sandbox it so aggressively that it can read a little and change nothing of consequence; the failure mode there is a tool too timid to be worth the setup. Neither is satisfying, because both are answering the wrong question. The question isn't "how much do we trust the agent?" It's "how do we get the agent's leverage while keeping a human's judgment on the one step that actually matters?"

**Bridge** is my answer. It is a self-hosted cockpit for working with agents on your own compute, built around a single, unglamorous rule: an agent can do the work, but a human approves what lands.

<div class="mc-pull">The useful thing an agent can do and the dangerous thing are the same thing. So don't choose between them - put a human on the one step where it counts.</div>

## Drawing the line in the right place

The core design move in Bridge is to split an agent's abilities into two tiers that are kept rigidly apart. One tier is everything an agent can do freely, because none of it changes the world irreversibly: reading code, reasoning about it, and *proposing* changes. The other tier is the small set of actions that actually commit something - and those are reserved for a person. The agent never crosses from one tier to the other on its own, no matter what it decides it wants to do.

<div class="mc-trust">
  <section class="mc-can">
    <h4>Agents can</h4>
    <ul>
      <li>Read code across every connected project</li>
      <li>Author and propose changes as reviewable diffs</li>
      <li>Hold a threaded conversation about the work</li>
      <li>Connect once with a scoped access token</li>
    </ul>
  </section>
  <section class="mc-cant">
    <h4>Only humans can</h4>
    <ul>
      <li>Approve a proposal so it lands</li>
      <li>Run arbitrary shell commands</li>
      <li>Touch the filesystem directly</li>
      <li>Grant or widen an agent's access</li>
    </ul>
  </section>
</div>

This isn't a policy you configure or a prompt you hope the agent respects - it's enforced by the shape of the system. Agents connect through a **locked HTTP API** using an account-scoped token, and that API simply does not expose the right-hand column. There is no endpoint an agent can call to approve its own change, run a shell command, or write to disk. The restriction lives in the interface, which means it holds regardless of how the agent behaves, whether it was prompt-injected, or how confidently it insists it should be allowed to proceed.

## How a change travels

The practical consequence is that every change an agent authors moves along a single, one-directional path with a human gate in the middle. The agent produces a proposal; the proposal sits, inert, as a reviewable diff; a person looks at it and decides; only then does anything land. A proposal that is never approved simply never happens - it has no power to apply itself.

<div class="mc-flow">
  <div class="step"><div class="k">01</div><div class="v">Agent</div></div>
  <div class="step"><div class="k">02</div><div class="v">Locked API</div></div>
  <div class="step"><div class="k">03</div><div class="v">Proposal</div></div>
  <div class="step gate"><div class="k">04 · gate</div><div class="v">Human review</div></div>
  <div class="step"><div class="k">05</div><div class="v">Applied</div></div>
</div>

What makes this workable rather than tedious is that the review step is where the whole product invests its effort. A gate is only acceptable if passing through it is fast and clear, so the cockpit is built to make "look at what the agent wants to do and decide" a smooth, low-friction act rather than a chore - the diff is right there, the context is right there, and approving is one deliberate click.

## Under the hood

Everything hangs off the same principle: the locked API is the only way in for an agent, and it sits in front of an engine that treats "propose" and "apply" as completely different operations. The board and the agent both talk to the engine, but only the board - the human's surface - can approve.

<svg class="fig mc-arch" viewBox="0 0 780 350" role="img" aria-label="Bridge architecture: agent and web board reach the engine through a locked API; the engine holds a plugin host and a proposal store and writes to projects">
  <defs>
    <marker id="mc-ah" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path class="ah" d="M0,0 L7,3 L0,6 z"/></marker>
  </defs>
  <rect class="layer" x="70" y="24" width="160" height="46" rx="9"/><text class="ltxt" x="150" y="46" text-anchor="middle">Agent</text><text class="cap" x="150" y="62" text-anchor="middle">external, token-scoped</text>
  <rect class="layer" x="550" y="24" width="160" height="46" rx="9"/><text class="ltxt" x="630" y="46" text-anchor="middle">Web board</text><text class="cap" x="630" y="62" text-anchor="middle">React · the human</text>
  <path class="edge" d="M150,70 V108" marker-end="url(#mc-ah)"/>
  <path class="edge" d="M630,70 V108" marker-end="url(#mc-ah)"/>
  <rect class="eng" x="70" y="110" width="640" height="40" rx="9"/><text class="etxt" x="390" y="135" text-anchor="middle">Locked HTTP API: read + propose only</text>
  <path class="edge" d="M390,150 V186" marker-end="url(#mc-ah)"/>
  <rect class="layer" x="150" y="188" width="480" height="104" rx="12"/><text class="ltxt" x="390" y="210" text-anchor="middle">Rust engine (single binary)</text>
  <rect class="inner" x="175" y="224" width="200" height="50" rx="8"/><text class="ltxt" x="275" y="247" text-anchor="middle" style="font-size:12px">Plugin host</text><text class="cap" x="275" y="263" text-anchor="middle">discovered from disk</text>
  <rect class="inner" x="405" y="224" width="200" height="50" rx="8"/><text class="ltxt" x="505" y="247" text-anchor="middle" style="font-size:12px">Proposal store</text><text class="cap" x="505" y="263" text-anchor="middle">pending diffs</text>
  <path class="edge" d="M390,292 V322" marker-end="url(#mc-ah)"/>
  <rect class="layer" x="290" y="324" width="200" height="22" rx="6"/><text class="cap" x="390" y="339" text-anchor="middle">Projects / git: written only on approval</text>
</svg>

The engine is written in **Rust**, chosen for a small, fast, single-binary footprint you can stand up on your own box without dragging in a runtime and a dependency tree. Three pieces do the work. The **plugin host** discovers capabilities from disk and serves them at runtime, so the cockpit can gain new abilities without a rebuild - the system is extensible by dropping something in, not by recompiling it. The **proposal store** holds every agent-authored change as a pending diff that does nothing until a human acts on it; it is, in a sense, the physical embodiment of the "propose, don't apply" rule. And the **token model** means wiring up a new project or a new agent is a matter of issuing a scoped credential, not reconfiguring the whole system - one identity works across every project you run.

## The cockpit itself

Sitting on top of the engine is the surface where the human half of the loop actually happens - a **React + TypeScript** web app that gathers everything into one place to look at.

<div class="mc-cards">
  <article><h4>A docked board</h4><p>Projects, agent chat, and pending proposals in one view, with replies rendered as GitHub-flavored Markdown so the conversation reads cleanly.</p></article>
  <article><h4>Propose, don't apply</h4><p>The agent's output is a reviewable diff, not a fait accompli - approval is always a deliberate human action, never a default.</p></article>
  <article><h4>Dynamic plugin host</h4><p>Capabilities are discovered from disk and served at runtime, so the cockpit extends without a rebuild or a redeploy.</p></article>
  <article><h4>One identity, many projects</h4><p>A single scoped token works across every project you run, so pointing an agent at something new is near-zero friction.</p></article>
</div>

## Where it fits

Bridge is built for the person who wants agent leverage without ceding control. That might be a solo developer running agents against a homelab, who wants the speed of automation but intends to personally see every change before it lands. It might be a small team that has decided, as a matter of policy, that no agent-authored change reaches their code without a human on the gate - and wants that guarantee enforced by the tool rather than by everyone's good intentions. And it might be anyone for whom the compute and the data simply have to stay on hardware they own, because the project is sensitive or the cloud is not an option; Bridge is self-hosted precisely so that nothing about running agents forces you off your own machine.

What ties those cases together is a refusal to accept the usual trade. The premise of the whole project is that you should not have to choose between an agent that is useful and an agent you can trust - that with the line drawn in the right place, you can have the reach of automation and the accountability of review at the same time.

<div class="mc-note"><b>The core idea:</b> give agents real reach into a project, but make "apply this change" a human-only verb - enforced by the interface, not by a prompt. You get the speed of automation and the accountability of review, instead of trading one away for the other.</div>

*Currently in beta.*
