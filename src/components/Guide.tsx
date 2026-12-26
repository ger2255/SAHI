import { L } from '../i18n';

/** Omer, the young detective who introduces each stop. Original artwork. */
export function GuideFace({ size = 72 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" aria-hidden="true" className="guide-face">
      <circle cx="48" cy="48" r="46" fill="#16314f" stroke="#2ad4ff" strokeWidth="2" />
      <path d="M16 94c2-18 15-25 32-25s30 7 32 25z" fill="#c79a5b" />
      <path d="M38 69l10 11 10-11-3-6H41z" fill="#f4f7fb" />
      <path d="M39 57h18v10q-9 8-18 0z" fill="#e0a982" />
      <path d="M25 44q0-22 23-22t23 22v6q-3-9-7-10H32q-4 1-7 10z" fill="#3d2618" />
      <ellipse cx="48" cy="47" rx="19" ry="20" fill="#f2bf98" />
      <circle cx="29" cy="49" r="4" fill="#e8b08a" />
      <circle cx="67" cy="49" r="4" fill="#e8b08a" />
      <circle cx="41" cy="47" r="2.6" fill="#22160e" />
      <circle cx="55" cy="47" r="2.6" fill="#22160e" />
      <path d="M36.500 41q4-3 8 0M51.500 41q4-3 8 0" stroke="#3d2618" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M40 56q8 7 16 0" stroke="#8c3f2b" strokeWidth="2.400" fill="none" strokeLinecap="round" />
      <path d="M25 34q3-20 23-20t23 20q-23-8-46 0z" fill="#a9763b" />
      <path d="M17 38q31-14 62 0-7 3-12 1-19-6-38 0-5 2-12-1z" fill="#8a5d2b" />
      <circle cx="74" cy="72" r="10" fill="#bfefff" fillOpacity="0.55" stroke="#f4f7fb" strokeWidth="3" />
      <path d="M81 79l8 9" stroke="#f4f7fb" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

export function GuideSays({ children }: { children: string }) {
  return (
    <div className="guide">
      <GuideFace />
      <div className="guide-bubble">
        <b>{L('עומר, בלש צעיר', 'Omer, young detective')}</b>
        <p>{children}</p>
      </div>
    </div>
  );
}
