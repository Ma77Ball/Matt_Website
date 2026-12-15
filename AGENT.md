# AGENT.md — working on ma77ball.com

A guide for an AI agent (or any new contributor) editing this repo: what it is,
how the content model works, how the project diagrams are built, and the exact
files to touch for common changes. Read this before editing, and read the file
you're changing before you change it.

## What this is

A personal website for Matthew Ball, served at **https://ma77ball.com**. It's a
**Next.js 14 (App Router)** site in **TypeScript**, self-hosted on a homelab edge
box behind Cloudflare Tunnel + Traefik. Deploy is push-to-`main`: a GitHub
webhook hits `/__deploy` on the edge, which rebuilds the Docker image from this
repo (that deploy machinery lives on the server, not here — the repo only ships
the `Dockerfile`).

## Stack

- Next.js 14 (App Router, React 18, server components by default).
- `gray-matter` + `marked` to parse markdown content at build time.
- `framer-motion` and `react-rough-notation` for animation (scroll reveals, the
  hand-drawn underline, card tilt).
- Plain CSS in one file (`app/globals.css`) with CSS-variable theming (light +
  `html[data-theme="dark"]`). No CSS framework.

## Layout

```
app/
  layout.tsx            Root <html>, fonts, metadata, pre-paint dark-mode script.
  globals.css           ALL styling + the light/dark theme variables.
  (site)/               Route group sharing the header/footer layout.
    layout.tsx          SiteHeader + <main> + footer.
    page.tsx            Home. Hero + featured cards + Education + tools.
    content.tsx         Shared DATA (NAV, STATS, EDUCATION, TOOLS, SKILLS) and
                        presentational bits (Squiggle, ToolLogos, Socials, icons).
                        Universal module — NO node:fs here (it's imported by the
                        client SiteHeader), so it stays safe to bundle client-side.
    diagrams.tsx        One hand-drawn SVG per project, keyed by Thoughts slug,
                        + the DIAGRAMS registry and <ProjectDiagram slug=.../>.
    SiteHeader.tsx      "use client" nav + theme toggle.
    ThemeToggle.tsx     "use client" light/dark toggle (localStorage).
    Education.tsx       "use client" accordion.
    anim.tsx            "use client" Reveal / Cover / TiltCard / Annotate.
    code/
      page.tsx          /code: live GitHub repos + contribution stats + the 4
                        featured project cards.
      featured.tsx      FEATURED (the 4 slugs + gradient index) and FeaturedCard
                        (renders a card with the slug's diagram, links to Thoughts).
    thoughts/
      page.tsx          /thoughts: lists all posts as cards (with diagrams).
      posts.ts          node:fs loader: reads content/thoughts/*.md -> Post[].
      [slug]/page.tsx   /thoughts/<slug>: the full write-up page (canonical).
content/
  thoughts/*.md         The posts/projects. Each is a canonical page.
  thoughts/README.md    Frontmatter format for posts (ignored by the loader).
public/                 Static assets (logos, waves, resume.pdf, profile image).
reference/todo.md       Working notes. GIT-IGNORED — scratchpad, not shipped.
```

## Content model (important)

**Every project and post is a single markdown file in `content/thoughts/`.** That
file is the one canonical full page, served at `/thoughts/<slug>` (slug = file
name). `app/(site)/thoughts/posts.ts` reads them at build time.

The **`/code` page does not have its own project pages.** It shows four *featured*
cards (`app/(site)/code/featured.tsx` → `FEATURED`) that link to the same
`/thoughts/<slug>` pages. The homepage "What I'm up to" shows the same four.

So there is exactly one page per project (the Thoughts post); `/code` and the
homepage are just curated entry points into it.

### Post frontmatter (`content/thoughts/*.md`)

```markdown
---
title: "Name shown on the card and page"
date: "2026-11-01"      # ISO date; sorts newest first. "" shows "Coming soon".
tag: "Systems"          # short label on the card
excerpt: "One or two sentences for the card."
cover: 0                # 0 | 1 | 2 — gradient behind the diagram
draft: false            # optional; true hides it everywhere
---

Markdown body — becomes the full /thoughts/<slug> page.
```

Note: project dates in these posts are **approximate project timeframes**, not
real publish dates. Keep that in mind before citing them as exact.

### Styling the article body (per-page design)

The body is **default markdown** plus **raw HTML the author embeds directly in
the `.md`** — `marked` passes HTML (and a `<style>` block) through untouched, and
`[slug]/page.tsx` injects it via `dangerouslySetInnerHTML`. So each page is
designed individually in its own file, not by a shared "variant" class scheme
(there deliberately isn't one). Conventions that keep this sane:

- Put a `<style>` block at the top of the body; **scope every selector under a
  per-page prefix** (e.g. `.mc-`, `.ec-`, `.vs-`) so pages can't collide.
- Reference the site's CSS variables (`--card-bg`, `--border`, `--heading`,
  `--muted`, `--text`, `--font-mono`, `--tag-band-bg`) so blocks adapt to light
  **and** dark. Use literal hex only for a page's accent color.
- Inline SVG diagrams get `class="fig"` (globals.css makes `.post-body svg.fig`
  responsive); style their shapes via CSS classes in the scoped `<style>` so they
  theme correctly. Markdown tables are styled globally (`.post-body table`).
- Keep embedded HTML blocks separated from markdown by blank lines; markdown is
  **not** parsed inside a raw HTML block, so write full HTML there.
- Content rule: **no fabricated statistics.** Use real/public facts only; write
  qualitatively where no real number exists.

This is separate from the card/hero diagrams in `diagrams.tsx` (below), which
still drive the `/thoughts` list cards, `/code` cards, and the article's top hero
banner. The embedded HTML is only the article *body*.

## How to add a project / post

1. Create `content/thoughts/<slug>.md` with the frontmatter above and a body.
2. (Optional) give it a diagram — see below — by adding `<slug>` to `DIAGRAMS`.
3. (Optional) feature it on `/code` + home: add `{ slug: "<slug>", cover: N }`
   to `FEATURED` in `app/(site)/code/featured.tsx` (keep it to ~4).

That's it — the Thoughts list, the detail page, and the static params all pick it
up automatically.

## How the diagrams work (and how they were built)

Each project has a small hand-coded SVG "diagram" that reads as a tiny concept
illustration (MCD = agents → locked gate → proposal → human approval; Vector
Search = points in embedding space with a query + nearest neighbours; etc.).
They were chosen over stock photos because these are abstract systems/DB projects
(photos look generic), because stock imagery carries licensing baggage, and
because hand-drawn SVGs match the site's made-by-hand aesthetic and need no
hosting.

All of them live in **`app/(site)/diagrams.tsx`**, with shared conventions:

- **viewBox is always `0 0 400 200`** (a 2:1 box).
- Drawn in **white** (`#ffffff`) with translucent white fills, on top of a
  **gradient cover** (`.cover-0/1/2` in `globals.css`), so they read in both
  light and dark themes. Accents use the brand colours (`#FCBB45` gold,
  `#F24B4B` red).
- Each SVG uses `className="feat-svg"` (sizes to its container) and an
  `aria-label`. A shared `<Arrow>` helper draws the line+chevron connectors.
- The **`DIAGRAMS`** map at the bottom keys each component by its Thoughts slug.
- **`<ProjectDiagram slug=... />`** renders the match, or `null` if a slug has no
  diagram (that slug just shows the plain gradient).

Consumers:
- Thoughts cards (`thoughts/page.tsx`) overlay `<ProjectDiagram>` on the gradient
  cover, behind the corner labels (`.proj-diagram` in `globals.css`).
- `/code` featured cards (`featured.tsx`) render the diagram as the card cover.

### To add or change a diagram

1. Write a `function FooDiagram()` in `diagrams.tsx` returning an `<svg>` built
   with `{...svgProps("aria label")}` and the conventions above.
2. Add `"<slug>": FooDiagram` to `DIAGRAMS`.
3. Keep strokes white, fills translucent-white, accents the two brand colours,
   and everything inside the `400 x 200` box (corners are covered by card labels,
   so keep key shapes central — `.proj-diagram` adds padding to protect them).

## Styling notes

- Theme variables are at the top of `globals.css` (`:root` and
  `html[data-theme="dark"]`). Use `var(--text)`, `var(--muted)`, `var(--purple)`,
  `var(--card-bg)`, `var(--border)`, etc. — don't hard-code theme colours.
- The 5-colour chevron under headings is `<Squiggle/>`.
- Card grids: `.feat-grid` (featured) and `.tcards` (thoughts) are both
  3-column, dropping to 2 on tablets and 1 on phones.
- Gradient covers `.cover-0/1/2` are shared by both card types.

## Commands

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (also runs lint + typecheck)
npm run start    # serve the production build
```

**Environment gotcha:** on this machine the shell snapshot's `_load_nvm` can
segfault and flood/kill `next` subprocesses. If `npm run build` fails with
thousands of `_load_nvm: command not found` lines, run next directly with the
snapshot disabled:

```bash
BASH_ENV= NEXT_TELEMETRY_DISABLED=1 node_modules/.bin/next build
BASH_ENV= NEXT_TELEMETRY_DISABLED=1 node_modules/.bin/next dev
```

This is a local shell issue, not a code problem.

## Gotchas

- **Server vs client / `node:fs`.** `posts.ts` uses `node:fs` and must only be
  imported by server components. Don't import it (or anything importing it) into
  `content.tsx` or any `"use client"` file. Type-only imports are fine.
- **Lint: unescaped entities.** `next build` runs ESLint; apostrophes and dashes
  in JSX text must be escaped (`&apos;`, `&mdash;`) or the build fails.
- **`/code` has no `[slug]` route** anymore — project links go to `/thoughts/<slug>`.
- **`reference/todo.md` is git-ignored** (working notes; never shipped).
- **Live GitHub data** on `/code` only appears when `GITHUB_TOKEN` is set in the
  build env; otherwise the page falls back to the static `STATS` and repo blurbs.
- **Deploy = push to `main`.** There's no CI; the edge server rebuilds on the
  webhook. Don't push unless you mean to deploy.

## Commit conventions

Commit messages describe what the code IS and how it works (not a changelog of
actions), one continuous line per paragraph/bullet (no manual wrapping), and
carry **no AI/tool attribution** (a repo hook enforces `git commit -F FILE` and
rejects attribution trailers).
