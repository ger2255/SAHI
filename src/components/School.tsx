import { L } from '../i18n';

/** Relative to the page, so it also works when the game is hosted in a subfolder (GitHub Pages). */
const LOGO_URL = `${import.meta.env.BASE_URL}ben-gurion-school-logo.webp`;

/** The school's logo exactly as supplied. Never crop, recolour or stretch it. */
export function SchoolLogo({ className = 'school-brand-logo' }: { className?: string }) {
  return (
    <img
      className={className}
      src={LOGO_URL}
      width={1396}
      height={494}
      alt={L('לוגו בית הספר בן-גוריון, בית ספר למנהיגות צעירה', 'Ben-Gurion School logo, a school for young leadership')}
    />
  );
}

/** Fixed dedication, shown in Hebrew on every screen in both languages. The wording is set by the school edition. */
export function SchoolFooter() {
  return (
    <footer className="school-footer" lang="he" dir="rtl">
      <strong>נוצר בהוקרה וההערכה לצוותים החינוכיים של בית הספר על פועלם לחינוך הדור הבא של מדינת ישראל !</strong>
      <span>נוצר באמצעות Open AI ע"י גרשון רביד</span>
    </footer>
  );
}
