# Hoang Gia Portfolio

Personal portfolio of Nguyen To Hoang Gia (AI & Data Engineer — MLOps & Data
Platforms). Cinematic Next.js site with Remotion compositions, GSAP motion and
a WebGL data-flow hero.

Production: https://hoang-gia-portfolio-de5e.vercel.app

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Remotion (`@remotion/player`) for animated compositions
- GSAP + Lenis for motion/scroll, React Three Fiber for the 3D hero

## Local development

Requires Node.js 22.x.

```bash
npm ci
npm run dev        # http://localhost:3000
```

Scripts:

| Command             | What it does                  |
| ------------------- | ----------------------------- |
| `npm run dev`       | Dev server                    |
| `npm run build`     | Production build              |
| `npm run start`     | Serve the production build    |
| `npm run lint`      | ESLint                        |
| `npm run typecheck` | TypeScript check (`tsc`)      |

## Environment variables

None are required today. If one is added later: list its name in
`.env.example`, put the real value in Vercel Project Settings >
Environment Variables (Production/Preview as needed) and in `.env.local`
for local dev. `.env*` files are gitignored except `.env.example`.
Never commit a key or token.

## CI/CD: GitHub -> Vercel

- `main` is the production branch. Merging to `main` auto-deploys production
  on Vercel (project `hoang-gia-portfolio-de5e`, connected in
  Vercel Project Settings > Git).
- Work on a feature/`develop` branch, open a Pull Request to `main`:
  GitHub Actions CI (`.github/workflows/ci.yml`) runs install, lint,
  typecheck and build, and Vercel posts a Preview deployment URL on the PR.
- Merge only when CI is green and the preview looks right. No manual
  `vercel deploy`, no tokens in code or CI: Vercel's Git integration holds
  the credentials.
- Branch protection on `main` should require the CI check and a PR before
  merging.
