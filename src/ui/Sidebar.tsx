import { CalendarDays, Layers3, ListTodo, PanelLeft, Sun, type LucideIcon } from 'lucide-react';
import type { View } from '../tasks/model';
import type { Mode } from '../storage/store';

const views: { id: View; label: string; Icon: LucideIcon }[] = [
  { id: 'today', label: 'Today', Icon: CalendarDays },
  { id: 'all', label: 'All tasks', Icon: ListTodo },
];

export function Sidebar({
  mode,
  view,
  setMode,
  setView,
}: {
  mode: Mode;
  view: View;
  setMode: (mode: Mode) => void;
  setView: (view: View) => void;
}) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">
          <Sun size={21} aria-hidden />
        </span>
        <span>Daylist</span>
      </div>
      <nav className="navigation" aria-label="Task views">
        {views.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className="nav-item"
            aria-current={view === id ? 'page' : undefined}
            onClick={() => setView(id)}
          >
            <Icon size={18} aria-hidden /> <span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="mode-control" role="group" aria-label="Appearance">
        <button type="button" aria-pressed={mode === 'minimal'} onClick={() => setMode('minimal')}>
          <PanelLeft size={15} aria-hidden /> Minimal
        </button>
        <button type="button" aria-pressed={mode === 'studio'} onClick={() => setMode('studio')}>
          <Layers3 size={15} aria-hidden /> Studio
        </button>
      </div>
    </aside>
  );
}
