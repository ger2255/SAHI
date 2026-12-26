import { useState } from 'react';
import { Printer } from 'lucide-react';
import type { CaseResult, Scenario } from '../game/types';
import { formatDuration } from '../utils/geo-math';
import { SchoolLogo } from './School';
import { L, GRADE_LABEL } from '../i18n';

/** Printable certificate. The name lives only in this component: it is never saved or sent. */
export function Certificate({ scenario, result, achievements }: { scenario: Scenario; result: CaseResult; achievements: string[] }) {
  const [name, setName] = useState('');
  const b = result.last;
  const level = scenario.levels?.find((l) => l.id === (result.level ?? scenario.levels?.[0].id));
  return (
    <section className="panel certificate-panel">
      <div className="row no-print" style={{ marginBottom: 14, alignItems: 'flex-end' }}>
        <label className="col" style={{ gap: 4, flex: '1 1 220px' }}>
          <b>{L('שם לתעודה (לא חובה)', 'Name for the certificate (optional)')}</b>
          <input className="input" value={name} maxLength={30} autoComplete="off" onChange={(e) => setName(e.target.value)} />
          <span className="small muted">{L('השם מופיע רק בהדפסה. הוא לא נשמר ולא נשלח.', 'The name only appears on the printout. It is not saved or sent.')}</span>
        </label>
        <button className="btn primary" onClick={() => window.print()}>
          <Printer size={16} /> {L('הדפסת התעודה', 'Print certificate')}
        </button>
      </div>
      <article className="certificate" aria-label={L('תעודת סיום', 'Certificate of completion')}>
        <SchoolLogo className="certificate-logo" />
        <h2>{L('תעודת סיום', 'Certificate of Completion')}</h2>
        <p>{L('התעודה מוענקת ל', 'Awarded to')}</p>
        <p className="certificate-name">{name.trim() || ' '}</p>
        <p>{L('על השלמת', 'for completing')}</p>
        <p className="certificate-mission">{scenario.title}</p>
        <dl>
          <div>
            <dt>{L('ניקוד', 'Score')}</dt>
            <dd dir="ltr">
              {b.total} / {b.max}
            </dd>
          </div>
          <div>
            <dt>{L('ציון', 'Grade')}</dt>
            <dd>{GRADE_LABEL[b.grade]}</dd>
          </div>
          <div>
            <dt>{L('זמן', 'Time')}</dt>
            <dd>{formatDuration(b.elapsedMs)}</dd>
          </div>
          {level && (
            <div>
              <dt>{L('מסלול', 'Track')}</dt>
              <dd>{level.label}</dd>
            </div>
          )}
          <div>
            <dt>{L('תאריך', 'Date')}</dt>
            <dd>{new Date(result.completedAt).toLocaleDateString(L('he-IL', 'en-GB'))}</dd>
          </div>
        </dl>
        {achievements.length > 0 && (
          <p className="certificate-ach">
            {L('הישגים: ', 'Achievements: ')}
            {achievements.join(' · ')}
          </p>
        )}
      </article>
    </section>
  );
}
