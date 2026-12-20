# Provenance

Vendored 2026-12-20 by the maintainer's order: this set is part of
the project (AGENTS.md, section "The project's skill set"), not an
external extra. Licences were verified against each source
repository's own licence file at vendoring time, and each source is
pinned at its newest current revision.

| Skills | Source | Revision | Licence |
|---|---|---|---|
| shadcn | https://github.com/shadcn-ui/ui | b37b8de86abf8da35698ac8a0249118959330ed6 | MIT (LICENSE.shadcn-ui) |
| next, react, tailwindcss | https://github.com/hairyf/skills | ffa1f904012f48f5bdf34ebb692daa09c778d47f | MIT (LICENSE.hairyf-skills) |
| typescript-advanced-types, wcag-audit-patterns | https://github.com/wshobson/agents | ec7a90c03fcb6a453bf79e14de611b23d04c1c53 | MIT (LICENSE.wshobson-agents) |
| vitest | https://github.com/antfu/skills | 33347c73b1227a4e15ee653fc4d617ac2e820b86 | MIT (LICENSE.antfu-skills) |

Notes on what is deliberately not in this set:

- The canonical React skill (vercel-labs/agent-skills,
  `react-best-practices`) is excluded because its repository
  publishes no verifiable licence as of this date; it is the first
  candidate to re-vendor if it becomes licensed. The `react` skill
  above (generated from the official react.dev documentation)
  covers the React core in the meantime.
- `nextjs-app-router-patterns` (wshobson/agents) is excluded: it
  overlaps the `next` skill above, which is generated from the
  Next.js repository itself and tracks the Next 16 line this
  project runs. One Next.js voice, not two.
- `pnpm` (antfu/skills) is excluded: pnpm is this project's package
  manager, but only as a plain installer — no workspaces, catalogs
  or patches, which is what that skill teaches.
- `web-design-guidelines` (hairyf/skills) is excluded: its
  accessibility checklist overlaps `wcag-audit-patterns`, and
  interface design here is governed by the house system (Verdigrís),
  not by a generic guideline set.
- `vite`, `tauri` and `capacitor-expert` (the shell/build skills
  other fleet apps vendor) are excluded: ATS is a plain Next.js web
  app — Next provides the build, and there are no native shells.
- Python-side skills are out of scope for this set by the
  maintainer's scoping of the pass (Next.js + React + TS frontend);
  the FastAPI backend is governed by the Gauntlet and the
  mechanized rules in AGENTS.md.

Update by re-vendoring from upstream and bumping the revision here;
do not edit a vendored skill in place — local adaptations belong in
AGENTS.md or in a project-owned skill under a different name.
