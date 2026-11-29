# Changelog

本文件记录技能的增删与行为变化，不记录措辞微调。

## [1.0.0] - 2026-11-29

### 新增

- `writing-for-agents`：面向 agent 的文档写作准则（context pointer、信息层级、完成判据、leading word、no-op 修剪）。
- `grilling`：开工前的需求澄清，按轮次推进设计树。
- `wait-what`：消息没讲清时重讲一遍。
- `tdd`：red-green 循环。
- `diagnosing-bugs`：先造能变红的紧回路，再定位再修。
- `code-review`：Standards 与 Spec 两轴并行评审。
- `to-spec`：把对话结论固化成 `.dsh/specs/` 下的 spec。
- `to-tickets`：拆成带 blocking 关系的 `.dsh/tickets/NNN-slug.md`。

### 说明

- 全部技能改写自 mattpocock/skills（MIT），已移除 Claude Code / Codex 专属机制。
- `grilling` 替换内置 `grill-me`：不沿用原名，触发条件改为可检验的信息缺失判据。
