---
name: vercel-deploy
description: Deploy markbabatunde.com to Vercel and confirm it is live — preflight checks, deploy by pushing (Git integration), wait for the Vercel build on the pushed commit, smoke-test production, and roll back if needed. Use when asked to deploy, ship, release, publish the site, check a deploy, or when a push to main needs verifying.
---

# Deploy to Vercel

## How deploys work here

Deploys are automated through Vercel's Git integration (project
`v0-personal-website-with-features`):

- push to `main` → **production** at https://markbabatunde.com
- push to any other branch → **preview** (protected; returns 302 to Vercel login)
- a failed build never replaces production; the last good deploy keeps serving

GitHub Actions (`.github/workflows/ci.yml`) also checks the lockfile, types and
`pnpm audit` on every push and PR.

So "deploy" means: pass the preflight, push the commit (see `commit-push`), then
wait for Vercel and verify. The local Vercel CLI is not linked (no `.vercel/`),
so don't use `vercel --prod` unless the user links it.

## 1. Preflight (before pushing)

```bash
npx -y pnpm@10 install --frozen-lockfile   # lockfile matches package.json
npx tsc --noEmit -p .
npx -y pnpm@10 build                        # uses .env.local
git checkout next-env.d.ts
npx -y pnpm@10 audit --prod
```

Fix failures before pushing. New env vars must be added in Vercel
(Project → Settings → Environment Variables, or `vercel env add` once linked);
`.env.local` is not uploaded.

## 2. Push

Production: fast-forward `main` and `git push origin main`, as described in `commit-push`.
Preview: push the branch.

## 3. Wait and verify

```bash
scripts/vercel-status.sh            # waits for the Vercel status on HEAD, then smoke-tests production
scripts/vercel-status.sh <sha>      # a specific commit
SMOKE=0 scripts/vercel-status.sh    # preview branch: wait only, skip the production smoke test
```

The script waits up to 10 minutes for the commit's Vercel deployment in the
right environment (`Production`, or `Preview` with `SMOKE=0`), read from
`gh api repos/:owner/:repo/deployments?sha=<sha>&environment=...`. It doesn't
rely on the commit's status alone: when a branch is pushed before `main`, the
same commit is built as a preview first. That preview's green status can show up
before the production deploy even exists.

- `success`: it fetches `/`, `/writing`, `/projects`, `/books`, `/music`,
  `/photos`, `/activity` and `/opengraph-image` on markbabatunde.com and fails
  on any non-200 response. Also confirm a change you expect is in the live HTML
  (`curl -s https://markbabatunde.com/ | grep "<new text>"`), since a 200
  alone doesn't prove the new build is serving.
- `failure` / `error`: it prints the Vercel URL. Open it (or ask the user)
  for build logs. Common causes are a lockfile mismatch, a missing env var, or a type error.

## 4. Roll back

If production is broken after a deploy:

1. Quickest fix: Vercel dashboard → Deployments → previous READY deploy → "Instant Rollback"
   (or `vercel rollback` once the CLI is linked).
2. Then fix forward with `git revert <sha>` and push `main`. Never force-push `main`.

## Report

Tell the user: the commit, the target (production or preview), the final Vercel state, the
smoke-test results, and the URL.
