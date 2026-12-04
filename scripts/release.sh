#!/usr/bin/env bash
# Releasing Linkx on this host (owner, 2026-12-03).
#
#   scripts/release.sh 1.2.0      the whole release in one command (below)
#   scripts/release.sh deploy     build the tagged commit and make it live
#   scripts/release.sh rollback   make the previous release live again
#   scripts/release.sh status     what is live, and the releases kept
#
# Each release is built into its own folder under linkx-releases/, and
# linkx (what the web server serves at /linkx/) is a link to the live one.
# Switching the link is instant: users never see a half-copied release, and
# going back takes a second, with no rebuild. The newest KEEP releases are
# kept; the live and the previous one are never removed.
#
# deploy refuses to run unless the repository is clean and HEAD carries a
# version tag (v1.2.3) equal to package.json's version, and unless
# `npm run check` passes. Run it from anywhere; it works in the repository root,
# which is also where linkx and linkx-releases/ live (both outside git).
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SITE_DIR="${LINKX_SITE_DIR:-$APP_DIR}"
RELEASES="$SITE_DIR/linkx-releases"
LIVE="$SITE_DIR/linkx"
HISTORY="$RELEASES/history.log"
KEEP="${LINKX_KEEP:-5}"
WEB_USER="${LINKX_WEB_USER:-www-data}"

say() { printf '%s\n' "$*"; }
fail() { printf 'release: %s\n' "$*" >&2; exit 1; }

live_name() { if [[ -L "$LIVE" ]]; then basename "$(readlink "$LIVE")"; fi; }

# Points linkx at a release folder in one step (a new link renamed over the old).
switch_to() {
  local name="$1"
  [[ -d "$RELEASES/$name" ]] || fail "no release named $name"
  ln -sfn "linkx-releases/$name" "$SITE_DIR/.linkx.next"
  mv -Tf "$SITE_DIR/.linkx.next" "$LIVE"
  printf '%s live %s\n' "$(date -Is)" "$name" >> "$HISTORY"
  say "Live: $name"
}

# The first run finds linkx as a plain folder (the release of 2026-12-03):
# it is kept as a release of its own and replaced by the link.
adopt_plain_folder() {
  if [[ -d "$LIVE" && ! -L "$LIVE" ]]; then
    local name="before-releases-$(date +%Y%m%d-%H%M%S)"
    mkdir -p "$RELEASES"
    sudo mv "$LIVE" "$RELEASES/$name"
    ln -sfn "linkx-releases/$name" "$LIVE"
    printf '%s live %s (adopted)\n' "$(date -Is)" "$name" >> "$HISTORY"
    say "Kept the existing folder as release $name."
  fi
}

prune() {
  local live previous
  live="$(live_name)"
  previous="$(previous_name)"
  # Newest first; keep KEEP of them, and never the live or the previous one.
  local name
  for name in $(release_list | tail -n "+$((KEEP + 1))"); do
    if [[ "$name" != "$live" && "$name" != "$previous" ]]; then
      sudo rm -rf "${RELEASES:?}/$name"
      say "Removed old release $name."
    fi
  done
}

# The release folders, newest first.
release_list() {
  [[ -d "$RELEASES" ]] || return 0
  ls -1t "$RELEASES" | grep -v '^history.log$' || true
}

# The release that was live before the current one (from the history).
previous_name() {
  local live
  live="$(live_name)"
  [[ -f "$HISTORY" ]] || return 0
  local name
  # The newest entry that is not the live release and still exists.
  for name in $(awk '$2 == "live" { print $3 }' "$HISTORY" | tac); do
    if [[ "$name" != "$live" && -d "$RELEASES/$name" ]]; then
      printf '%s' "$name"
      return 0
    fi
  done
  return 0
}

cmd_deploy() {
  cd "$APP_DIR"
  [[ -z "$(git status --porcelain)" ]] || fail "the repository has uncommitted changes; commit them first"
  local tag version
  tag="$(git describe --exact-match --tags HEAD 2>/dev/null || true)"
  version="$(node -p "require('./package.json').version")"
  [[ -n "$tag" ]] || fail "HEAD has no tag; tag the release first (git tag v$version)"
  [[ "$tag" == "v$version" ]] || fail "the tag $tag does not match package.json's version $version"
  [[ -f .env.production ]] || fail ".env.production is missing (copy .env.example and fill it in)"
  grep -q '^VITE_BASE_PATH=/linkx/' .env.production || fail ".env.production must set VITE_BASE_PATH=/linkx/"
  local name="$tag"
  [[ ! -e "$RELEASES/$name" ]] || fail "release $name already exists; a new release needs a new version"

  if [[ "${LINKX_CHECKED:-}" == "$tag" ]]; then
    say "Building $tag (checked already)…"
    npm run build
  else
    say "Checking $tag (lint, tests, theme, build)…"
    npm run check
  fi

  adopt_plain_folder
  mkdir -p "$RELEASES"
  cp -r dist "$RELEASES/$name"
  {
    printf 'version %s\n' "$version"
    printf 'commit %s\n' "$(git rev-parse --short HEAD)"
    printf 'built %s by %s\n' "$(date -Is)" "$(whoami)"
  } > "$RELEASES/$name/RELEASE"
  sudo chown -R "$WEB_USER:$WEB_USER" "$RELEASES/$name"
  switch_to "$name"
  prune
  say "Done. Check https://172.27.23.21/linkx/ from the parent app (release-procedure.md part 4)."
}

# The whole release from develop, in one command (owner, 2026-12-04):
# check -> version and changelog -> commit on develop -> main follows develop
# -> tag -> push -> build and switch -> back on develop. Nothing is committed
# or pushed unless the check passes first.
cmd_release() {
  local version="$1" tag="v$1" current today
  cd "$APP_DIR"
  [[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail "give the new version as 1.2.3"
  [[ "$(git branch --show-current)" == "develop" ]] || fail "switch to develop first (bottom left in VS Code)"
  [[ -z "$(git status --porcelain)" ]] || fail "there are uncommitted changes; commit and push them first"
  current="$(node -p "require('./package.json').version")"
  node -e "const [a,b]=['$current','$version'].map(v=>v.split('.').map(Number));process.exit(b[0]>a[0]||(b[0]===a[0]&&(b[1]>a[1]||(b[1]===a[1]&&b[2]>a[2])))?0:1)" \
    || fail "the new version $version must be higher than the current $current"
  git fetch -q origin
  [[ -z "$(git tag -l "$tag")" && -z "$(git ls-remote --tags origin "refs/tags/$tag")" ]] || fail "$tag exists already"
  [[ "$(git rev-list --count HEAD..origin/develop)" == "0" ]] || fail "GitHub has newer commits on develop; pull them first"
  git merge-base --is-ancestor origin/main HEAD || fail "main has commits that develop lacks; ask before releasing"
  grep -q '^## Unreleased' CHANGELOG.md || fail "CHANGELOG.md needs a '## Unreleased' section saying what changed"

  say "Checking develop before anything is committed (lint, tests, theme, build)…"
  npm run check

  today="$(date +%F)"
  npm version "$version" --no-git-tag-version >/dev/null
  sed -i "0,/^## Unreleased/s//## $tag ($today)/" CHANGELOG.md
  git commit -q -am "$tag: release"
  git checkout -q main
  git merge -q --ff-only develop
  git tag -a "$tag" -m "Linkx $tag"
  git push -q origin develop main "$tag"
  say "Committed, tagged and pushed $tag."
  LINKX_CHECKED="$tag" cmd_deploy
  git checkout -q develop
  say "Back on develop. Add a new '## Unreleased' section to CHANGELOG.md as you work."
}

cmd_rollback() {
  local previous
  previous="$(previous_name)"
  [[ -n "$previous" ]] || fail "no earlier release to go back to"
  say "Going back from $(live_name) to $previous…"
  switch_to "$previous"
}

cmd_status() {
  say "Live: $(live_name || true)"
  if [[ -d "$LIVE" && ! -L "$LIVE" ]]; then say "(linkx is still a plain folder: the first deploy turns it into a link)"; fi
  say "Previous: $(previous_name)"
  say "Releases kept (newest first):"
  local list
  list="$(release_list)"
  if [[ -n "$list" ]]; then sed 's/^/  /' <<< "$list"; else say "  none"; fi
}

case "${1:-}" in
  [0-9]*) cmd_release "$1" ;;
  deploy) cmd_deploy ;;
  rollback) cmd_rollback ;;
  status) cmd_status ;;
  *) say "Usage: scripts/release.sh <new version, e.g. 1.2.0> | rollback | status | deploy"; exit 2 ;;
esac
