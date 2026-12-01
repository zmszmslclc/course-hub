#!/usr/bin/env node
/**
 * 把 gh pr list --json 的输出转成 CSV 行。
 * 用法：gh pr list ... --json ... | node scripts/prs-to-csv.mjs <repo>
 */
const repo = process.argv[2] || "";

let input = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => { input += chunk; });
process.stdin.on("end", () => {
  let rows = [];
  try {
    rows = JSON.parse(input || "[]");
  } catch (err) {
    console.error(`无法解析 gh 输出：${err.message}`);
    process.exit(1);
  }

  const cell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  for (const pr of rows) {
    const match = /^\[([^\]]+)\]/.exec(pr.title || "");
    const version = match ? match[1] : "";
    const line = [
      repo,
      pr.number,
      pr.title,
      pr.state,
      pr.createdAt,
      pr.mergedAt || "",
      pr.author?.login || "",
      (pr.reviews || []).length,
      version
    ].map(cell).join(",");
    console.log(line);
  }
});
