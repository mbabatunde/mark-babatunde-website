---
name: commit-push
description: Stage, commit and push changes in this repo safely — picks the right files, keeps build churn and secrets out, type-checks first, writes the commit message, and pushes. Use when asked to commit, push, "save my work", "add and commit", or to get changes onto GitHub for this site.
---

# Commit and push

The repo is `mbabatunde/mark-babatunde-website`; `main` deploys to production on
push (see the `vercel-deploy` skill), so commits to `main` go live.

## 1. Look before staging

```bash
git status --short
git diff --stat
```

Read the diff of anything you did not write in this session before committing it.

## 2. Never commit these

| Path | Why |
|---|---|
| `package-lock.json` | Stray npm lockfile. Vercel installs from `pnpm-lock.yaml`. |
| `tsconfig.tsbuildinfo` | Build cache. |
| `next-env.d.ts` changes | `next build`/`next dev` rewrites it. Run `git checkout next-env.d.ts`. |
| `.env*` (except `.env.example`) | Secrets. Already ignored; never force-add. |
| `.claude/skills/design-taste-frontend/assets/` | 39MB, ignored, restored by `npx skills install`. |
| Anything between `// TEMP-FIXTURE-START` and `// TEMP-FIXTURE-END` | Local preview data. |

## 3. Pre-commit checks

```bash
git checkout next-env.d.ts 2>/dev/null
npx tsc --noEmit -p .
grep -rn "TEMP-FIXTURE" app lib components && echo "remove fixture first"
git diff --cached | grep -nE "(SECRET|PRIVATE_KEY|TOKEN|sk_live|BEGIN [A-Z ]*PRIVATE)" && echo "possible secret — stop"
```

If `package.json` changed, `pnpm-lock.yaml` must change with it
(`npx -y pnpm@10 install --frozen-lockfile` must pass), or the Vercel build fails.

## 4. Stage by name

Stage paths explicitly. Do not use `git add -A` or `git add .`:

```bash
git add app components lib public .claude/skills skills-lock.json   # whatever applies
git status --short   # confirm nothing unwanted is staged
```

## 5. Branch, then commit

- If the user asked for production / "merge to main", you may commit on a branch and
  fast-forward `main` afterwards. Otherwise, when on `main`, create a branch first:
  `git switch -c <short-topic>`.
- Message: a Conventional Commits subject, `type(scope): summary` (types: feat, fix, perf,
  refactor, style, docs, test, build, ci, chore; scope optional, e.g. `feat(home): …`,
  `fix(api): …`; `!` after the type for breaking changes), imperative, lower-case after the
  colon, 72 characters or fewer. Split unrelated changes into separate commits so each has
  one type. Then a blank line and a short body saying
  what changed and why. End with the attribution line from the current session's
  instructions (e.g. `Co-Authored-By: Claude ... <noreply@anthropic.com>`).
- Pass the message with a heredoc so quoting survives:

```bash
git commit -F - <<'MSG'
feat(home): summary line

Body.

Co-Authored-By: ...
MSG
```

## 6. Push

```bash
git push -u origin HEAD
```

To ship to production after the user asks to merge:

```bash
git switch main && git pull --ff-only && git merge --ff-only <branch> && git push origin main
```

Never force-push `main`. If `--ff-only` fails, stop and tell the user.

Then follow `vercel-deploy` to wait for the deployment and smoke-test it.
