import { CircleGauge } from 'lucide-react';
import landscape from '../assets/landscape.svg';
import type { getProgress } from '../tasks/model';

export function DayPanel({ progress }: { progress: ReturnType<typeof getProgress> }) {
  return (
    <aside className="day-panel" aria-label="Progress">
      <figure className="landscape">
        <img src={landscape} alt="" width="420" height="510" />
      </figure>
      <div className="progress">
        <div className="progress-copy">
          <h2>
            <CircleGauge size={17} aria-hidden /> Task progress
          </h2>
          <p>
            {progress.completed} of {progress.total} {progress.total === 1 ? 'task' : 'tasks'}{' '}
            complete
          </p>
        </div>
        <div
          className="progress-ring"
          role="progressbar"
          aria-label="Task progress"
          aria-valuenow={progress.percent}
        >
          <svg viewBox="0 0 64 64" aria-hidden>
            <circle className="ring-track" cx="32" cy="32" r="27" />
            <circle
              className="ring-value"
              cx="32"
              cy="32"
              r="27"
              pathLength="100"
              strokeDasharray={`${progress.percent} 100`}
            />
          </svg>
          <span>{progress.percent}%</span>
        </div>
      </div>
    </aside>
  );
}
