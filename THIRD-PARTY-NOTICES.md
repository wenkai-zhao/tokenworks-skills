# 第三方来源与许可

本仓库的技能改写自 **mattpocock/skills**（<https://github.com/mattpocock/skills>，commit `bbadaa6`），
原作品以 MIT 许可发布，版权归 Matt Pocock 所有。下列文件包含该作品的实质性部分（经改写）。

## 逐技能来源

| 本仓库路径 | 上游路径 | 改写程度 |
|---|---|---|
| `skills/writing-for-agents/` | `skills/productivity/writing-for-agents/` | 合并上游 `SKILL-MECHANICS.md` 的相关内容，删除 Claude Code 触发机制说明 |
| `skills/grilling/` | `skills/productivity/grilling/` | 重写触发条件与正文约束，补入 DSH 的 `ask_user_question` 用法与子代理说明 |
| `skills/wait-what/` | `skills/productivity/wait-what/` | 改写为 DSH 技能格式，删除斜杠命令语法 |
| `skills/tdd/` | `skills/engineering/tdd/` | 改写为 DSH 技能格式，删除 `Task tool` 与 `.claude/` 约定 |
| `skills/diagnosing-bugs/` | `skills/engineering/diagnosing-bugs/` | 同上 |
| `skills/code-review/` | `skills/engineering/code-review/` | 子代理改为 `subagent` / `subagent_fork` |
| `skills/to-spec/` | `skills/engineering/to-spec/` | 载体从 GitHub issue 改为 `.dsh/specs/` |
| `skills/to-tickets/` | `skills/engineering/to-tickets/` | 载体从 issue tracker 改为 `.dsh/tickets/`，blocking 用显式列表 |

## 上游许可全文

```
MIT License

Copyright (c) 2026 Matt Pocock

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 说明

- 上游技能的名称、结构与大部分方法论归属 Matt Pocock；本仓库的改动是自己重写的措辞与 DSH 适配层，同样以 MIT 发布。
- 若上游后续更新，合并前请对照上表的"改写程度"一列，避免把 Claude Code 专属机制重新引回。
