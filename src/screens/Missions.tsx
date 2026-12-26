import { useState } from 'react';
import { Check, Play, RotateCcw, MapPin, Gauge, Clock, Target, Tag, FolderOpen } from 'lucide-react';
import { useGame } from '../game/GameContext';
import { Shell } from '../components/Shell';
import { ConfirmDialog, GradeBadge } from '../components/ui';
import { scenarios, getScenario } from '../scenarios';
import { artUrl } from '../evidence/art';
import { formatDuration } from '../utils/geo-math';
import { maxScore } from '../scoring/score';
import type { Category, LevelId } from '../game/types';
import { Briefing } from './Workstation';
import { L, DIFFICULTY_LABEL } from '../i18n';

export const CATEGORY_LABEL = (): Record<Category, string> => ({
  forensics: L('זיהוי פורנזי דיגיטלי', 'Digital Forensics'),
  osint: L('מודיעין גלוי (OSINT)', 'OSINT'),
  explorer: L('סיור עולמי', 'World Explorer'),
  mystery: L('תעלומה', 'Mystery'),
  report: L('דוח סופי', 'Final Report'),
});

export function Missions() {
  const { save, openCase } = useGame();
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const list = scenarios().filter((s) => filter === 'all' || s.categories.includes(filter));
  return (
    <Shell title={L("בחירת משימה", "Select mission")} kicker={L("ארכיון התיקים", "Case archive")}>
      <div className="ws-tabs" role="tablist" aria-label={L("סינון לפי קטגוריה", "Filter by category")} style={{ flexWrap: 'wrap' }}>
        {(['all', 'forensics', 'osint', 'explorer', 'mystery'] as const).map((c) => (
          <button key={c} role="tab" className="ws-tab" aria-selected={filter === c} onClick={() => setFilter(c)}>
            {c === 'all' ? L('כל התיקים', 'All cases') : CATEGORY_LABEL()[c]}
          </button>
        ))}
      </div>
      <div className="mission-grid">
        {list.map((s) => {
          const r = save.results[s.id];
          const inProgress = save.sessions[s.id] && !save.sessions[s.id].submitted;
          return (
            <article className="mission rise" key={s.id}>
              <div className="mission-cover">
                <img src={artUrl(s.coverArt)} alt="" loading="lazy" />
                <span className="badge cyan mono case-no">{s.caseNumber}</span>
                <span className="grade">{r ? <GradeBadge grade={r.bestGrade} /> : inProgress ? <span className="badge amber">{L('בתהליך', 'In progress')}</span> : null}</span>
              </div>
              <div className="mission-body">
                <h3>{s.title}</h3>
                <div className="row small muted" style={{ gap: 12 }}>
                  <span className="row" style={{ gap: 4 }}>
                    <MapPin size={14} /> {s.location}
                  </span>
                  <span className="row" style={{ gap: 4 }}>
                    <Gauge size={14} /> {DIFFICULTY_LABEL[s.difficulty]}
                  </span>
                </div>
                <p className="small" style={{ margin: 0 }}>
                  {s.tagline}
                </p>
                <div className="row" style={{ gap: 6 }}>
                  {s.categories
                    .filter((c) => c !== 'report')
                    .map((c) => (
                      <span className="badge" key={c}>
                        {CATEGORY_LABEL()[c]}
                      </span>
                    ))}
                </div>
                {r && (
                  <div className="small muted">
                    {L(<>שיא: <b className="mono">{r.bestScore}</b> / {maxScore(s)} · {r.bestPercent}% · הזמן הטוב ביותר {formatDuration(r.bestTimeMs)}</>, <>Best: <b className="mono">{r.bestScore}</b> / {maxScore(s)} · {r.bestPercent}% · best time {formatDuration(r.bestTimeMs)}</>)}
                  </div>
                )}
                <span className="spacer" />
                <button className="btn primary block" onClick={() => openCase(s.id)}>
                  {r ? <RotateCcw size={16} /> : inProgress ? <Play size={16} /> : <FolderOpen size={16} />}
                  {r ? L('משחק חוזר בתיק', 'Replay case') : inProgress ? L('המשך התיק', 'Continue case') : L('פתיחת תיק החקירה', 'Open case file')}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </Shell>
  );
}

export function BriefingScreen() {
  const { param, save, beginCase, go } = useGame();
  const saved = param ? save.sessions[param] : undefined;
  const [picked, setPicked] = useState<LevelId | undefined>(undefined);
  const base = param ? getScenario(param) : undefined;
  const level = base?.levels ? (picked ?? saved?.level ?? base.levels[0].id) : undefined;
  const s = base && getScenario(base.id, level);
  const [confirm, setConfirm] = useState(false);
  if (!s) {
    return (
      <Shell title={L("התיק לא נמצא", "Case not found")}>
        <button className="btn" onClick={() => go('missions')}>
          {L('חזרה למשימות', 'Back to missions')}
        </button>
      </Shell>
    );
  }
  const inProgress = !!saved && !saved.submitted;
  // Switching track starts the case again, because the tasks differ.
  const switching = inProgress && !!s.levels && level !== (saved.level ?? s.levels[0].id);
  const r = save.results[s.id];
  return (
    <Shell title={s.title} kicker={`${s.caseNumber} · ${s.location}`}>
      <div className="grid cols-2" style={{ alignItems: 'start' }}>
        <div className="col" style={{ gap: 16 }}>
          <div className="mission-cover" style={{ borderRadius: 12, border: '1px solid var(--line)' }}>
            <img src={artUrl(s.coverArt)} alt="" />
            <span className="badge cyan mono case-no">{s.caseNumber}</span>
          </div>
          <Briefing scenario={s} />
        </div>
        <div className="col" style={{ gap: 16 }}>
          <div className="panel">
            <div className="panel-title">
              <Target size={16} /> {L('יעדי המשימה', 'Mission objectives')}
            </div>
            <ol style={{ margin: 0, paddingInlineStart: '1.2em' }}>
              {s.objectives.map((o) => (
                <li key={o} style={{ marginBottom: 6 }}>
                  {o}
                </li>
              ))}
            </ol>
          </div>
          <div className="panel">
            <div className="panel-title">
              <Tag size={16} /> {L('פרטי התיק', 'Case details')}
            </div>
            <div className="stat-grid">
              <div className="stat">
                <b>{DIFFICULTY_LABEL[s.difficulty]}</b>
                <span>{L('רמת קושי', 'Difficulty')}</span>
              </div>
              <div className="stat">
                <b>{s.evidence.length}</b>
                <span>{L('ראיות', 'Evidence')}</span>
              </div>
              <div className="stat">
                <b>{s.tasks.length + 1}</b>
                <span>{L('משימות', 'Tasks')}</span>
              </div>
              <div className="stat">
                <b className="row" style={{ gap: 4 }}>
                  <Clock size={16} />
                  {L(<>{s.parMinutes} דק׳</>, <>{s.parMinutes}m</>)}
                </b>
                <span>{L('זמן יעד', 'Par time')}</span>
              </div>
            </div>
            {r && (
              <p className="small muted" style={{ margin: '12px 0 0' }}>
                {L(<>נסגר {r.completions} פעמים · שיא {r.bestScore} נק׳ <GradeBadge grade={r.bestGrade} /></>, <>Closed {r.completions}× · best {r.bestScore} pts <GradeBadge grade={r.bestGrade} /></>)}
              </p>
            )}
          </div>
          {s.levels && (
            <div className="panel">
              <div className="panel-title">
                <Gauge size={16} /> {L('בחירת מסלול', 'Choose your track')}
              </div>
              <div className="options" role="group" aria-label={L('בחירת מסלול', 'Choose your track')}>
                {s.levels.map((l) => (
                  <button key={l.id} className="option radio" aria-pressed={level === l.id} onClick={() => setPicked(l.id)}>
                    <span className="mark">{level === l.id ? <Check size={14} /> : null}</span>
                    <span>
                      <b>{l.label}</b> · {l.ages}
                      <span className="small muted" style={{ display: 'block' }}>
                        {l.description}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
              {switching && (
                <p className="small" style={{ margin: '10px 0 0', color: 'var(--amber)' }}>
                  {L('יש לכם משחק פתוח במסלול השני. מעבר מסלול מתחיל את המשימה מההתחלה.', 'You have a game open on the other track. Switching track starts the mission again.')}
                </p>
              )}
            </div>
          )}
          <div className="col">
            {switching ? (
              <button className="btn primary block" onClick={() => setConfirm(true)}>
                <Play size={18} /> {L('התחלה במסלול שנבחר', 'Start on the chosen track')}
              </button>
            ) : inProgress ? (
              <>
                <button className="btn primary block" onClick={() => beginCase(s.id)}>
                  <Play size={18} /> {L('המשך החקירה', 'Continue investigation')}
                </button>
                <button className="btn block" onClick={() => setConfirm(true)}>
                  <RotateCcw size={18} /> {L('התחלה מחדש מאפס', 'Restart from scratch')}
                </button>
              </>
            ) : (
              <button className="btn primary block" onClick={() => beginCase(s.id, true, level)}>
                <Play size={18} /> {r ? L('חקירה חוזרת', 'Replay investigation') : L('תחילת החקירה', 'Begin investigation')}
              </button>
            )}
          </div>
        </div>
      </div>
      {confirm && (
        <ConfirmDialog
          title={L("להתחיל את התיק מחדש?", "Restart this case?")}
          message={<p>{L('ההתקדמות הנוכחית שלכם בתיק (תשובות, רמזים וזמן) תימחק.', 'Your current progress on this case (answers, hints and time) will be discarded.')}</p>}
          confirmLabel={L("התחלה מחדש", "Restart")}
          danger
          onCancel={() => setConfirm(false)}
          onConfirm={() => {
            setConfirm(false);
            beginCase(s.id, true, level);
          }}
        />
      )}
    </Shell>
  );
}
