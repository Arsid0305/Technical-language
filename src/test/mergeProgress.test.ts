import { describe, it, expect } from 'vitest'
import { mergeProgress } from '@/lib/mergeProgress'
import type { UserProgress, DayProgress } from '@/hooks/useProgress'

const day = (d: number, p: Partial<DayProgress> = {}): DayProgress => ({
  day: d, textCompleted: false, tasksCompleted: false, extraPracticeCompleted: false,
  consolidationCompleted: false, mistakes: [], ...p,
})

describe('mergeProgress', () => {
  it('не откатывает урок из базы к локальному уроку 1', () => {
    const remote: UserProgress = { currentDay: 8, days: { 8: day(8) }, recognizedActions: [], glossary: { a: { translation: 'А' } } }
    const local: UserProgress = { currentDay: 1, days: { 1: day(1, { textCompleted: true }) }, recognizedActions: ['x'], glossary: {} }
    const m = mergeProgress(remote, local)
    expect(m.currentDay).toBe(8)
    expect(m.days[1].textCompleted).toBe(true)
    expect(m.days[8]).toBeDefined()
    expect(m.glossary.a.translation).toBe('А')
    expect(m.recognizedActions).toEqual(['x'])
  })

  it('сохраняет правки дня, сделанные во время сбоя, без дублей ошибок', () => {
    const mk = { day: 8, taskId: 't', question: 'q', userAnswer: 'u', correctAnswer: 'c', explanationRu: '', timestamp: 1 }
    const mk2 = { ...mk, taskId: 't2', timestamp: 2 }
    const remote: UserProgress = { currentDay: 8, days: { 8: day(8, { mistakes: [mk] }) }, recognizedActions: [], glossary: {} }
    const local: UserProgress = { currentDay: 8, days: { 8: day(8, { tasksCompleted: true, mistakes: [mk, mk2] }) }, recognizedActions: [], glossary: {} }
    const m = mergeProgress(remote, local)
    expect(m.days[8].tasksCompleted).toBe(true)
    expect(m.days[8].mistakes).toHaveLength(2)
  })
})
