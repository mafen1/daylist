export type Task = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
};

export type Filter = 'all' | 'active' | 'completed';
export type View = 'today' | 'all';
export const titleLimit = 200;

export function normalizeTitle(title: string): string | null {
  const clean = title.trim();
  return clean.length > 0 && clean.length <= titleLimit ? clean : null;
}

export function sameLocalDay(timestamp: number, date: Date): boolean {
  const created = new Date(timestamp);
  return (
    created.getFullYear() === date.getFullYear() &&
    created.getMonth() === date.getMonth() &&
    created.getDate() === date.getDate()
  );
}

export function selectView(tasks: Task[], view: View, date: Date): Task[] {
  return view === 'today' ? tasks.filter((task) => sameLocalDay(task.createdAt, date)) : tasks;
}

export function filterTasks(tasks: Task[], filter: Filter): Task[] {
  return filter === 'all'
    ? tasks
    : tasks.filter((task) => task.completed === (filter === 'completed'));
}

export function getProgress(tasks: Task[]) {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  return {
    total,
    completed,
    active: total - completed,
    percent: total ? Math.round((completed / total) * 100) : 0,
  };
}

type RemovedTask = { task: Task; index: number };
export type TaskState = { tasks: Task[]; removed: RemovedTask | null };
export type TaskAction =
  | { type: 'add'; task: Task }
  | { type: 'toggle' | 'remove'; id: string }
  | { type: 'rename'; id: string; title: string }
  | { type: 'undo' };

export function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case 'add': {
      const title = normalizeTitle(action.task.title);
      return title && !state.tasks.some((task) => task.id === action.task.id)
        ? {
            tasks: [{ ...action.task, title }, ...state.tasks],
            removed: state.removed ? { ...state.removed, index: state.removed.index + 1 } : null,
          }
        : state;
    }
    case 'toggle':
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.id ? { ...task, completed: !task.completed } : task,
        ),
      };
    case 'rename': {
      const title = normalizeTitle(action.title);
      return title
        ? {
            ...state,
            tasks: state.tasks.map((task) => (task.id === action.id ? { ...task, title } : task)),
          }
        : state;
    }
    case 'remove': {
      const index = state.tasks.findIndex((task) => task.id === action.id);
      const task = state.tasks[index];
      return task
        ? { tasks: state.tasks.filter((item) => item.id !== action.id), removed: { task, index } }
        : state;
    }
    case 'undo': {
      if (!state.removed) return state;
      const { task, index } = state.removed;
      const tasks = [...state.tasks];
      tasks.splice(index, 0, task);
      return { tasks, removed: null };
    }
  }
}
