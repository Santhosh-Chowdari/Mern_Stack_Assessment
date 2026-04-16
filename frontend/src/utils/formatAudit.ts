import type { AuditRef } from '@/types/user';

export function formatByLine(label: string, user: AuditRef | null | undefined, dateIso: string | undefined) {
  if (!dateIso) return `${label}: —`;
  const who = user?.name ?? user?.email ?? 'System';
  const when = new Date(dateIso).toLocaleString();
  return `${label} ${who} on ${when}`;
}
