---
title: "MCD - Agent Cockpit"
desc: "A self-hosted board for working with AI agents on your own compute, where every change an agent makes is a proposal a human approves."
period: "2026 - Present"
tags: ["Agents", "Rust", "Self-Hosted"]
stack: [typescript, git]
featured: true
order: 14
---

MCD is a self-hosted cockpit for working with AI agents on infrastructure you control. Agents connect through a locked API and can read code and *propose* changes - but they can't approve anything, run arbitrary shell, or touch the filesystem directly. A human approves every change in the web app.

A docked board UI, project management, and a dynamic plugin host sit on top of a Rust engine, so you get real agent collaboration without handing over the keys. Currently in beta.
