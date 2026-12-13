#!/usr/bin/env bash
# Wait for Vercel to deploy a commit, then smoke-test production.
# Usage: scripts/vercel-status.sh [sha]   (SMOKE=0: a preview; wait only, no smoke test)
#
# For production it waits on the commit's Production deployment, not just
# the commit's status: a commit pushed to a branch first is built as a
# preview, and that preview's green status would otherwise pass for a
# production deploy that hasn't happened yet.
set -euo pipefail

sha="$(git rev-parse "${1:-HEAD}")"
repo="$(gh repo view --json nameWithOwner -q .nameWithOwner)"
site="${SITE_URL:-https://markbabatunde.com}"
environment="Production"
[ "${SMOKE:-1}" = "0" ] && environment="Preview"
deadline=$((SECONDS + 600))

echo "Waiting for the $environment deployment of ${sha:0:7} ($repo)…"
while :; do
  id="$(gh api "repos/$repo/deployments?sha=$sha&environment=$environment" -q '.[0].id // empty' 2>/dev/null || true)"
  if [ -n "$id" ]; then
    status="$(gh api "repos/$repo/deployments/$id/statuses" -q '.[0] | "\(.state) \(.environment_url // .target_url)"' 2>/dev/null || true)"
    state="${status%% *}"
    case "$state" in
      success) echo "Vercel: READY  ${status#* }"; break ;;
      failure|error) echo "Vercel: FAILED  ${status#* }" >&2; exit 1 ;;
    esac
  fi
  [ "$SECONDS" -ge "$deadline" ] && { echo "Timed out (deployment: ${id:-not created yet}, state: ${state:-none})" >&2; exit 1; }
  sleep 10
done

[ "$environment" = "Preview" ] && exit 0

fail=0
for path in / /writing /projects /books /music /photos /activity /opengraph-image; do
  code="$(curl -s -o /dev/null -w '%{http_code}' -L --max-time 20 "$site$path")"
  printf '%s %s\n' "$code" "$site$path"
  [ "$code" = "200" ] || fail=1
done
exit "$fail"
