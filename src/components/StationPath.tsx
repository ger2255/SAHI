import { Check } from 'lucide-react';
import type { CaseSession, Scenario, Task } from '../game/types';
import { stationProgress } from '../game/stations';
import { GuideSays } from './Guide';
import { L } from '../i18n';

/** The mission's stops in order, with the guide pointing at the next one. Any stop can be opened or revisited. */
export function StationPath({ scenario, session, onGoTask }: { scenario: Scenario; session?: CaseSession; onGoTask: (t: Task) => void }) {
  const stops = stationProgress(scenario, session);
  const next = stops.findIndex((s) => s.status !== 'done');
  const state = { done: L('הושלמה', 'completed'), started: L('בתהליך', 'in progress'), open: L('פתוחה', 'open') };
  return (
    <div className="panel">
      <GuideSays>
        {next >= 0
          ? stops[next].station.guide
          : L('עברתם בכל התחנות! עכשיו פותחים את הדוח הסופי, בוחרים מסקנה ומראים אילו ראיות תומכות בה.', 'You visited every stop! Now open the final report, choose a conclusion and show which evidence supports it.')}
      </GuideSays>
      <ol className="stations" aria-label={L('תחנות המסע', 'Mission stops')}>
        {stops.map((s, i) => {
          const target = s.tasks.find((t) => (session?.tasks[t.id]?.status ?? 'open') === 'open') ?? s.tasks[0];
          return (
            <li key={s.station.id}>
              <button
                className={`station ${s.status} ${i === next ? 'next' : ''}`}
                aria-current={i === next ? 'step' : undefined}
                aria-label={L(
                  `תחנה ${i + 1}: ${s.station.title}, ${state[s.status]}, ${s.done} מתוך ${s.tasks.length} משימות`,
                  `Stop ${i + 1}: ${s.station.title}, ${state[s.status]}, ${s.done} of ${s.tasks.length} tasks`,
                )}
                onClick={() => onGoTask(target)}
              >
                <span className="station-dot">{s.status === 'done' ? <Check size={20} /> : i + 1}</span>
                <span className="station-name">{s.station.title}</span>
                <span className="station-count">
                  {s.done}/{s.tasks.length}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
