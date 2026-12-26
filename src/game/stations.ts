import type { CaseSession, Scenario, Station, Task } from './types';

export interface StationProgress {
  station: Station;
  tasks: Task[];
  done: number;
  /** done = every task resolved, started = some, open = none. */
  status: 'done' | 'started' | 'open';
}

/** Progress along a scenario's station path on its active level. */
export function stationProgress(scenario: Scenario, session?: CaseSession): StationProgress[] {
  return (scenario.stations ?? []).map((station) => {
    const tasks = scenario.tasks.filter((t) => station.tasks.includes(t.id));
    const done = tasks.filter((t) => (session?.tasks[t.id]?.status ?? 'open') !== 'open').length;
    return { station, tasks, done, status: done === tasks.length ? 'done' : done > 0 ? 'started' : 'open' };
  });
}
