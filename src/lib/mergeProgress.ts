import type { DayProgress, UserProgress } from '@/hooks/useProgress'

// Слияние прогресса из базы с правками, сделанными, пока база не отвечала.
// Ничего не теряем: отметки дня — «или», ошибки — объединение, текущий урок — больший.
// Используется только если пользователь что-то сделал до успешной загрузки (useProgress).
export function mergeProgress(remote: UserProgress, local: UserProgress): UserProgress {
  const days: Record<number, DayProgress> = { ...remote.days }
  for (const [key, l] of Object.entries(local.days)) {
    const k = Number(key)
    const r = days[k]
    if (!r) { days[k] = l; continue }
    const seen = new Set(r.mistakes.map((m) => `${m.taskId}|${m.timestamp}`))
    days[k] = {
      ...r,
      textCompleted: r.textCompleted || l.textCompleted,
      tasksCompleted: r.tasksCompleted || l.tasksCompleted,
      extraPracticeCompleted: r.extraPracticeCompleted || l.extraPracticeCompleted,
      consolidationCompleted: r.consolidationCompleted || l.consolidationCompleted,
      mistakes: [...r.mistakes, ...l.mistakes.filter((m) => !seen.has(`${m.taskId}|${m.timestamp}`))],
      completedAt: r.completedAt ?? l.completedAt,
    }
  }
  return {
    currentDay: Math.max(remote.currentDay, local.currentDay),
    days,
    recognizedActions: Array.from(new Set([...remote.recognizedActions, ...local.recognizedActions])),
    glossary: { ...local.glossary, ...remote.glossary },
  }
}
