# Claude Adapter — Technical-language

@AGENTS.md

> Всё общее для любого ИИ — правила курса, приложение, инфраструктура, открытые баги — в `AGENTS.md` (подключён строкой выше). Здесь только то, что есть лишь у Claude Code.

## Только для Claude Code

- Хуки context-mode — `.claude/settings.json`, `.claude/hooks/`.
- Субагенты `@reviewer`, `@repo-auditor` — `.claude/agents/`. Другой ИИ читает эти файлы как обычные инструкции и делает проход сам.
- Мерж через `mcp__github__merge_pull_request` запрещён (правило ручного мержа — в `AGENTS.md`).
