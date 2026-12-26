import { describe, expect, it } from 'vitest';
import { SCENARIO_EDITIONS, atLevel } from '../../src/scenarios';
import { checkAnswer, fitsTask, solutionFor } from '../../src/game/check';
import { stationProgress } from '../../src/game/stations';
import { newSession } from '../../src/game/GameContext';
import { earnedFor, maxScore } from '../../src/scoring/score';
import { loadSave, migrate, writeSave, freshSave } from '../../src/storage/save';
import { decode, encode } from '../../src/utils/cipher';
import type { Scenario, Task } from '../../src/game/types';

const ID = 'ben-gurion-digital-mission';
const edition = (lang: 'he' | 'en') => SCENARIO_EDITIONS[lang].find((s) => s.id === ID)!;
const he = edition('he');
const task = (s: Scenario, id: string) => s.tasks.find((t) => t.id === id)!;
const TRACKS = (['he', 'en'] as const).flatMap((lang) => (['young', 'advanced'] as const).map((l) => [`${lang}/${l}`, atLevel(edition(lang), l), lang, l] as const));

describe.each(TRACKS)('mission %s', (_n, s, lang, level) => {
  it('has seven stops that cover every task exactly once', () => {
    const stops = stationProgress(s);
    expect(stops).toHaveLength(7);
    expect(stops.every((x) => x.tasks.length > 0)).toBe(true);
    expect(stops.flatMap((x) => x.tasks.map((t) => t.id)).sort()).toEqual(s.tasks.map((t) => t.id).sort());
  });

  it('gives every task three hints and an explanation, and teaches after a wrong choice', () => {
    for (const t of s.tasks) {
      expect(t.hints, t.id).toHaveLength(3);
      expect(t.explanation.length, t.id).toBeGreaterThan(20);
      if (t.type === 'choice' && !t.multi) {
        for (const o of t.options.filter((x) => !t.correct.includes(x.id))) {
          expect(o.feedback, `${t.id}/${o.id}`).toBeTruthy();
          expect(checkAnswer(t, [o.id]).message).toContain(o.feedback);
        }
      } else expect(t.feedback, t.id).toBeTruthy();
    }
  });

  it('shows a code that really decodes to the correct answer, and only to it', () => {
    const t = task(s, level === 'young' ? 'cipher-task' : 'cipher-word');
    if (t.type !== 'choice') throw new Error('expected a choice task');
    const code = t.prompt.match(/\d+(?:-\d+)+/)![0].split('-').map(Number);
    const word = decode(code, lang, level === 'young' ? 0 : 3);
    expect(t.options.filter((o) => o.label === word).map((o) => o.id)).toEqual(t.correct);
  });
});

describe('chronology', () => {
  it('orders the young timeline by the years it shows', () => {
    const t = task(he, 'timeline');
    if (t.type !== 'timeline') throw new Error();
    const years = t.order.map((id) => Number(t.items.find((i) => i.id === id)!.detail));
    expect(years).toEqual([...years].sort((a, b) => a - b));
  });
  it('orders the advanced timeline by the verified dates', () => {
    const dates: Record<string, string> = { birth: '1886-10-16', aliyah: '1906', un: '1947-11-29', state: '1948-05-14', vote: '1949-01-25', sde: '1953-12' };
    const t = task(atLevel(he, 'advanced'), 'timeline-adv');
    if (t.type !== 'timeline') throw new Error();
    expect(t.order).toEqual(Object.keys(dates).sort((a, b) => dates[a].localeCompare(dates[b])));
    expect(checkAnswer(t, [...t.order].reverse()).correct).toBe(false);
  });
});

describe('cipher', () => {
  it('round-trips with and without a shift, wrapping at the end of the alphabet', () => {
    expect(encode('המדינה', 'he')).toEqual([5, 13, 4, 10, 14, 5]);
    expect(decode([5, 13, 4, 10, 14, 5], 'he')).toBe('המדינה');
    expect(encode('ת', 'he', 3)).toEqual([3]);
    expect(decode(encode('עצמאות', 'he', 3), 'he', 3)).toBe('עצמאות');
    expect(decode(encode('XYZ', 'en', 3), 'en', 3)).toBe('XYZ');
    expect(encode('ם', 'he')).toEqual(encode('מ', 'he'));
  });
});

describe('scoring and saves', () => {
  it('is worth the same on both tracks, so best scores are comparable', () => {
    expect(maxScore(atLevel(he, 'advanced'))).toBe(maxScore(atLevel(he, 'young')));
  });
  it('takes 15 points per hint', () => {
    const t = task(he, 'who');
    expect([0, 1, 2, 3].map((h) => earnedFor(t, 0, h))).toEqual([100, 85, 70, 55]);
  });
  it('keeps the track and progress through a save', () => {
    const m = new Map<string, string>();
    const st = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v) } as unknown as Storage;
    const save = freshSave();
    const sess = newSession(ID, 'advanced');
    sess.tasks.age = { status: 'solved', wrong: 0, hints: 1, earned: 85, answer: ['a61'] };
    save.sessions[ID] = sess;
    writeSave(save, st);
    const back = loadSave(st).sessions[ID];
    expect(back.level).toBe('advanced');
    expect(stationProgress(atLevel(he, back.level), back)[0]).toMatchObject({ done: 1, status: 'started' });
  });
  it('opens a save from the first version of this mission on the young track', () => {
    const old = migrate({ sessions: { [ID]: { ...newSession(ID), tasks: { who: { status: 'solved', wrong: 0, hints: 0, earned: 100, answer: ['a'] }, exif: { status: 'solved', wrong: 0, hints: 0, earned: 50, answer: ['date', 'device', 'gps'] } } } } });
    const sess = old.sessions[ID];
    const s = atLevel(he, sess.level);
    expect(s.tasks).toBe(he.tasks);
    for (const [id, st] of Object.entries(sess.tasks)) expect(checkAnswer(task(s, id), st.answer).correct, id).toBe(true);
  });
  it('recognises stored answers that no longer fit a task', () => {
    for (const [, s] of TRACKS) for (const t of s.tasks) expect(fitsTask(t, solutionFor(t)), t.id).toBe(true);
    const tl = task(he, 'timeline') as Task;
    expect(fitsTask(tl, ['birth', 'state'])).toBe(false);
    expect(fitsTask(task(he, 'who'), { lat: 1, lon: 2 })).toBe(false);
    expect(fitsTask(task(he, 'bio-match'), ['a'])).toBe(false);
  });
});
