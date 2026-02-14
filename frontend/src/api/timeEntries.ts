import type { TimeEntry, CreateTimeEntryDto } from '@/types/TimeEntry';

const BASE = '/time-entries';

export async function fetchEntries(weekStart: string): Promise<TimeEntry[]> {
  const res = await fetch(`${BASE}?weekStart=${weekStart}`);
  return res.json();
}

export async function createEntry(dto: CreateTimeEntryDto): Promise<TimeEntry> {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dto),
  });
  return res.json();
}

export async function updateEntry(
  id: string,
  dto: Partial<CreateTimeEntryDto>,
): Promise<TimeEntry> {
  const res = await fetch(`${BASE}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dto),
  });
  return res.json();
}

export async function deleteEntry(id: string): Promise<void> {
  await fetch(`${BASE}/${id}`, { method: 'DELETE' });
}
