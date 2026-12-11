# ATS Resume Suite — Frontend

Next.js 16 / React 19 frontend for the ATS Resume Suite. It works in two modes:

- **Server mode**: talks to the FastAPI backend in `../backend` (see the root
  [README](../README.md) for the full setup).
- **Standalone mode**: the canonical engine in `src/lib/` (`domain.ts` +
  `standaloneEngine.ts`) runs the same audit/auto-fix pipeline entirely in the
  browser. This is the build published to GitHub Pages; it needs no backend.

The standalone engine and the Python backend are kept in semantic parity by the
shared conformance fixtures in `../shared/fixtures/ats_conformance.json`, which
both test suites enforce.

## Commands

```bash
pnpm install          # dependencies (lockfile is the source of truth)
pnpm dev              # dev server on :3000
pnpm test             # vitest (domain + cross-engine conformance)
pnpm typecheck        # tsc --noEmit
pnpm exec eslint src/lib/
pnpm build            # production build; GITHUB_PAGES=true emits the static export in out/
```

Requires Node 24+ (see `engines` in `package.json`) and pnpm 12.4.1
(`packageManager` in `package.json`).

> Note: this Next.js version carries breaking changes versus earlier majors.
> See `AGENTS.md` in this folder before changing framework-level code.
