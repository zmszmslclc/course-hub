#!/usr/bin/env bash
# 回收指定作业的提交数据（PR 与版本声明）。
#
# 用法：
#   bash scripts/collect-submissions.sh <org> <assignment-id> > submissions-<id>.csv
#
# 输出列：repo,pr,title,state,createdAt,mergedAt,author,reviews,version
# 依赖：gh（已 gh auth login）、node（用于 CSV 转换，无需 jq）。
set -euo pipefail

if [[ $# -lt 2 ]]; then
  echo "用法：$0 <org> <assignment-id>" >&2
  exit 2
fi

ORG="$1"
AID="$2"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

command -v node >/dev/null 2>&1 || { echo "需要 node。" >&2; exit 1; }

echo "repo,pr,title,state,createdAt,mergedAt,author,reviews,version"

mapfile -t repos < <(
  gh repo list "$ORG" --limit 500 --json name,isPrivate \
    --jq '.[] | select(.isPrivate) | .name' \
    | grep -E "^${AID}-" || true
)

if [[ ${#repos[@]} -eq 0 ]]; then
  echo "未找到 ${ORG} 下以 ${AID}- 开头的私有仓。" >&2
  exit 1
fi

for repo in "${repos[@]}"; do
  gh pr list -R "${ORG}/${repo}" --state all --limit 100 \
    --json number,title,state,createdAt,mergedAt,author,reviews \
    | node "${HERE}/prs-to-csv.mjs" "$repo"
done
