import type { QueryValidation } from '../types/weather';

export function validateQuery(raw: string): QueryValidation {
  const query = raw.trim();
  if (!query) return { ok: false, reason: 'empty' };
  if (query.length < 2) return { ok: false, reason: 'too-short' };
  if (query.length > 100) return { ok: false, reason: 'too-long' };
  return { ok: true, query };
}
