#!/usr/bin/env node
/**
 * 生成提交入口的门禁哈希。
 *
 * 用法：
 *   read -rsp '口令: ' SUBMIT_PASSWORD; export SUBMIT_PASSWORD
 *   node scripts/make-gate-hash.mjs            # 打印 JSON
 *   node scripts/make-gate-hash.mjs --write    # 写入 docs/data/gate.json
 *   unset SUBMIT_PASSWORD
 *
 * 明文只从环境变量读取，不写入文件、不打印。
 */
import { pbkdf2Sync, randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const gatePath = resolve(here, "../docs/data/gate.json");
const iterations = 310000;

const password = process.env.SUBMIT_PASSWORD;
if (!password) {
  console.error("缺少环境变量 SUBMIT_PASSWORD。请用 read -rsp 读入后 export，不要写在命令行历史里。");
  process.exit(1);
}
if (password.length < 8) {
  console.error("口令至少 8 位；建议 12 位以上。");
  process.exit(1);
}
if (password.length < 12) {
  console.warn("提示：口令少于 12 位，建议加长。");
}

let previous = {};
try {
  previous = JSON.parse(readFileSync(gatePath, "utf8"));
} catch (err) {
  previous = {};
}

const salt = randomBytes(16);
const hash = pbkdf2Sync(password, salt, iterations, 32, "sha256").toString("base64");
const gateVersion = Number(previous.gateVersion || 0) + 1;

const gate = {
  enabled: true,
  configured: true,
  algo: "PBKDF2-SHA256",
  salt: salt.toString("base64"),
  iterations,
  hash,
  gateVersion,
  message: "提交入口已开放"
};

if (process.argv.includes("--write")) {
  writeFileSync(gatePath, JSON.stringify(gate, null, 2) + "\n", "utf8");
  console.error(`已写入 ${gatePath}`);
} else {
  console.log(JSON.stringify(gate, null, 2));
}

console.error(`gateVersion=${gateVersion} 指纹=${hash.slice(0, 8)}`);
