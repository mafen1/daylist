import { ArrowDownLeft, CircleCheck, ListTodo, Plus, Undo2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { filterTasks, getProgress, normalizeTitle, selectView, titleLimit } from '../tasks/model';
import type { Filter, Task, View } from '../tasks/model';
import { useWorkspace } from '../tasks/useWorkspace';
import { DayPanel } from './DayPanel';
import { Sidebar } from './Sidebar';
import { TaskRow } from './TaskRow';
import { useLocalDate } from './useLocalDate';

const dateLabel = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' });
const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
];
const storageMessages = {
  corrupt: 'Some saved data was damaged. Daylist recovered the valid entries.',
  unavailable: 'Browser storage is unavailable. Changes last until you leave this page.',
  unsupported:
    'This browser has data from a newer version of Daylist. Changes on this page are temporary.',
};

export function App() {
  const workspace = useWorkspace();
  const { tasks, mode, dispatch, removed } = workspace;
  const [view, setView] = useState<View>('today');
  const [filter, setFilter] = useState<Filter>('all');
  const [draft, setDraft] = useState('');
  const [invalid, setInvalid] = useState(false);
  const composer = useRef<HTMLInputElement>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const date = useLocalDate();
  const scopedTasks = selectView(tasks, view, date);
  const visible = filterTasks(scopedTasks, filter);
  const progress = getProgress(scopedTasks);
  const heading = view === 'today' ? 'Today' : 'All tasks';

  function remove(task: Task, row: HTMLLIElement | null) {
    const nextRows: { element: Element; top: number }[] = [];
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (let element = row?.nextElementSibling; element; element = element.nextElementSibling) {
        nextRows.push({ element, top: element.getBoundingClientRect().top });
      }
    }

    flushSync(() => dispatch({ type: 'remove', id: task.id }));

    for (const { element, top } of nextRows) {
      const offset = top - element.getBoundingClientRect().top;
      element.animate([{ translate: `0 ${offset}px` }, { translate: '0 0' }], {
        duration: 150,
        easing: 'ease-out',
      });
    }
    undoButton.current?.focus();
  }

  function addTask() {
    const title = normalizeTitle(draft);
    if (!title) {
      setInvalid(true);
      composer.current?.focus();
      return;
    }
    dispatch({
      type: 'add',
      task: { id: crypto.randomUUID(), title, completed: false, createdAt: Date.now() },
    });
    setDraft('');
    setInvalid(false);
    if (filter === 'completed') setFilter('all');
    composer.current?.focus();
  }

  const emptyHeading =
    filter === 'completed'
      ? 'No completed tasks'
      : filter === 'active'
        ? 'No active tasks'
        : 'Your list is clear';
  const emptyNote =
    filter === 'completed'
      ? 'Tasks you finish will appear here.'
      : filter === 'active'
        ? 'Add a task or check the other filters.'
        : view === 'today' && tasks.length
          ? 'Older tasks are available in All tasks.'
          : 'Add a task to get started.';

  return (
    <div className="workspace" data-mode={mode}>
      <a className="skip-link" href="#main">
        Skip to tasks
      </a>
      <Sidebar
        mode={mode}
        view={view}
        setMode={workspace.setMode}
        setView={(next) => {
          setView(next);
          setFilter('all');
        }}
      />
      <main className="main" id="main" tabIndex={-1}>
        <section className="task-section" aria-labelledby="heading">
          <header className="screen-header">
            <div>
              <p className="date">{dateLabel.format(date)}</p>
              <h1 id="heading">{heading}</h1>
            </div>
            <button
              type="submit"
              form="composer"
              className="primary"
              onClick={(event) => {
                if (draft) return;
                event.preventDefault();
                composer.current?.focus();
              }}
            >
              <Plus size={19} aria-hidden /> Add task
            </button>
          </header>
          {workspace.issue && (
            <p className="notice" role="status">
              {storageMessages[workspace.issue]}
            </p>
          )}
          {workspace.writeFailed && (
            <p className="notice" role="status">
              Daylist could not save your changes. They may be lost when you reload.
            </p>
          )}
          <div className="list-tools">
            <div className="filters" role="group" aria-label="Task filters">
              {filters.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={filter === id}
                  onClick={() => setFilter(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="task-count" aria-live="polite">
              {progress.total} {progress.total === 1 ? 'task' : 'tasks'}
            </span>
          </div>
          <form
            id="composer"
            className="composer"
            onSubmit={(event) => {
              event.preventDefault();
              addTask();
            }}
          >
            <Plus size={19} aria-hidden />
            <input
              ref={composer}
              value={draft}
              maxLength={titleLimit}
              aria-label="New task title"
              aria-invalid={invalid}
              aria-describedby={invalid ? 'task-error' : undefined}
              placeholder="What needs to be done?"
              onChange={(event) => {
                setDraft(event.target.value);
                setInvalid(false);
              }}
            />
            <button type="submit" className="icon-button" aria-label="Submit task" title="Add task">
              <ArrowDownLeft size={17} aria-hidden />
            </button>
          </form>
          {invalid && (
            <p className="validation" id="task-error" role="alert">
              Enter a task title.
            </p>
          )}
          {visible.length ? (
            <ul className="tasks" aria-label="Tasks">
              {visible.map((task) => (
                <TaskRow key={task.id} task={task} dispatch={dispatch} remove={remove} />
              ))}
            </ul>
          ) : (
            <div className="empty">
              <span>
                {filter === 'completed' ? (
                  <CircleCheck size={23} aria-hidden />
                ) : (
                  <ListTodo size={23} aria-hidden />
                )}
              </span>
              <h2>{emptyHeading}</h2>
              <p>{emptyNote}</p>
            </div>
          )}
          {removed && (
            <div className="undo">
              <span role="status">Task deleted</span>
              <button
                type="button"
                ref={undoButton}
                onClick={() => {
                  dispatch({ type: 'undo' });
                  composer.current?.focus();
                }}
              >
                <Undo2 size={16} aria-hidden /> Undo
              </button>
            </div>
          )}
        </section>
        <DayPanel progress={progress} />
      </main>
    </div>
  );
}
