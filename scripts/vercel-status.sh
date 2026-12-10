#!/usr/bin/env bash
# Wait for Vercel's GitHub status on a commit, then smoke-test production.
# Usage: scripts/vercel-status.sh [sha]   (SMOKE=0 to skip the smoke test)
set -euo pipefail

sha="${1:-$(git rev-parse HEAD)}"
repo="$(gh repo view --json nameWithOwner -q .nameWithOwner)"
site="${SITE_URL:-https://markbabatunde.com}"
deadline=$((SECONDS + 600))

echo "Waiting for Vercel on ${sha:0:7} ($repo)…"
while :; do
  status="$(gh api "repos/$repo/commits/$sha/statuses" \
    -q '[.[] | select(.context == "Vercel")][0] | "\(.state) \(.target_url)"' 2>/dev/null || true)"
  state="${status%% *}"
  case "$state" in
    success) echo "Vercel: READY  ${status#* }"; break ;;
    failure|error) echo "Vercel: FAILED  ${status#* }" >&2; exit 1 ;;
    *) [ "$SECONDS" -ge "$deadline" ] && { echo "Timed out (state: ${state:-none})" >&2; exit 1; }
       sleep 10 ;;
  esac
done

[ "${SMOKE:-1}" = "0" ] && exit 0

fail=0
for path in / /blog /projects /music /photos /opengraph-image; do
  code="$(curl -s -o /dev/null -w '%{http_code}' -L --max-time 20 "$site$path")"
  printf '%s %s\n' "$code" "$site$path"
  [ "$code" = "200" ] || fail=1
done
exit "$fail"
