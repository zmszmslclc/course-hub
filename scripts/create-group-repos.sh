#!/usr/bin/env bash
# 批量创建私有组仓并邀请组员。
#
# 用法：
#   bash scripts/create-group-repos.sh <org> <assignment-id> <groups-file> [--dry-run]
#
# groups-file 每行：组号 用户1,用户2,...
#   g01 alice,bob,carol
#   g02 dave,erin
#
# 依赖：gh（已 gh auth login），模板仓 <org>/template-group 已勾选 Template repository。
set -euo pipefail

if [[ $# -lt 3 ]]; then
  echo "用法：$0 <org> <assignment-id> <groups-file> [--dry-run]" >&2
  exit 2
fi

ORG="$1"
AID="$2"
GROUPS_FILE="$3"
DRY_RUN=0
[[ "${4:-}" == "--dry-run" ]] && DRY_RUN=1

if [[ ! -f "$GROUPS_FILE" ]]; then
  echo "组清单不存在：$GROUPS_FILE" >&2
  exit 1
fi

run() {
  if [[ $DRY_RUN -eq 1 ]]; then
    echo "[dry-run] $*"
  else
    "$@"
  fi
}

while IFS= read -r line || [[ -n "$line" ]]; do
  line="${line%%#*}"
  line="$(echo "$line" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
  [[ -z "$line" ]] && continue

  group="$(echo "$line" | awk '{print $1}')"
  users_raw="$(echo "$line" | cut -d' ' -f2-)"
  if [[ -z "$group" || -z "$users_raw" ]]; then
    echo "跳过格式不完整的行：$line" >&2
    continue
  fi

  repo="${AID}-${group}"
  full="${ORG}/${repo}"

  if gh repo view "$full" >/dev/null 2>&1; then
    echo "已存在，跳过创建：$full"
  else
    echo "创建私有组仓：$full"
    run gh repo create "$full" --private --template "${ORG}/template-group"
  fi

  IFS=',' read -r -a users <<< "$users_raw"
  for user in "${users[@]}"; do
    user="$(echo "$user" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
    [[ -z "$user" ]] && continue
    echo "  邀请 $user（push）"
    run gh api -X PUT "repos/${full}/collaborators/${user}" -f permission=push >/dev/null
  done
done < "$GROUPS_FILE"

echo "完成。"
