---
name: release
description: Ship the current work to production in one go — commit what's on the branch, fast-forward main, push, wait for the Vercel production deploy and smoke-test markbabatunde.com. Use for /release, or when asked to "merge to main, commit and push, and deploy", "ship it", "release", or "put this live".
---

# Release

One command for the whole path to production. It runs the two skills that own
each half, in order, and stops at the first failure:

1. `commit-push` (`.claude/skills/commit-push/SKILL.md`): commit and push.
2. `vercel-deploy` (`.claude/skills/vercel-deploy/SKILL.md`): wait and verify.

Read both before starting. Their rules (files never to commit, conventional
commit messages, no force-push, roll back on a bad deploy) all apply here.
This skill adds only the order and the hand-off between them.

## Steps

### 1. Look

```bash
git status --short
git branch --show-current
git fetch -q origin && git log --oneline main..origin/main
```

- Anything on `origin/main` that isn't on `main` locally: pull it first
  (`git switch main && git pull --ff-only && git switch -`) and rebase or merge
  the branch onto it before going on. If that conflicts, stop and ask.
- On `main` with uncommitted work: make a branch first
  (`git switch -c <short-topic>`), as `commit-push` says.

### 2. Preflight

All must pass before anything is committed:

```bash
git checkout next-env.d.ts 2>/dev/null
npx -y pnpm@10 install --frozen-lockfile
npx tsc --noEmit -p .
npx -y pnpm@10 build
git checkout next-env.d.ts 2>/dev/null
npx -y pnpm@10 audit --prod
```

If `tsc` reports errors only under `.next/types` for routes that no longer
exist, the generated types are stale: `rm -rf .next/types` and run it again.

### 3. Commit

Follow `commit-push` steps 2 to 5: stage by name, never the stray files it
lists, one conventional-commit type per commit, split unrelated work into
separate commits, attribution line last. Read the diff of any file you didn't
write in this session before committing it.

### 4. Merge and push

```bash
git push -u origin HEAD
git switch main && git pull --ff-only && git merge --ff-only <branch> && git push origin main
```

If `--ff-only` fails, stop and tell the user. Never force-push `main`.

### 5. Deploy and verify

Pushing `main` is the deploy (Vercel's Git integration). Then:

```bash
scripts/vercel-status.sh "$(git rev-parse --short HEAD)"
```

It waits for the Production deployment of that commit and smoke-tests every
public page. Then confirm something from this release is in the live HTML
(`curl -s https://markbabatunde.com/<page> | grep "<new text>"`), since a 200
alone doesn't prove the new build is serving.

On `failure` / `error`, or a broken live page, follow the roll-back steps in
`vercel-deploy`.

## Report

In a few lines: the commits (hash and subject), the branch merged, the Vercel
state for the commit, the smoke-test result, what you confirmed live, and
anything skipped or left uncommitted (and why).
