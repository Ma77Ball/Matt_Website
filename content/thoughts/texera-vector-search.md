---
title: "Vector Search in Texera"
date: "2025-09-01"
tag: "Retrieval"
excerpt: "Bringing vector and embedding retrieval into Apache Texera's visual workflows, so semantic search is a first-class, no-code operator."
cover: 2
---

<style>
.vs-fig .track { fill: var(--card-bg); stroke: var(--border); stroke-width: 1.5; }
.vs-fig .op { fill: #7c4dff; }
.vs-fig .opq { fill: #12a5b4; }
.vs-fig .optxt { fill: #fff; font-family: var(--font-mono); font-size: 14px; font-weight: 600; }
.vs-fig .cap { fill: var(--muted); font-family: var(--font-sans, sans-serif); font-size: 12px; }
.vs-fig .edge { stroke: var(--muted); stroke-width: 1.8; fill: none; }
.vs-fig .ah { fill: var(--muted); }
.vs-fig .dot { fill: var(--muted); opacity: 0.55; }
.vs-fig .dotn { fill: #7c4dff; }
.vs-fig .q { fill: #12a5b4; }
.vs-fig .ring { fill: none; stroke: #12a5b4; stroke-width: 1.5; stroke-dasharray: 4 4; }
.vs-fig .axis { stroke: var(--border); stroke-width: 1.2; }
.vs-fig .note { fill: var(--muted); font-family: var(--font-mono); font-size: 11px; }

.vs-pull { margin: 2.4rem 0; padding: 4px 0 4px 22px; border-left: 3px solid #7c4dff; font-size: 1.35rem; line-height: 1.5; color: var(--heading); font-weight: 600; }

.vs-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 16px; margin: 2.2rem 0; }
.vs-grid article { border: 1px solid var(--border); border-left: 3px solid #7c4dff; border-radius: 10px; padding: 16px 18px; background: var(--card-bg); }
.vs-grid h4 { margin: 0 0 6px; color: var(--heading); font-size: 1.02rem; }
.vs-grid p { margin: 0; color: var(--muted); font-size: 0.95rem; line-height: 1.6; }

.vs-note { margin: 2.6rem 0 1rem; padding: 22px 24px; border-radius: 14px; border-left: 4px solid #7c4dff; background: var(--tag-band-bg); font-size: 1.08rem; line-height: 1.75; }
.vs-note b { color: var(--heading); }
</style>

Five years ago, "search" in most products meant keyword matching: the system looked for the words you typed and ranked documents by how often and how prominently those exact words appeared. It worked, but it was brittle in a very specific way - it had no idea that *"car"* and *"automobile"* mean the same thing, or that a question about *"lowering my energy bill"* should surface a document titled *"reducing household electricity costs."* Matching strings is not the same as matching meaning.

Semantic search closed that gap, and in the span of a few years it went from a research curiosity to a default building block. It underpins modern document search, recommendation, deduplication, and - most visibly - the retrieval half of retrieval-augmented generation, where a language model is grounded in the documents a vector search pulls back. If you have used almost any AI product recently, a semantic search ran somewhere underneath it.

And yet, for all how common the *idea* has become, actually standing one up is still a real engineering project. You need to break your documents into sensible pieces, run each piece through an embedding model, store the resulting vectors in a specialized index, tune that index so lookups are fast enough, and wire a query path through all of it. None of those steps is exotic anymore, but together they are a pipeline - and pipelines are exactly the thing that domain experts, the people with the actual questions, are not in a position to build.

That gap is what my Ph.D. work on **Apache Texera** goes after. Texera is a system for building data-science and AI workflows visually, by dragging operators onto a canvas and connecting them, instead of writing code. Its mission is to put advanced techniques into the hands of people who are experts in their domain but not in software engineering - scientists, analysts, journalists. So the question I kept coming back to was simple: if Texera can make clustering, classification, and large-scale transformation into things you assemble on a canvas, why should semantic search be the exception that forces people back into Python?

<div class="vs-pull">The barrier to semantic search was never the idea. It's the assembly - and assembly is exactly what a visual workflow system is supposed to remove.</div>

## The hidden complexity, step by step

It's worth being concrete about what "just add semantic search" actually entails, because the difficulty is easy to underestimate when the concept is so intuitive. A working pipeline has four stages, and each one hides a decision that can quietly wreck the results if you get it wrong.

**Chunking.** You rarely embed a whole document at once - a fifty-page report compressed into a single vector loses all of its detail. Instead you split it into chunks: paragraphs, sections, or fixed-size windows of text. But chunk too small and each piece lacks the context to mean anything; chunk too large and a single vector blurs several distinct ideas together. The right chunking strategy depends on the data, and it materially changes retrieval quality.

**Embedding.** Each chunk is run through an embedding model that turns text into a vector - a list of numbers positioning that text in a high-dimensional space. This is the step that makes search "semantic," and the choice of model matters: different models produce different vector spaces, with different notions of what counts as "similar," and they have to be used consistently across both the documents and the queries.

**Indexing.** Thousands or millions of vectors can't be searched by brute force on every query. They go into a vector index that uses approximate-nearest-neighbor structures to find close vectors quickly, trading a little exactness for a large speedup. That index has its own parameters, and tuning them is a trade-off between speed, memory, and recall.

**Querying.** Finally, a query is embedded with the *same* model and compared against the index to pull back the nearest chunks. Those results then feed whatever comes next - a model, a ranking step, a human reading them.

Any one of these is a short paragraph to describe and a meaningful chunk of work to get right. Stacked together, they are a small platform - and that platform is precisely what sits between a researcher and the semantic search they want.

## Retrieval as an operator

The design goal, then, was to take that entire pipeline - **chunk → embed → index → query** - and expose it as first-class operators on the same canvas people already use for the rest of their analysis. An analyst builds a semantic search the way they build any other Texera workflow: drop the operators, connect them, run it. The complexity doesn't vanish, but it moves - from something each user re-implements in code to something the platform provides and maintains.

<svg class="fig vs-fig" viewBox="0 0 780 150" role="img" aria-label="Retrieval pipeline: chunk, embed, index, then query">
  <defs>
    <marker id="vs-ah" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path class="ah" d="M0,0 L7,3 L0,6 z"/></marker>
  </defs>
  <path class="edge" d="M160,55 H190" marker-end="url(#vs-ah)"/>
  <path class="edge" d="M330,55 H360" marker-end="url(#vs-ah)"/>
  <path class="edge" d="M500,55 H530" marker-end="url(#vs-ah)"/>
  <rect class="op" x="40" y="30" width="120" height="50" rx="10"/><text class="optxt" x="100" y="60" text-anchor="middle">Chunk</text>
  <rect class="op" x="210" y="30" width="120" height="50" rx="10"/><text class="optxt" x="270" y="60" text-anchor="middle">Embed</text>
  <rect class="op" x="380" y="30" width="120" height="50" rx="10"/><text class="optxt" x="440" y="60" text-anchor="middle">Index</text>
  <rect class="opq" x="550" y="30" width="120" height="50" rx="10"/><text class="optxt" x="610" y="60" text-anchor="middle">Query</text>
  <text x="100" y="105" text-anchor="middle" class="cap">split documents</text>
  <text x="270" y="105" text-anchor="middle" class="cap">text → vectors</text>
  <text x="440" y="105" text-anchor="middle" class="cap">into a vector store</text>
  <text x="610" y="105" text-anchor="middle" class="cap">nearest-neighbor lookup</text>
</svg>

There's a deliberate engineering decision underneath this, too: the operators don't reinvent the vector store. They sit on top of established, battle-tested backends, so the heavy lifting - the index structures, the concurrency, the persistence - is proven infrastructure rather than something new and fragile. The operator is a thin, friendly layer; the thing doing the work beneath it is boring and reliable, which is exactly what you want.

## What the index is actually doing

To understand why this is powerful - and why it is more than a keyword search with extra steps - it helps to picture what the embedding step produces. Each chunk becomes a point in a high-dimensional space, arranged so that *meaning*, not spelling, decides distance. Passages about the same idea land near each other even when they share no words; passages that use the same words in different senses can land far apart.

A query is embedded into that same space and becomes a point too. Retrieval is then just a geometric question - "which document points are nearest this query point?" - answered quickly by the approximate index. The diagram below shows the intuition: the query lands in a neighborhood, and its nearest neighbors are the chunks most likely to answer it.

<svg class="fig vs-fig" viewBox="0 0 780 260" role="img" aria-label="Embedding space: a query vector and its nearest neighbors">
  <line class="axis" x1="60" y1="220" x2="720" y2="220"/>
  <line class="axis" x1="60" y1="40" x2="60" y2="220"/>
  <text x="730" y="224" class="note">dim 1</text>
  <text x="60" y="34" text-anchor="middle" class="note">dim 2</text>
  <circle class="dot" cx="150" cy="80" r="6"/><circle class="dot" cx="210" cy="150" r="6"/>
  <circle class="dot" cx="640" cy="70" r="6"/><circle class="dot" cx="600" cy="180" r="6"/>
  <circle class="dot" cx="330" cy="60" r="6"/><circle class="dot" cx="690" cy="140" r="6"/>
  <circle class="ring" cx="430" cy="130" r="74"/>
  <circle class="dotn" cx="400" cy="110" r="6.5"/><circle class="dotn" cx="470" cy="120" r="6.5"/>
  <circle class="dotn" cx="430" cy="185" r="6.5"/><circle class="dotn" cx="485" cy="165" r="6.5"/>
  <circle class="q" cx="430" cy="130" r="9"/>
  <text x="430" y="110" text-anchor="middle" class="note">query</text>
  <text x="560" y="245" class="note">purple = retrieved neighbors · grey = the rest of the corpus</text>
</svg>

This is also why the "approximate" in approximate-nearest-neighbor matters. Checking the query against every point in a large corpus is accurate but slow; the index instead organizes the space so it can skip most of it and still almost always find the true nearest neighbors. That trade-off - a sliver of recall for a large gain in speed - is the single most important knob in a vector-search system, and exposing it sensibly through an operator (rather than burying it in code) is part of what makes the technique usable by a non-engineer.

## Choosing a backend

Because the right vector store depends on what else the workflow is doing, the operator supports more than one. Two mature options cover the large majority of cases, and the choice between them is really a choice about where the vectors should *live*.

| | pgvector | Elasticsearch |
| --- | --- | --- |
| Lives in | PostgreSQL, as an extension | A dedicated search engine |
| Best when | Vectors sit beside relational data you already query in SQL | You want hybrid keyword + vector search at scale |
| Query style | SQL, joined against your own tables | Rich full-text scoring combined with vector similarity |
| Operational cost | One database you probably already run | A search cluster to stand up and operate |
| Natural fit | Analytical workflows already rooted in a database | Large document collections and search-heavy products |

pgvector is the pragmatic default when your data already lives in Postgres - the vectors become just another column, searchable with SQL alongside everything else, no new system to run. Elasticsearch earns its keep when you need to blend classic keyword relevance with semantic similarity, or when the corpus is large enough that a purpose-built search engine pays for its operational weight. Exposing both behind one operator means the analyst picks a backend from a dropdown instead of rebuilding their pipeline around a particular vendor's SDK.

## Who this is for, and why it matters

The people who benefit most from this are exactly the ones least able to build it themselves today.

<div class="vs-grid">
  <article><h4>Researchers</h4><p>Build a literature- or document-retrieval pipeline over their own corpus - clinical notes, legal filings, a field's papers - without standing up a retrieval stack or recruiting a platform team.</p></article>
  <article><h4>Analysts</h4><p>Use semantic similarity as a step inside a larger workflow: deduplicating near-identical records, clustering by meaning, or routing documents - not as a separate project.</p></article>
  <article><h4>RAG builders</h4><p>Assemble retrieval-augmented analysis visually, feeding retrieved context straight into a downstream model or summarization operator on the same canvas.</p></article>
</div>

This fits Texera's broader "AI for science" mission precisely because it collapses a capability that normally demands a small engineering team down to a few operators a single domain expert can wire up on a laptop. The researcher who understands the questions stops having to borrow an engineer to ask them.

<div class="vs-note"><b>The idea:</b> semantic search shouldn't require a retrieval stack and a backend engineer standing behind every analyst. Make the whole pipeline - chunk, embed, index, query - a set of operators on the canvas, and the people with the questions can finally build the search themselves.</div>

Part of [Apache Texera](https://github.com/apache/texera).
