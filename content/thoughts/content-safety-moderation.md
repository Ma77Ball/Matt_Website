---
title: "Content-Safety Moderation System"
date: "2024-05-01"
tag: "Trust & Safety"
excerpt: "A team-built moderation layer that blocks abusive content and interactions - user-to-user and user-to-agent - designed to drop into any application."
cover: 1
---

<style>
.cs-fig .box { fill: var(--card-bg); stroke: var(--border); stroke-width: 1.5; }
.cs-fig .layer { fill: #d13b7a; }
.cs-fig .app { fill: var(--card-bg); stroke: #d13b7a; stroke-width: 2; }
.cs-fig .wtxt { fill: #fff; font-family: var(--font-mono); font-size: 13px; font-weight: 600; }
.cs-fig .txt { fill: var(--heading); font-family: var(--font-mono); font-size: 12px; }
.cs-fig .cap { fill: var(--muted); font-family: var(--font-sans, sans-serif); font-size: 12px; }
.cs-fig .edge { stroke: var(--muted); stroke-width: 1.7; fill: none; }
.cs-fig .blocked { stroke: #f24b4b; stroke-width: 2; fill: none; }
.cs-fig .ah { fill: var(--muted); }
.cs-fig .ahx { fill: #f24b4b; }

.cs-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin: 2.2rem 0; }
.cs-grid article { border: 1px solid var(--border); border-top: 3px solid #d13b7a; border-radius: 10px; padding: 16px 18px; background: var(--card-bg); }
.cs-grid h4 { margin: 0 0 6px; color: var(--heading); font-size: 1.02rem; }
.cs-grid p { margin: 0; color: var(--muted); font-size: 0.95rem; line-height: 1.6; }

.cs-pull { margin: 2.4rem 0; padding: 4px 0 4px 22px; border-left: 3px solid #d13b7a; font-size: 1.35rem; line-height: 1.5; color: var(--heading); font-weight: 600; }

.cs-note { margin: 2.6rem 0 1rem; padding: 22px 24px; border-radius: 14px; border-left: 4px solid #d13b7a; background: var(--tag-band-bg); font-size: 1.08rem; line-height: 1.75; }
.cs-note b { color: var(--heading); }
</style>

Any application that lets people communicate inherits a trust-and-safety problem, whether or not its builders planned for one. The moment users can send each other messages, post content, or interact in a shared space, some of them will abuse it - and the product is now responsible for what happens on it. This is not an edge case to be handled later; it is a structural property of building anything social, and the history of the internet is in large part a history of teams learning that lesson the hard way, after launch.

What has changed recently is that the surface got bigger in a way most moderation thinking hasn't caught up to. AI agents have joined the conversation. They are no longer just features sitting off to the side; they are participants - users talk *to* them, and they talk back. That opens a whole new channel for harm: abusive or manipulative input aimed at an agent, and unsafe content coming back out of one. A moderation approach built entirely around person-to-person abuse now misses half of a modern application's attack surface.

Working as a team, we built a **content-moderation layer** designed to catch abusive content and harmful interactions across *both* of those channels, and - crucially - to drop in front of any application rather than being welded into one product. The two design commitments reinforce each other: because the threat spans multiple channels and multiple apps, the defense should be a reusable layer that sits in front of all of them, not bespoke logic rebuilt from scratch every time.

## Moderation as a layer, not an afterthought

The usual failure mode is that moderation gets bolted onto a product late, tangled into that product's specific data model and rules, and therefore impossible to lift out and reuse. Every new app starts the safety work over. We inverted that: the system sits *in front of* an application and screens content before it reaches another person or a downstream model. Because it is decoupled from any single product's internals, the same safeguard can protect many surfaces, and improving it improves all of them at once.

<svg class="fig cs-fig" viewBox="0 0 780 230" role="img" aria-label="A moderation layer sits between senders and the application, passing safe content and blocking abuse">
  <defs>
    <marker id="cs-ah" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path class="ah" d="M0,0 L7,3 L0,6 z"/></marker>
    <marker id="cs-ahx" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path class="ahx" d="M0,0 L7,3 L0,6 z"/></marker>
  </defs>
  <rect class="box" x="30" y="50" width="120" height="40" rx="8"/><text class="txt" x="90" y="75" text-anchor="middle">User</text>
  <rect class="box" x="30" y="140" width="120" height="40" rx="8"/><text class="txt" x="90" y="165" text-anchor="middle">Agent</text>
  <rect class="layer" x="300" y="80" width="130" height="70" rx="12"/><text class="wtxt" x="365" y="110" text-anchor="middle">Moderation</text><text class="wtxt" x="365" y="128" text-anchor="middle" style="font-size:11px">layer</text>
  <rect class="app" x="600" y="85" width="150" height="60" rx="12"/><text class="txt" x="675" y="112" text-anchor="middle">Application</text><text class="cap" x="675" y="130" text-anchor="middle">/ other users</text>
  <path class="edge" d="M150,72 Q230,72 300,105" marker-end="url(#cs-ah)"/>
  <path class="edge" d="M150,158 Q230,158 300,125" marker-end="url(#cs-ah)"/>
  <path class="edge" d="M430,105 H598" marker-end="url(#cs-ah)"/>
  <text x="500" y="98" text-anchor="middle" class="cap" style="fill:#1aa179">safe → passes</text>
  <path class="blocked" d="M430,135 q40,30 0,55" marker-end="url(#cs-ahx)"/>
  <text x="470" y="200" text-anchor="middle" class="cap" style="fill:#f24b4b">abusive → blocked</text>
</svg>

<div class="cs-pull">Safety shouldn't be reinvented for every app - and it shouldn't stop at human-to-human.</div>

## Two channels, because abuse has a new direction

The reason the layer screens more than one kind of interaction is that the threat genuinely has more than one shape now. Classic abuse is person-to-person: harassment, harmful content, hostile interactions between users. That problem is well understood and, in mature products, often handled. The newer and frequently unguarded problem is everything involving agents - and it runs in both directions. A user can direct abuse or manipulation *at* an agent (trying to coax it into unsafe behavior, for instance), and an agent can emit unsafe content *back* toward a user. A moderation layer that only watches the human-to-human channel is leaving the agent channels wide open.

| | User ↔ user | User ↔ agent |
| --- | --- | --- |
| Classic threat | Harassment and abusive content between people | n/a |
| New threat | n/a | Abuse aimed at an agent; unsafe generated output; manipulation |
| Why it's easy to miss | Well understood, often already handled | A newer surface, frequently left unguarded |
| What the layer does | Screens messages flowing between users | Screens what users send *to* agents and what agents send *back* |

## What the layer protects

Concretely, the layer stands guard on every edge where content moves between a sender and a recipient who deserves protection from it.

<div class="cs-grid">
  <article><h4>User → user</h4><p>Catch abusive content and harmful interactions between people before they ever land on the person they target.</p></article>
  <article><h4>User → agent</h4><p>Screen prompts aimed at agents, blocking abuse and manipulation at the door rather than inside the model.</p></article>
  <article><h4>Agent → user</h4><p>Screen generated output so an agent can't send unsafe content back downstream to a user.</p></article>
</div>

## Why it matters

Trust and safety is the invisible infrastructure that makes an interactive product usable at all - the thing nobody thanks you for when it works and everybody blames you for when it fails. As AI agents shift from features to participants, screening the agent channels matters as much as screening the human one, because that is increasingly where interaction - and therefore harm - actually happens. Treating moderation as a reusable layer rather than per-app glue is what lets that protection keep pace with a surface that keeps expanding.

<div class="cs-note"><b>The idea:</b> safety shouldn't be rebuilt from scratch for every application, and it shouldn't stop at human-to-human. A moderation layer that screens every channel - user-to-user and user-to-agent alike - can protect many products at once, and keep up as new channels for harm appear.</div>
