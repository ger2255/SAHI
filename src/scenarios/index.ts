import type { LevelId, Scenario } from '../game/types';
import { L } from '../i18n';
import * as he from './he';
import * as en from './en';

const HE: Scenario[] = [he.benGurionMission, he.tokyoPhoto, he.pragueRoute, he.andesExpedition, he.digitalIdentity, he.worldHeritage];
const EN: Scenario[] = [en.benGurionMission, en.tokyoPhoto, en.pragueRoute, en.andesExpedition, en.digitalIdentity, en.worldHeritage];

/** Both language editions, for tests. They share ids, tasks and answers. */
export const SCENARIO_EDITIONS = { he: HE, en: EN } as const;

/** Registry of investigations in the active language. To add a case, write it in he/ and en/ and add it here. */
export function scenarios(): Scenario[] {
  return L(HE, EN);
}

const levelCache = new WeakMap<Scenario, Map<LevelId, Scenario>>();

/** The scenario as played on one level. Unknown or missing levels give the base scenario, so older saves keep working. */
export function atLevel(s: Scenario, level?: LevelId): Scenario {
  const l = level && s.levels?.find((x) => x.id === level);
  if (!l) return s;
  const cache = levelCache.get(s) ?? new Map<LevelId, Scenario>();
  levelCache.set(s, cache);
  let out = cache.get(l.id);
  if (!out) {
    out = {
      ...s,
      tasks: l.tasks ?? s.tasks,
      evidence: [...s.evidence, ...(l.extraEvidence ?? [])],
      report: l.report ?? s.report,
      parMinutes: l.parMinutes ?? s.parMinutes,
      difficulty: l.difficulty ?? s.difficulty,
    };
    cache.set(l.id, out);
  }
  return out;
}

export function getScenario(id: string, level?: LevelId): Scenario | undefined {
  const s = scenarios().find((x) => x.id === id);
  return s && atLevel(s, level);
}
