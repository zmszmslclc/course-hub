# 组作业仓 · 模板

本仓是每组一个的私有作业仓模板。教师用 `gh repo create --template` 生成组仓，并邀请组员。

## 目录约定

```
.
├─ SUBMISSION.md          # 提交声明（版本、成员、分工、自检）
├─ src/                   # 代码
├─ report/                # 报告 PDF 与源文件
├─ data/                  # 原始数据 / 测试记录
├─ docs/                  # 设计说明（可选）
└─ README.md              # 本文件
```

## 协作流程

1. 不要直接推 `main`；从 `main` 开分支：`feat/<姓名>-<模块>`。
2. 完成一个可检查的单元就提 PR；PR 目标为 `main`。
3. PR 标题：`[<版本>] <组号> <组名>`，例如 `[a01-v1] g01 智能小车`。
4. 至少 1 人审批；组长合并；教师为管理员。
5. 合并前更新 `SUBMISSION.md` 的版本、分工与自检。
6. 冲突先在 PR/Issue 协商，协商不成报教师裁决。

## 分支保护（教师设置）

- `main`：Require a pull request before merging；Require approvals ≥ 1；Dismiss stale approvals。
- CODEOWNERS 指向教师/组长；必要时 Require review from Code Owners。
- 禁止 force push 与删除 `main`。

## 提交与评分

- 截止以 PR `createdAt` 为准。
- 教师合并后打 `submit/<版本>` tag 作为评分快照。
- 评分按 hub 仓 `assignments/<id>/rubric.md` 执行。
