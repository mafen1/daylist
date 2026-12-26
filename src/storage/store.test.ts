import { describe, expect, it } from 'vitest';
import { readWorkspace, storageKey, writeWorkspace } from './store';
import type { Task } from '../tasks/model';

const storage = () => window.localStorage;
const task: Task = { id: 'a', title: 'Read', completed: true, createdAt: 12345 };

describe('workspace storage', () => {
  it('round-trips tasks and appearance, including an explicitly empty list', () => {
    expect(writeWorkspace(storage, [task], 'minimal')).toBe(true);
    expect(readWorkspace(storage)).toEqual({
      data: { version: 1, tasks: [task], mode: 'minimal' },
      issue: null,
    });
    expect(writeWorkspace(storage, [], 'studio')).toBe(true);
    expect(readWorkspace(storage)).toEqual({
      data: { version: 1, tasks: [], mode: 'studio' },
      issue: null,
    });
  });

  it('starts empty when storage has no entry', () => {
    expect(readWorkspace(storage)).toEqual({
      data: { version: 1, tasks: [], mode: 'studio' },
      issue: null,
    });
  });

  it('recovers from invalid JSON and keeps valid, unique records in a damaged payload', () => {
    localStorage.setItem(storageKey, '{');
    expect(readWorkspace(storage)).toMatchObject({ data: { tasks: [] }, issue: 'corrupt' });
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        version: 1,
        mode: 'blue',
        tasks: [{ ...task, createdAt: 9e15 }, task, task, { ...task, title: ' ' }, null],
      }),
    );
    expect(readWorkspace(storage)).toEqual({
      data: { version: 1, tasks: [task], mode: 'studio' },
      issue: 'corrupt',
    });
  });

  it('recognizes future schemas and handles unavailable storage and failed writes', () => {
    localStorage.setItem(storageKey, '{"version":2}');
    expect(readWorkspace(storage).issue).toBe('unsupported');
    const fail = () => {
      throw new Error('Storage denied');
    };
    expect(readWorkspace(fail).issue).toBe('unavailable');
    expect(writeWorkspace(fail, [], 'studio')).toBe(false);
  });
});
