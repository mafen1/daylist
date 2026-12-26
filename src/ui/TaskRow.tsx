import { Check, Pencil, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { normalizeTitle, titleLimit } from '../tasks/model';
import type { Task, TaskAction } from '../tasks/model';

export function TaskRow({
  task,
  dispatch,
  remove,
}: {
  task: Task;
  dispatch: (action: TaskAction) => void;
  remove: (task: Task, row: HTMLLIElement | null) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);
  const [invalid, setInvalid] = useState(false);

  function stopEditing(form: HTMLFormElement) {
    const row = form.closest('li');
    setEditing(false);
    setInvalid(false);
    requestAnimationFrame(() => row?.querySelector<HTMLButtonElement>('.edit-button')?.focus());
  }

  return (
    <li className="task-row" data-completed={task.completed}>
      <label className="task-check">
        <input
          type="checkbox"
          checked={task.completed}
          aria-label={task.title}
          onChange={() => dispatch({ type: 'toggle', id: task.id })}
        />
        <span>
          <Check size={14} strokeWidth={2.7} aria-hidden />
        </span>
      </label>
      {editing ? (
        <form
          className="rename"
          onSubmit={(event) => {
            event.preventDefault();
            const title = normalizeTitle(draft);
            if (!title) {
              setInvalid(true);
              return;
            }
            dispatch({ type: 'rename', id: task.id, title });
            stopEditing(event.currentTarget);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') stopEditing(event.currentTarget);
          }}
        >
          <input
            autoFocus
            aria-label="Edit task title"
            aria-invalid={invalid}
            value={draft}
            maxLength={titleLimit}
            onChange={(event) => {
              setDraft(event.target.value);
              setInvalid(false);
            }}
          />
          <button type="submit" className="icon-button" aria-label="Save title">
            <Check size={17} aria-hidden />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label="Cancel edit"
            onClick={(event) => {
              if (event.currentTarget.form) stopEditing(event.currentTarget.form);
            }}
          >
            <X size={17} aria-hidden />
          </button>
          {invalid && (
            <span className="rename-error" role="alert">
              Enter a task title.
            </span>
          )}
        </form>
      ) : (
        <>
          <span className="task-title">{task.title}</span>
          <button
            type="button"
            className="icon-button edit-button"
            aria-label={`Edit: ${task.title}`}
            title="Edit task"
            onClick={() => {
              setDraft(task.title);
              setEditing(true);
            }}
          >
            <Pencil size={15} aria-hidden />
          </button>
        </>
      )}
      <button
        type="button"
        className="icon-button delete-button"
        aria-label={`Delete: ${task.title}`}
        title="Delete task"
        onClick={(event) => remove(task, event.currentTarget.closest('li'))}
      >
        <Trash2 size={16} aria-hidden />
      </button>
    </li>
  );
}
