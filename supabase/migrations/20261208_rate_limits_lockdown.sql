-- Закрепляет в репо то, что уже сделано на проде (проверено 2026-12-08 запросом к pg_class/pg_proc):
-- RLS на public.rate_limits без политик (аноним не читает и не удаляет строки лимита),
-- функции лимита вызываются только сервисным ключом из Edge Functions.
-- Канон: llm_wiki/wiki/audit-universal.md §2 (прецедент Kino-app#81).
-- Идемпотентно: на проде ничего не меняет.

ALTER TABLE IF EXISTS public.rate_limits ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE f regprocedure;
BEGIN
  FOR f IN
    SELECT p.oid::regprocedure
    FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'check_rate_limit'
  LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon, authenticated', f);
  END LOOP;
END $$;
