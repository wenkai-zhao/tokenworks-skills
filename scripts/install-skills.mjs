#!/usr/bin/env node
// 把 skills/<name>/ 复制到 <目标项目>/.dsh/skills/<name>/。
// 不带参数时，装到本仓库自己的 .dsh/skills/（该目录已被 .gitignore 排除）。
import { readdirSync, statSync, existsSync, mkdirSync, cpSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const skillsDir = join(repoRoot, "skills");
const targetRoot = resolve(process.argv[2] ?? repoRoot);
const destRoot = join(targetRoot, ".dsh", "skills");

if (!existsSync(skillsDir)) {
  console.error(`未找到 ${skillsDir}`);
  process.exit(1);
}
if (!existsSync(targetRoot)) {
  console.error(`目标路径不存在：${targetRoot}`);
  process.exit(1);
}

mkdirSync(destRoot, { recursive: true });

let copied = 0;
for (const name of readdirSync(skillsDir).sort()) {
  const src = join(skillsDir, name);
  if (!statSync(src).isDirectory()) continue;
  if (!existsSync(join(src, "SKILL.md"))) {
    console.warn(`跳过 ${name}：缺少 SKILL.md`);
    continue;
  }
  const dest = join(destRoot, name);
  cpSync(src, dest, { recursive: true, force: true });
  console.log(`  ${name}`);
  copied += 1;
}

console.log(`\n已复制 ${copied} 个技能到 ${relative(process.cwd(), destRoot) || destRoot}`);
console.log(`重启会话或重新加载后生效；若目标项目已打开，重新发现技能可能需要重开会话。`);
