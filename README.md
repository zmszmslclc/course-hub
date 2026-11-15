# Course Hub · 课程作业发布平台

> 发布项目要求、文档要求、评分标准与模板；学生凭全局口令进入提交入口；作业按版本迭代。

## 这是什么

- **公开发布层**：本仓 + GitHub Pages，任何人不登录即可阅读要求与模板。
- **私有提交层**：每组一个私有仓（由 `template-group` 生成），学生以分支 + PR 提交，教师审批合并。
- **版本层**：每次作业独立 tag（`a01-v1`、`a01-v2`…），要求与模板同版本绑定。

## 目录

```
docs/                  GitHub Pages 站点（首页、查看页、提交页、归档页）
assignments/<id>/      每份作业：要求、文档要求、评分、提交说明、版本差异
template-group/        私有组仓模板
versions/              历史版本快照（发布 v2 时把 v1 复制进来）
scripts/               门禁哈希、版本校验、建组仓、收作业
```

## 教师快速开始

```bash
# 本地预览（从 hub 根启动，打开 /docs/，这样作业文档路径与 Pages 一致）
cd hub
python -m http.server 8000
# 浏览器打开 http://localhost:8000/docs/

# 设置提交口令（明文只经环境变量）
read -rsp '口令: ' SUBMIT_PASSWORD; export SUBMIT_PASSWORD
node scripts/make-gate-hash.mjs --write
unset SUBMIT_PASSWORD
```

建仓、邀请、收作业见仓库外的手册（`04_gh自动化命令手册.md`）。

## 学生快速开始

1. 接受私有组仓邀请，`git clone`。
2. 从 `main` 开分支 `feat/<姓名>-<模块>`。
3. 完成后在 `SUBMISSION.md` 填写版本与分工，提 PR。
4. PR 标题格式：`[<版本>] <组号> <组名>`，例如 `[a01-v1] g01 智能小车`。
5. 组长审批、教师合并后，由教师打 `submit/<版本>` tag。

## 版本规则

- 新作业：新建 `assignments/<id>/`，登记 `docs/data/assignments.json` 与 `versions.json`，打 tag `<id>-v1`。
- 改版：先把旧版复制到 `versions/<id>-v1/`，在 `changelog.md` 写明差异，再打新 tag。
- 学生必须在 PR 标题与 `SUBMISSION.md` 双写版本号。

## 安全说明

**门户口令只控制提交入口的显示，不是保密手段。** 本仓内容公开；真正的访问控制是私有仓邀请、分支保护与教师合并。不要把学生名单、成绩、参考答案放进本仓。

## 许可

MIT（见 `LICENSE`）。模板可自由改造用于教学。
