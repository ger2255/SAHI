/** Letter-number cipher used by the training puzzles. Local and harmless: it only turns letters into their place in the alphabet. */
const ALPHABET = {
  he: [...'אבגדהוזחטיכלמנסעפצקרשת'],
  en: [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],
};
const FINALS: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };

type CipherLang = keyof typeof ALPHABET;

/** Letters to numbers, moving every letter `shift` places forward (wrapping at the end). */
export function encode(word: string, lang: CipherLang, shift = 0): number[] {
  const abc = ALPHABET[lang];
  return [...word.toUpperCase()].map((ch) => {
    const i = abc.indexOf(FINALS[ch] ?? ch);
    if (i < 0) throw new Error(`Not a ${lang} letter: ${ch}`);
    return ((i + shift) % abc.length) + 1;
  });
}

/** Numbers back to letters, undoing `shift`. Hebrew final forms come back as regular letters. */
export function decode(code: number[], lang: CipherLang, shift = 0): string {
  const abc = ALPHABET[lang];
  return code.map((n) => abc[(((n - 1 - shift) % abc.length) + abc.length) % abc.length]).join('');
}

export const formatCode = (code: number[]): string => code.join('-');

/** The key as readable lines, e.g. "א=1 · ב=2 · …". */
export function keyLines(lang: CipherLang, perLine = 8): string[] {
  const cells = ALPHABET[lang].map((c, i) => `${c}=${i + 1}`);
  const out: string[] = [];
  for (let i = 0; i < cells.length; i += perLine) out.push(cells.slice(i, i + perLine).join('  ·  '));
  return out;
}
