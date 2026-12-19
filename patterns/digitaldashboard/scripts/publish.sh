#!/usr/bin/env bash
set -euo pipefail

remote="${1:?Expected a Git remote URL}"
source_branch="${2:?Expected a source branch}"
bundle="${3:?Expected the built dashboard bundle}"

case "$source_branch" in
  development) channel=dev ;;
  uat) channel=uat ;;
  main) channel=prod ;;
  *) printf 'Unsupported dashboard source branch: %s\n' "$source_branch" >&2; exit 1 ;;
esac
if [[ ! -s "$bundle" ]]; then
  printf 'Dashboard bundle not found or empty: %s\n' "$bundle" >&2
  exit 1
fi

filename="digitaldashboard.$channel.min.js"
target=refs/heads/demo
publish_dir="$(mktemp -d)"
trap 'rm -rf -- "$publish_dir"' EXIT

git -C "$publish_dir" init --quiet --initial-branch=demo
if git ls-remote --exit-code --heads "$remote" "$target" >/dev/null; then
  git -C "$publish_dir" fetch --quiet --depth 1 "$remote" "$target"
  git -C "$publish_dir" reset --quiet FETCH_HEAD

  # Retain earlier channel bundles in the index, but remove the old standalone site.
  git -C "$publish_dir" rm -r --quiet --cached --ignore-unmatch -- . \
    ':(top,exclude,literal)digitaldashboard.dev.min.js' \
    ':(top,exclude,literal)digitaldashboard.uat.min.js' \
    ':(top,exclude,literal)digitaldashboard.prod.min.js'
else
  status=$?
  if [[ "$status" -ne 2 ]]; then
    printf 'Unable to check the demo branch.\n' >&2
    exit "$status"
  fi
fi

cp -- "$bundle" "$publish_dir/$filename"
git -C "$publish_dir" add -- "$filename"
if git -C "$publish_dir" diff --cached --quiet; then
  printf '%s is unchanged; nothing to publish.\n' "$filename"
  exit 0
fi

git -C "$publish_dir" -c user.name='github-actions[bot]' \
  -c user.email='41898282+github-actions[bot]@users.noreply.github.com' \
  commit --quiet -m "dashboard: publish $filename from ${GITHUB_SHA:-$source_branch}"
git -C "$publish_dir" push "$remote" "HEAD:$target"
