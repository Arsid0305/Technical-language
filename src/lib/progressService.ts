const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string
const DB_SCHEMA = 'technical_language'

// Один ключ на все устройства — прогресс общий между телефоном и ноутбуком.
// Так задумано: у программы одна пользовательница, входа по логину нет.
// НЕ заменять на device_id — это уже делал аудит (PR #48) и разъехался прогресс:
// каждое устройство завело свою запись и открывало урок 1. Прецедент — CLAUDE.md, SEC-9.
const SYNC_KEY = 'user'

const baseHeaders = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  'Content-Type': 'application/json',
}

// null — только если строки прогресса в базе действительно нет.
// Ошибка HTTP или сети — исключение: вызывающий не должен считать, что прогресс пуст,
// иначе первое же действие затрёт общий прогресс (база спит / просыпается — OPS-2).
export async function fetchLatestProgress(): Promise<Record<string, unknown> | null> {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/progress?device_id=eq.${SYNC_KEY}&select=data`,
    { headers: { ...baseHeaders, 'Accept-Profile': DB_SCHEMA } }
  )
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`[progress] fetch failed: ${res.status} ${text}`)
  }
  const rows = await res.json()
  if (!Array.isArray(rows)) throw new Error('[progress] fetch: unexpected response')
  return rows[0]?.data ?? null
}

// Лимит тела keepalive-запроса в браузере — 64 КиБ; больше — fetch падает целиком.
const KEEPALIVE_MAX_BYTES = 60_000

export async function saveProgressToSupabase(
  data: Record<string, unknown>,
  opts: { onUnload?: boolean } = {}
): Promise<void> {
  const body = JSON.stringify({ device_id: SYNC_KEY, data, updated_at: new Date().toISOString() })
  // keepalive — только при закрытии вкладки и только если тело влезает в лимит
  const keepalive = !!opts.onUnload && new Blob([body]).size <= KEEPALIVE_MAX_BYTES
  const res = await fetch(`${SUPABASE_URL}/rest/v1/progress`, {
    method: 'POST',
    keepalive,
    headers: { ...baseHeaders, 'Content-Profile': DB_SCHEMA, Prefer: 'resolution=merge-duplicates' },
    body,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    console.error('[progress] save failed:', res.status, text)
  }
}
