import { normalizeTitle } from '../tasks/model';
import type { Task } from '../tasks/model';

export type Mode = 'studio' | 'minimal';
type Stored = { version: 1; tasks: Task[]; mode: Mode };
type ReadResult = { data: Stored; issue: 'corrupt' | 'unavailable' | 'unsupported' | null };
export const storageKey = 'daylist.workspace';
const defaults = (): Stored => ({ version: 1, tasks: [], mode: 'studio' });

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isTask(value: unknown): value is Task {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.title === 'string' &&
    normalizeTitle(value.title) === value.title &&
    typeof value.completed === 'boolean' &&
    typeof value.createdAt === 'number' &&
    Number.isInteger(value.createdAt) &&
    Number.isFinite(new Date(value.createdAt).getTime())
  );
}

export function readWorkspace(storage: () => Pick<Storage, 'getItem'>): ReadResult {
  let raw: string | null;
  try {
    raw = storage().getItem(storageKey);
  } catch {
    return { data: defaults(), issue: 'unavailable' };
  }
  if (raw === null) return { data: defaults(), issue: null };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { data: defaults(), issue: 'corrupt' };
  }
  if (!isRecord(parsed)) return { data: defaults(), issue: 'corrupt' };
  if (typeof parsed.version === 'number' && parsed.version > 1)
    return { data: defaults(), issue: 'unsupported' };
  if (parsed.version !== 1) return { data: defaults(), issue: 'corrupt' };

  const mode = parsed.mode === 'minimal' ? 'minimal' : 'studio';
  const seen = new Set<string>();
  const entries: unknown[] = Array.isArray(parsed.tasks) ? parsed.tasks : [];
  const tasks = entries.filter((entry): entry is Task => {
    if (!isTask(entry) || seen.has(entry.id)) return false;
    seen.add(entry.id);
    return true;
  });
  const healthy =
    Array.isArray(parsed.tasks) && entries.length === tasks.length && parsed.mode === mode;
  return { data: { version: 1, tasks, mode }, issue: healthy ? null : 'corrupt' };
}

export function writeWorkspace(
  storage: () => Pick<Storage, 'setItem'>,
  tasks: Task[],
  mode: Mode,
): boolean {
  try {
    const data: Stored = { version: 1, tasks, mode };
    storage().setItem(storageKey, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
