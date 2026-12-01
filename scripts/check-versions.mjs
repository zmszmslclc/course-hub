#!/usr/bin/env node
/**
 * 校验作业目录、assignments.json、versions.json 三者一致。
 * 用法：node scripts/check-versions.mjs
 */
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const errors = [];
const warnings = [];

function readJson(rel) {
  const path = resolve(root, rel);
  if (!existsSync(path)) {
    errors.push(`缺少文件：${rel}`);
    return null;
  }
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (err) {
    errors.push(`${rel} 不是合法 JSON：${err.message}`);
    return null;
  }
}

const assignments = readJson("docs/data/assignments.json");
const versions = readJson("docs/data/versions.json");

const REQUIRED_DOCS = [
  "requirements.md",
  "document-requirements.md",
  "rubric.md",
  "submission.md",
  "changelog.md"
];

if (assignments) {
  if (!Array.isArray(assignments) || assignments.length === 0) {
    errors.push("assignments.json 应为非空数组");
  } else {
    const ids = new Set();
    for (const item of assignments) {
      if (!item.id) {
        errors.push("assignments.json 中存在缺少 id 的条目");
        continue;
      }
      if (ids.has(item.id)) errors.push(`作业 id 重复：${item.id}`);
      ids.add(item.id);

      const dir = resolve(root, "assignments", item.id);
      if (!existsSync(dir)) {
        errors.push(`缺少作业目录：assignments/${item.id}`);
        continue;
      }
      for (const doc of REQUIRED_DOCS) {
        if (!existsSync(resolve(dir, doc))) {
          errors.push(`assignments/${item.id}/${doc} 不存在`);
        }
      }
      if (!item.latest) {
        errors.push(`作业 ${item.id} 缺少 latest`);
      } else if (!item.latest.startsWith(`${item.id}-v`)) {
        errors.push(`作业 ${item.id} 的 latest（${item.latest}）应以 ${item.id}-v 开头`);
      }
    }
  }
}

if (versions && Array.isArray(versions.assignments)) {
  const seenTags = new Set();
  for (const entry of versions.assignments) {
    if (!entry.id) {
      errors.push("versions.json 中存在缺少 id 的条目");
      continue;
    }
    if (assignments && !assignments.some((a) => a.id === entry.id)) {
      errors.push(`versions.json 的 ${entry.id} 在 assignments.json 中不存在`);
    }
    const list = entry.versions || [];
    if (!list.length) warnings.push(`${entry.id} 没有版本记录`);
    if (entry.latest && !list.some((v) => v.tag === entry.latest)) {
      errors.push(`${entry.id} 的 latest（${entry.latest}）不在版本列表`);
    }
    for (const v of list) {
      if (!v.tag) {
        errors.push(`${entry.id} 存在缺少 tag 的版本`);
        continue;
      }
      if (!/^[a-z0-9]+-v\d+$/.test(v.tag)) {
        errors.push(`版本 tag 格式不符：${v.tag}（应为 <id>-v<n>）`);
      }
      if (seenTags.has(v.tag)) errors.push(`版本 tag 重复：${v.tag}`);
      seenTags.add(v.tag);
    }
  }
} else if (versions) {
  errors.push("versions.json 缺少 assignments 数组");
}

for (const w of warnings) console.warn(`警告：${w}`);

if (errors.length) {
  console.error("校验失败：");
  for (const e of errors) console.error(` - ${e}`);
  process.exit(1);
}

console.log(`校验通过：${assignments.length} 个作业，版本清单一致。`);
