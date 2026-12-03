@AGENTS.md

## Claude 专有：不要用内置的工作树机制

工作树的创建、核对与回收按 [peach-worktree](.claude/skills/peach-worktree/SKILL.md) 执行。
桌面端建好工作树（含兄弟仓库的）后，立即用 `request_directory` 把目录加进会话，侧栏才能打开其中文件。
