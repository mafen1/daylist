import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { storageKey, writeWorkspace } from '../storage/store';
import { App } from './App';

describe('Daylist UI', () => {
  it('validates, creates, toggles, filters, removes and restores a task', async () => {
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByRole('textbox', { name: 'New task title' });
    await user.type(input, '   {Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a task title');
    await user.clear(input);
    await user.type(input, '  Review notes  ');
    await user.click(screen.getByRole('button', { name: 'Add task' }));
    const checkbox = screen.getByRole('checkbox', { name: 'Review notes' });
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
    const filters = within(screen.getByRole('group', { name: 'Task filters' }));
    await user.click(filters.getByRole('button', { name: 'Active' }));
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    await user.click(filters.getByRole('button', { name: 'Completed' }));
    await user.click(screen.getByRole('checkbox'));
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    await user.click(filters.getByRole('button', { name: 'All' }));
    await user.click(screen.getByRole('button', { name: 'Delete: Review notes' }));
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('keeps data across appearance changes and restores mode after mounting again', async () => {
    const user = userEvent.setup();
    const app = render(<App />);
    await user.type(screen.getByRole('textbox', { name: 'New task title' }), 'One task{Enter}');
    await user.click(screen.getByRole('button', { name: 'Minimal' }));
    expect(screen.getByRole('checkbox', { name: 'One task' })).toBeInTheDocument();
    app.unmount();
    render(<App />);
    expect(screen.getByRole('button', { name: 'Minimal' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('checkbox', { name: 'One task' })).toBeInTheDocument();
  });

  it('persists switching back to Studio even if the task list stays empty', async () => {
    const user = userEvent.setup();
    const app = render(<App />);
    await user.click(screen.getByRole('button', { name: 'Minimal' }));
    await user.click(screen.getByRole('button', { name: 'Studio' }));
    app.unmount();

    render(<App />);
    expect(screen.getByRole('button', { name: 'Studio' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('keeps older tasks in All tasks and supports editing', async () => {
    const user = userEvent.setup();
    writeWorkspace(
      () => localStorage,
      [{ id: 'old', title: 'Earlier', completed: false, createdAt: 12345 }],
      'studio',
    );
    render(<App />);
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'All tasks' }));
    await user.click(screen.getByRole('button', { name: 'Edit: Earlier' }));
    const title = screen.getByRole('textbox', { name: 'Edit task title' });
    await user.clear(title);
    await user.type(title, 'Updated{Enter}');
    expect(screen.getByRole('checkbox', { name: 'Updated' })).toBeInTheDocument();
  });

  it('preserves an unsupported storage version while editing in memory', async () => {
    const user = userEvent.setup();
    localStorage.setItem(storageKey, '{"version":2}');
    render(<App />);
    await user.type(screen.getByRole('textbox', { name: 'New task title' }), 'Temporary{Enter}');
    expect(screen.getByRole('checkbox', { name: 'Temporary' })).toBeInTheDocument();
    expect(localStorage.getItem(storageKey)).toBe('{"version":2}');
  });
});
