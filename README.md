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

三种方式，按省事程度排。

### 方式一：把安装交给 agent（推荐）

把下面整段粘到 agent 会话的第一条消息里即可，它会直接把 8 个技能装成项目技能。

```text
任务：把 tokenworks-skills 仓库里的 8 个 DeepSeek Harness 技能，安装到当前项目。

【来源】
仓库地址：https://github.com/wenkai-zhao/tokenworks-skills
优先用 git clone；没有 git 或访问不了远端时，改用 browser 工具逐个读取：
https://raw.githubusercontent.com/wenkai-zhao/tokenworks-skills/main/skills/<name>/SKILL.md

要装的 8 个技能（一个都不能少）：
writing-for-agents, grilling, wait-what, tdd, diagnosing-bugs, code-review, to-spec, to-tickets

【写到哪】
<项目根>/.dsh/skills/<name>/SKILL.md
DSH 会自动发现项目技能，不需要任何界面操作。每个技能目前都只有一个 SKILL.md，所以每个目录只写这一个文件。
不要写 $DSH_HOME，不要改应用安装目录，不要动 .dsh/skills 以外的配置。

【逐个校验】
每写完一个就校验：frontmatter 只有 name 和 description 两个键；name 与目录名完全一致；正文非空。
任何一个不合格就停下来报告，不要"先装着以后再说"。

【完成后的报告】
列一张表：技能名 / 文件路径 / 字节数，然后告诉我"重开会话或重新加载后生效"。

【如果我想装成个人技能（所有项目共用）】
这种情况下你没法替我做——侧边栏「技能」→ 导入，每次只能选一个技能文件夹。
请把 8 个目录先落到本机（例如 clone 到某个位置），然后把这 8 条绝对路径逐行列给我，我自己去点。

【不要做】
- 不要修改技能正文或 description（想改先问我）
- 不要创建叫 grill-me 的技能
- 不要说"已生效"却没有实际确认 SKILL.md 存在于目标路径
```

### 方式二：自己跑安装脚本

```powershell
node scripts/install-skills.mjs <项目路径>
```

不带参数时，装到本仓库自己的 `.dsh/skills/`（该目录不入库，`.gitignore` 已排除）。

### 方式三：装成个人技能（所有项目共用）

侧边栏 **「技能」→ 导入**，选择 `skills/<技能名>` 目录。一次只能选一个技能文件夹，8 个技能需要选 8 次。

### 项目技能还是个人技能

| | 项目技能（方式一、二） | 个人技能（方式三） |
|---|---|---|
| 生效范围 | 只在当前项目 | 所有项目 |
| 目录 | `<项目>/.dsh/skills/` | 由 GUI 导入，存到应用自己的技能库 |
| 能否自动安装 | 可以，agent 能全自动完成 | 不行，必须逐个选文件夹 |
| 升级方式 | 重跑安装脚本或重新复制 | 删掉旧的再导入新的 |
| 适合 | 手上正在推进的项目 | 想长期带着的通用技能 |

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
