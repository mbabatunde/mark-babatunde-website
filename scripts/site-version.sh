#!/usr/bin/env bash
# Unlisted versions of the site, each frozen at a commit and served at its own
# subdomain of markbabatunde.com. Nothing links to them and search engines are
# told not to index them (see next.config.mjs), but anyone with the address can
# open them.
#
#   scripts/site-version.sh create <label> [git-ref]   build <git-ref> (default HEAD) and
#                                                      publish it at <label>-<random>.markbabatunde.com
#        --exact                                       use <label> as-is, without the random suffix
#   scripts/site-version.sh list                       show every version and the deployment it serves
#   scripts/site-version.sh remove <subdomain>         take a version offline
#
# How it works: the commit is checked out into a temporary worktree and deployed
# with `vercel deploy --prod --skip-domain`. That builds a production deployment
# (production env vars, and outside Vercel's preview login wall) without moving
# markbabatunde.com to it. `vercel alias set` then points the subdomain at it.
# The domain uses Vercel DNS, so a new subdomain needs no DNS records.
#
# The repo is public, so version names are not recorded in it: `list` reads them
# back from Vercel.
set -euo pipefail

DOMAIN="markbabatunde.com"
ROOT="$(git rev-parse --show-toplevel)"

die() { echo "error: $*" >&2; exit 1; }
need() { command -v "$1" >/dev/null || die "$1 is not installed"; }

create() {
  local label="" ref="HEAD" exact=0
  for arg in "$@"; do
    case "$arg" in
      --exact) exact=1 ;;
      *) if [[ -z "$label" ]]; then label="$arg"; else ref="$arg"; fi ;;
    esac
  done
  [[ -n "$label" ]] || die "usage: create <label> [git-ref] [--exact]"
  [[ "$label" =~ ^[a-z0-9]([a-z0-9-]*[a-z0-9])?$ ]] || die "label must be lower-case letters, digits and dashes"
  [[ "$label" != "www" ]] || die "www is reserved"

  local sha
  sha="$(git -C "$ROOT" rev-parse --verify "$ref^{commit}")" || die "unknown git ref: $ref"

  local sub="$label"
  if [[ $exact -eq 0 ]]; then
    # Six random characters keep the address from being guessed from the label.
    sub="$label-$(python3 -c 'import secrets, string; print("".join(secrets.choice(string.ascii_lowercase + string.digits) for _ in range(6)))')"
  fi
  local host="$sub.$DOMAIN"
  (( ${#sub} <= 63 )) || die "subdomain is too long"

  # Global, so the EXIT trap can still see it after this function returns.
  TREE="$(mktemp -d)/site"
  local tree="$TREE"
  git -C "$ROOT" worktree add --detach "$tree" "$sha" >/dev/null 2>&1
  trap 'git -C "$ROOT" worktree remove --force "$TREE" >/dev/null 2>&1 || true' EXIT
  mkdir -p "$tree/.vercel"
  cp "$ROOT/.vercel/project.json" "$tree/.vercel/project.json"

  # Keep every version out of search engines, even one built from a commit
  # older than the X-Robots-Tag rule in next.config.mjs. This vercel.json lives
  # only in the temporary worktree; it is merged into one the commit may have.
  python3 - "$tree/vercel.json" <<'PY'
import json, os, sys
path = sys.argv[1]
config = json.load(open(path)) if os.path.exists(path) else {}
config.setdefault("headers", []).append(
    {"source": "/(.*)", "headers": [{"key": "X-Robots-Tag", "value": "noindex, nofollow"}]}
)
json.dump(config, open(path, "w"), indent=2)
PY

  echo "Building ${sha:0:7} ($(git -C "$ROOT" log -1 --format=%s "$sha"))…"
  local url
  local log
  log="$(mktemp)"
  # The CLI prints plain text in a terminal and JSON otherwise; take the first
  # deployment URL from either.
  (cd "$tree" && vercel deploy --prod --skip-domain --yes) >"$log" 2>&1 || { cat "$log" >&2; die "deploy failed"; }
  url="$(grep -oE 'https://[a-z0-9-]+\.vercel\.app' "$log" | head -1)"
  [[ -n "$url" ]] || { cat "$log" >&2; die "could not find the deployment URL"; }

  vercel alias set "$url" "$host" >/dev/null
  echo "Published: https://$host"
  echo "  commit:     $sha"
  echo "  deployment: $url"

  # Confirm it answers publicly and is kept out of search engines.
  local code robots
  code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 30 "https://$host/")"
  robots="$(curl -sI --max-time 30 "https://$host/" | tr -d '\r' | awk -F': ' 'tolower($1)=="x-robots-tag"{print $2}')"
  echo "  check:      HTTP $code, x-robots-tag: ${robots:-missing}"
  [[ "$code" == 200 ]] || echo "warning: the version did not answer 200" >&2
}

list() {
  vercel alias ls 2>/dev/null \
    | grep -E "\.$DOMAIN" \
    | grep -vE "(^|[[:space:]])(www\.)?$DOMAIN([[:space:]]|$)" \
    || echo "No versions yet."
}

remove() {
  local sub="${1:-}"
  [[ -n "$sub" ]] || die "usage: remove <subdomain>"
  sub="${sub%.$DOMAIN}"
  [[ "$sub" != "www" && -n "$sub" ]] || die "refusing to remove $sub"
  vercel alias rm "$sub.$DOMAIN" --yes
}

need git; need vercel; need curl; need python3
[[ -f "$ROOT/.vercel/project.json" ]] || die "not linked to Vercel; run 'vercel link' first"

cmd="${1:-}"; shift || true
case "$cmd" in
  create) create "$@" ;;
  list) list ;;
  remove) remove "$@" ;;
  *) sed -n '2,13p' "$0" | sed 's/^# \{0,1\}//'; exit 1 ;;
esac
