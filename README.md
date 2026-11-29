# TokenWorks Skills

面向 DeepSeek Harness（含词元工坊）的技能集，移植自 [mattpocock/skills](https://github.com/mattpocock/skills)，并已按 DSH 的语义改写——**不是原样搬运**。

上游那套是给 Claude Code / Codex 写的：靠 `disable-model-invocation` 区分手动与自动触发、靠 `.claude/` 路径约定、靠 `Task tool` 派子代理。DSH 没有这些：触发与否几乎完全由 `description` 的措辞决定，子代理是 `subagent` / `subagent_fork`，工单与 spec 落在项目内文件而不是 GitHub issue。所以这里的每个技能都做了对应的改写，见「与上游的差异」。

## 技能

| 技能 | 用途 | 什么时候用 | 外部依赖 |
|---|---|---|---|
| `writing-for-agents` | 写/改 agent 要读的文档：SKILL.md、项目指令、被指针引用的参考文件 | 新建或修改技能、调 description、瘦身过长文档 | 无 |
| `grilling` | 开工前把决定性信息问清楚，再动手 | 新任务的目标、范围、完成标准至少缺一项 | 无 |
| `wait-what` | 把上一条没讲清的消息重讲一遍 | 用户说"没听懂""说人话""wait, what" | 无 |
| `tdd` | red-green 循环实现行为 | 要求 test-first、补测试、写实现前先立测试 gate | 无 |
| `diagnosing-bugs` | 缺陷与性能回退的诊断循环 | 难 bug、偶发失败、变慢，先造能变红的紧回路 | 无 |
| `code-review` | 两轴评审：Standards 与 Spec，各派一个子代理并行 | 评审分支、PR、未提交改动 | `subagent` |
| `to-spec` | 把对话里已谈定的结论固化成 spec | "写成 spec""把方案落下来" | 无 |
| `to-tickets` | 拆成带 blocking 关系的 tracer-bullet 工单 | "拆任务""拆成工单" | 无 |

## 安装

### 方式一：装进某个项目（推荐）

DSH 会自动发现项目根下的 `.dsh/skills/<name>/SKILL.md`：

```powershell
node scripts/install-skills.mjs <项目路径>
```

不带参数时，装到本仓库自己的 `.dsh/skills/`（该目录不入库，`.gitignore` 已排除）。

### 方式二：装成个人技能

在应用里打开 **设置 → 插件 → 技能 → 导入**，选择 `skills/<技能名>` 目录。一次导入一个技能。

## 校验

```powershell
node scripts/check-skills.mjs
```

检查 frontmatter 只有 `name` + `description`、`name` 与目录名一致、description 不含主观触发措辞、全文没有 Claude Code 残留、正文引用的相对路径真实存在。CI 跑同一个脚本，所以本地通过就等于提交能过。

## 触发回归

`evals/triggers.md` 是一组"该触发 / 不该触发"的句子。改任何技能的 description 之后，按那份清单逐条判断一遍——尤其是 `grilling`，它的触发条件是整个仓库里最容易写宽的。

## 与上游的差异

- **触发机制**：DSH 的 frontmatter 只认 `name` 和 `description`，手动/自动触发的区分全部编码进 description 措辞。
- **`grill-me` → `grilling`**：不沿用原名（避免与内置技能撞名），触发条件从"请求明显模糊"改为"决定性信息缺失且不可自行查证"，并显式列出不进入澄清的请求类型。
- **不冻结动作**：澄清类技能只约束顺序（先问清再动手），不禁止读写文件——误触发的代价应当是多问几句，而不是整个任务停摆。
- **子代理**：`Task tool` 改为 `subagent` / `subagent_fork`。
- **工单与 spec**：上游写入 GitHub issue，这里默认写 `.dsh/specs/` 与 `.dsh/tickets/NNN-slug.md`，blocking 关系用显式列表表达。
- **删除**：`agents/openai.yaml`、`disable-model-invocation`、`claude --bg`、斜杠命令语法、`.claude-plugin/` 等 Claude Code 与 Codex 专属内容。

## 许可

本仓库以 MIT 发布。衍生自 [mattpocock/skills](https://github.com/mattpocock/skills)（MIT，© 2026 Matt Pocock），上游版权与许可声明见 [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)。
