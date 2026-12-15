# Projects

Every `.md` file in this folder becomes a project on the **Code** page and gets
its own page at `/code/<file-name>`. To add one, copy an existing file, rename
it, and edit it. The file name is the URL, so `my-project.md` serves at
`/code/my-project`.

Frontmatter block between `---` lines:

```markdown
---
title: "Name shown on the card and page"
desc: "One line shown on the card."
period: "2025 - Present"      # optional; omit if unknown (nothing is shown)
tags: ["Tag One", "Tag Two"]  # small pills on the card and page
link: "https://github.com/..." # optional external link ("View on GitHub")
stack: [python, pytorch]       # optional; logo file names in /public/logos
featured: true                 # optional; show in the homepage highlights
grid: true                     # optional; show in the /code Projects grid (default true)
order: 10                      # optional; lower sorts first
---

Write the project write-up here in **markdown** - this becomes the body of the
detail page.
```

Notes:
- `stack` names must match a file in `public/logos/` (e.g. `python` -> `python.svg`).
- `featured: true` + a low `order` controls the four homepage cards.
- `grid: false` keeps a project off the /code grid (used for the two Apache
  repos, which already appear in the "Featured Open Source" section).
- `README.md` and any file starting with `_` are ignored.
