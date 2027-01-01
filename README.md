# Technical Language

Курс технического английского: занятия в чате с ИИ (правила и файлы — `AGENTS.md`, `course/`) и веб-приложение для словаря и чтения.

Для ИИ: вход — `AGENTS.md`. Правила и состояние приложения — `docs/app.md`.

## Стек

- React + Vite + TypeScript
- Tailwind CSS + shadcn/ui
- react-router-dom, TanStack Query, react-hook-form, zod, recharts

## Разработка

```sh
npm ci
npm run dev
```

## Тесты

```sh
npm test
```

## Деплой

- Фронтенд: Vercel (автодеплой из ветки `main`)
- CI: GitHub Actions проверяет сборку и тесты на каждом PR из веток `claude/...` и `codex/...` в `main`. Мержит владелица вручную.
- Edge Functions: `deploy.yml` выкатывает их после мержа в `main`, если PR менял `supabase/functions/**`.
