import { describe, it, expect, vi, afterEach } from 'vitest'
import { fetchLatestProgress } from '@/lib/progressService'

afterEach(() => vi.unstubAllGlobals())

describe('fetchLatestProgress', () => {
  it('бросает ошибку при сбое HTTP, а не возвращает null (иначе прогресс затрётся)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('down', { status: 503 })))
    await expect(fetchLatestProgress()).rejects.toThrow(/503/)
  })

  it('бросает ошибку при сбое сети', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Load failed')))
    await expect(fetchLatestProgress()).rejects.toThrow()
  })

  it('возвращает null, только если строки прогресса нет', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('[]', { status: 200 })))
    await expect(fetchLatestProgress()).resolves.toBeNull()
  })

  it('возвращает данные прогресса', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify([{ data: { currentDay: 8 } }]), { status: 200 }),
    ))
    await expect(fetchLatestProgress()).resolves.toEqual({ currentDay: 8 })
  })
})
