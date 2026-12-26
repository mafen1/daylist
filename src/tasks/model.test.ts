import { describe, expect, it } from 'vitest';
import { filterTasks, getProgress, normalizeTitle, selectView, taskReducer } from './model';
import type { Task, TaskState } from './model';

const now = new Date(2026, 11, 26, 13);
const today: Task = { id: 'one', title: 'Read a chapter', completed: false, createdAt: +now };
const older: Task = {
  id: 'two',
  title: 'Send a note',
  completed: true,
  createdAt: +new Date(2026, 11, 25, 23),
};
const initial: TaskState = { tasks: [today, older], removed: null };

describe('task model', () => {
  it('trims titles, rejects blank or oversized titles and keeps IDs unique', () => {
    expect(normalizeTitle('   \t ')).toBeNull();
    expect(normalizeTitle('x'.repeat(201))).toBeNull();
    expect(taskReducer(initial, { type: 'add', task: today })).toBe(initial);
    const added = taskReducer(initial, {
      type: 'add',
      task: { ...today, id: 'three', title: '  Plan trip  ' },
    });
    expect(added.tasks[0]?.title).toBe('Plan trip');
    expect(initial.tasks).toHaveLength(2);
  });

  it('completes, reopens and renames a single task', () => {
    const done = taskReducer(initial, { type: 'toggle', id: today.id });
    expect(done.tasks[0]?.completed).toBe(true);
    expect(taskReducer(done, { type: 'toggle', id: today.id }).tasks).toEqual(initial.tasks);
    expect(
      taskReducer(done, { type: 'rename', id: today.id, title: ' Updated ' }).tasks[0],
    ).toMatchObject({ title: 'Updated', completed: true });
    expect(taskReducer(done, { type: 'rename', id: today.id, title: ' ' })).toBe(done);
  });

  it('removes one task, restores its position, and consumes undo', () => {
    const removed = taskReducer(initial, { type: 'remove', id: older.id });
    expect(removed.tasks).toEqual([today]);
    expect(taskReducer(removed, { type: 'undo' })).toEqual(initial);
    expect(taskReducer(initial, { type: 'undo' })).toBe(initial);
    const newest = { ...today, id: 'three' };
    const added = taskReducer(removed, { type: 'add', task: newest });
    expect(taskReducer(added, { type: 'undo' }).tasks).toEqual([newest, today, older]);
  });

  it('scopes Today in local time and filters each status', () => {
    expect(selectView(initial.tasks, 'today', now)).toEqual([today]);
    expect(selectView(initial.tasks, 'all', now)).toEqual(initial.tasks);
    expect(filterTasks(initial.tasks, 'all')).toEqual(initial.tasks);
    expect(filterTasks(initial.tasks, 'active')).toEqual([today]);
    expect(filterTasks(initial.tasks, 'completed')).toEqual([older]);
  });

  it('calculates empty, partial and finished progress', () => {
    expect(getProgress([])).toEqual({ active: 0, completed: 0, total: 0, percent: 0 });
    expect(getProgress(initial.tasks)).toEqual({ active: 1, completed: 1, total: 2, percent: 50 });
    expect(getProgress([today, { ...today, id: 'three' }, older]).percent).toBe(33);
    expect(getProgress([older]).percent).toBe(100);
  });
});
