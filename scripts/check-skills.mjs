#!/usr/bin/env node
// 校验 skills/ 下每个技能的格式与内容红线。
// 零依赖，node >= 18。退出码非 0 表示存在问题。
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const skillsDir = join(root, "skills");

const ALLOWED_KEYS = new Set(["name", "description"]);
const NAME_RE = /^[a-z0-9][a-z0-9-]*$/;
const NAME_MAX = 64;
const DESC_MAX = 700;

// Claude Code / Codex 专属残留，出现在正文里就说明改写没做干净
const FORBIDDEN = [
  "disable-model-invocation",
  "policy.allow_implicit_invocation",
  "openai.yaml",
  "Task tool",
  ".claude/",
  "claude --bg",
  "claude -p",
  "subagent_type",
];

// description 里的主观触发措辞：内置 grill-me 误触发的根因
const SUBJECTIVE = ["明显模糊", "需求不清楚", "不清楚要什么", "说不清楚要什么"];

// 明确不收录的技能名（与内置技能撞名，或判定为与 DSH 机制重复）
const BANNED_NAMES = ["grill-me", "implement", "implement-spec", "wayfinder", "chief-of-staff", "ask-matt"];

const errors = [];
const warnings = [];
const fail = (file, msg) => errors.push(`${file}: ${msg}`);
const warn = (file, msg) => warnings.push(`${file}: ${msg}`);

function parseFrontmatter(text) {
  const m = text.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) return null;
  const body = m[1];
  const fields = new Map();
  for (const raw of body.split(/\r?\n/)) {
    if (!raw.trim()) continue;
    const kv = raw.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) {
      return { error: `frontmatter 行格式无法解析: ${JSON.stringify(raw.slice(0, 40))}` };
    }
    fields.set(kv[1], kv[2]);
  }
  return { fields, body: text.slice(m[0].length) };
}

function checkSkill(name, dir) {
  const rel = `skills/${name}/SKILL.md`;
  const file = join(dir, "SKILL.md");
  if (!NAME_RE.test(name)) fail(rel, `目录名必须是小写字母数字连字符，实际为 ${JSON.stringify(name)}`);
  if (name.length > NAME_MAX) fail(rel, `目录名超过 ${NAME_MAX} 字符`);
  if (BANNED_NAMES.includes(name)) fail(rel, `该技能名已判定不收录（撞名或与 DSH 机制重复）`);

  const text = readFileSync(file, "utf8");
  if (text.charCodeAt(0) === 0xfeff) fail(rel, "文件以 BOM 开头");

  const parsed = parseFrontmatter(text);
  if (!parsed) return fail(rel, "缺少以 --- 包围的 frontmatter");
  if (parsed.error) return fail(rel, parsed.error);

  const { fields, body } = parsed;
  for (const key of fields.keys()) {
    if (!ALLOWED_KEYS.has(key)) fail(rel, `frontmatter 出现不允许的键 ${key}（只允许 name 与 description）`);
  }
  const fmName = (fields.get("name") ?? "").trim();
  const desc = (fields.get("description") ?? "").trim();
  if (!fmName) fail(rel, "缺少 name");
  if (!desc) fail(rel, "缺少 description");
  if (fmName && fmName !== name) fail(rel, `name（${fmName}）与目录名（${name}）不一致`);
  if (desc.length > DESC_MAX) warn(rel, `description 长度 ${desc.length}，超过建议上限 ${DESC_MAX}`);

  const lower = desc.toLowerCase();
  for (const phrase of SUBJECTIVE) {
    if (desc.includes(phrase)) fail(rel, `description 含主观触发措辞「${phrase}」，请改成可检验的条件`);
  }
  if (!body.trim()) fail(rel, "正文为空");

  const all = text.toLowerCase();
  for (const needle of FORBIDDEN) {
    if (all.includes(needle.toLowerCase())) fail(rel, `含 Claude Code / Codex 残留「${needle}」`);
  }
  if (/\/grill-me\b/.test(text)) warn(rel, "引用了 /grill-me，DSH 里应写技能名 grilling");

  // 相对链接必须真实存在（跳过外链与锚点）
  for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    const target = m[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const clean = target.split("#")[0];
    if (!clean) continue;
    if (!existsSync(resolve(dir, clean))) fail(rel, `引用的相对路径不存在：${target}`);
  }

  // 被反引号指名但未加链接的 references/ 文件也检查一遍
  for (const m of text.matchAll(/`((?:references|scripts|assets)\/[A-Za-z0-9._\-/]+)`/g)) {
    if (!existsSync(resolve(dir, m[1]))) fail(rel, `正文提到的文件不存在：${m[1]}`);
  }

  // 兜底：正文里不该再出现指向 Claude Code 宿主能力的斜杠命令写法
  if (/^\s*\/[a-z][a-z-]{2,}\s/m.test(body) && !/ask_user_question|subagent/.test(body)) {
    warn(rel, "正文出现类似斜杠命令的行，确认不是 Claude Code 语法");
  }
}

let count = 0;
if (!existsSync(skillsDir)) {
  console.error("未找到 skills/ 目录");
  process.exit(1);
}
for (const entry of readdirSync(skillsDir).sort()) {
  const dir = join(skillsDir, entry);
  if (!statSync(dir).isDirectory()) continue;
  const file = join(dir, "SKILL.md");
  if (!existsSync(file)) {
    fail(`skills/${entry}/`, "目录存在但缺少 SKILL.md");
    continue;
  }
  count += 1;
  checkSkill(entry, dir);
}

for (const line of warnings) console.warn(`警告  ${line}`);
for (const line of errors) console.error(`错误  ${line}`);
console.log(`\n检查 ${count} 个技能：${errors.length} 个错误，${warnings.length} 个警告`);
process.exit(errors.length ? 1 : 0);
