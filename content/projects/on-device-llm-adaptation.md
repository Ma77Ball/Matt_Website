---
title: "Efficient On-Device LLM Adaptation"
desc: "Tooling for local LLM fine-tuning (SFT, LoRA) and knowledge distillation - cutting cloud-inference cost while preserving privacy."
period: "2025 - Present"
tags: ["LLMs", "LoRA / SFT", "Distillation"]
stack: [python, pytorch, huggingface]
order: 21
---

Sending data to the cloud for every fine-tune or inference is expensive and often a privacy non-starter. This work builds tooling for adapting LLMs locally with supervised fine-tuning, LoRA, and knowledge distillation.

The result is smaller, cheaper models that keep sensitive data on-device while retaining most of the capability of their larger teachers.
