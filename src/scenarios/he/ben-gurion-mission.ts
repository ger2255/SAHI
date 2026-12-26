import type { Evidence, Scenario, Task } from '../../game/types';
import { encode, formatCode, keyLines } from '../../utils/cipher';

// Historical facts were checked in December 2026 against the sources listed in the "refs" evidence item.
// Everything marked provenance: 'demo' (photo file, source list, claims, codes) was invented for this exercise.

const field = (id: string, key: string, value: string) => ({ id, key, value });

const TEL_AVIV = { lat: 32.0853, lon: 34.7818 };
const JERUSALEM = { lat: 31.7683, lon: 35.2137 };
const SDE_BOKER = { lat: 30.8735, lon: 34.7925 };
const FOCUS = { lat: 31.55, lon: 34.95, zoom: 40 };

/** Tasks that are the same on both tracks. */
const bioMatch: Task = {
  id: 'bio-match', type: 'match', module: 'analysis', score: 'evidence', title: 'כרטיס היכרות',
  prompt: 'התאימו לכל שאלה את התשובה הנכונה מתוך התיק האישי.',
  left: [{ id: 'born', label: 'איפה נולד?' }, { id: 'aliyah', label: 'מתי עלה לארץ ישראל?' }, { id: 'role', label: 'מה היה תפקידו בממשלה הראשונה?' }, { id: 'home', label: 'לאן עבר לגור בסוף 1953?' }],
  right: [{ id: 'plonsk', label: 'בפלונסק' }, { id: 'y1906', label: 'בשנת 1906' }, { id: 'pm', label: 'ראש הממשלה' }, { id: 'sde', label: 'לקיבוץ שדה בוקר בנגב' }, { id: 'president', label: 'נשיא המדינה' }],
  pairs: { born: 'plonsk', aliyah: 'y1906', role: 'pm', home: 'sde' },
  hints: ['כל התשובות נמצאות בתיק האישי.', 'שימו לב: יש תשובה אחת מיותרת.', 'הנשיא הראשון היה חיים ויצמן, לא בן-גוריון.'],
  evidenceRefs: ['bio'], feedback: 'פתחו את התיק האישי וקראו שוב שורה אחר שורה.',
  explanation: 'בן-גוריון נולד בפלונסק, עלה לארץ ב-1906, היה ראש הממשלה הראשון ועבר לשדה בוקר בדצמבר 1953. הנשיא הראשון היה חיים ויצמן.',
};
const declarationFacts: Task = {
  id: 'declaration-facts', type: 'match', module: 'analysis', score: 'evidence', title: 'מתי, איפה ומי?',
  prompt: 'השלימו את פרטי יום ההכרזה.',
  left: [{ id: 'when', label: 'מתי?' }, { id: 'where', label: 'איפה?' }, { id: 'who', label: 'מי הכריז?' }],
  right: [{ id: 'may48', label: '14 במאי 1948, ה׳ באייר תש״ח' }, { id: 'nov47', label: '29 בנובמבר 1947' }, { id: 'ta', label: 'בתל אביב' }, { id: 'jlm', label: 'בירושלים' }, { id: 'bg', label: 'דוד בן-גוריון' }],
  pairs: { when: 'may48', where: 'ta', who: 'bg' },
  hints: ['התאריך והמקום כתובים בסוף המגילה.', 'ב-29 בנובמבר 1947 הייתה הצבעה באו״ם, עוד לפני ההכרזה.', 'ההכרזה התקיימה בעיר שלחוף הים.'],
  evidenceRefs: ['declaration', 'bio'], feedback: 'חפשו את התאריך ואת שם העיר בראיה ״מגילת העצמאות״.',
  explanation: 'דוד בן-גוריון הכריז על הקמת המדינה בתל אביב, ב-14 במאי 1948, ה׳ באייר תש״ח.',
};
const osintMatch: Task = {
  id: 'osint-match', type: 'match', module: 'analysis', score: 'evidence', title: 'איזה סוג מקור זה?',
  prompt: 'מקור ראשוני נוצר בזמן האירוע. מקור משני נכתב אחריו ומסכם אותו. מיינו את שלושת המקורות.',
  left: [{ id: 'a', label: 'מקור א׳: מסמך סרוק בארכיון' }, { id: 'b', label: 'מקור ב׳: פוסט אנונימי' }, { id: 'c', label: 'מקור ג׳: ערך באנציקלופדיה' }],
  right: [{ id: 'primary', label: 'מקור ראשוני' }, { id: 'secondary', label: 'מקור משני' }, { id: 'unverified', label: 'טענה לא מאומתת' }],
  pairs: { a: 'primary', b: 'unverified', c: 'secondary' },
  hints: ['שאלו: מתי נוצר המקור, בזמן האירוע או אחריו?', 'אנציקלופדיה מסכמת מידע שנאסף ממקורות אחרים.', 'לפוסט אין כותב ואין ראיה, ולכן אי אפשר לאמת אותו.'],
  evidenceRefs: ['sources'], feedback: 'בדקו לכל מקור מי כתב אותו, מתי ועל סמך מה.',
  explanation: 'מסמך מזמן האירוע הוא מקור ראשוני, אנציקלופדיה היא מקור משני, ופוסט אנונימי הוא טענה שצריך לאמת. חוקרים טובים משווים בין כמה מקורות.',
};
const exifTruth: Task = {
  id: 'exif-truth', type: 'choice', module: 'analysis', score: 'evidence', title: 'מה EXIF באמת מוכיח?',
  prompt: 'חבר אומר: ״לפי הנתונים שבקובץ, אני יודע בוודאות מי צילם ומתי.״ מה תענו לו?',
  options: [
    { id: 'sure', label: 'נכון, מה שכתוב בקובץ תמיד אמת.', feedback: 'אפשר לשנות נתוני EXIF בתוכנה פשוטה, ולכן הם לא תמיד אמת.' },
    { id: 'clue', label: 'זה רמז טוב, אבל אפשר לשנות אותו. צריך לבדוק גם מקורות אחרים.' },
    { id: 'useless', label: 'נתוני EXIF אף פעם לא עוזרים.', feedback: 'הם דווקא יכולים לעזור, כל עוד בודקים אותם מול ראיות נוספות.' },
  ],
  correct: ['clue'],
  hints: ['האם אפשר לשנות פרטים של קובץ?', 'חפשו בתמונה פרטים שלא מתאימים למה שכתוב.', 'רמז אחד לא מספיק. מה עושים איתו?'],
  evidenceRefs: ['photo'],
  explanation: 'נתוני EXIF הם רמז. אפשר לשנות אותם, והם לא מוכיחים לבדם שהתמונה אמיתית או מי צילם אותה.',
};
const placesMatch: Task = {
  id: 'places-match', type: 'match', module: 'map', score: 'geo', title: 'מה קרה בכל מקום?',
  prompt: 'התאימו כל מקום לתיאור שלו.',
  left: [{ id: 'ta', label: 'תל אביב' }, { id: 'hall', label: 'בית העצמאות' }, { id: 'jlm', label: 'ירושלים' }, { id: 'sde', label: 'שדה בוקר' }],
  right: [{ id: 'city', label: 'העיר שבה הוכרזה המדינה' }, { id: 'building', label: 'הבניין שבו נערך טקס ההכרזה' }, { id: 'knesset', label: 'עיר הבירה, שבה נמצאת הכנסת' }, { id: 'hut', label: 'הקיבוץ שבו נמצא הצריף של בן-גוריון' }],
  pairs: { ta: 'city', hall: 'building', jlm: 'knesset', sde: 'hut' },
  hints: ['קראו את ההסברים בראיה ״מפת המקומות״.', 'אחד המקומות הוא בניין בתוך עיר אחרת שברשימה.', 'הצריף נמצא בנגב.'],
  evidenceRefs: ['places'], feedback: 'ההסבר על כל מקום נמצא ב״מפת המקומות״.',
  explanation: 'המדינה הוכרזה בבית העצמאות שבתל אביב. הכנסת נמצאת בירושלים. הצריף של פולה ודוד בן-גוריון נשמר בשדה בוקר, ואפשר לבקר בו.',
};

const youngTasks: Task[] = [
  {
    id: 'who', type: 'choice', module: 'analysis', score: 'identification', title: 'מי הוא דוד בן-גוריון?',
    prompt: 'מה עשה בן-גוריון ביום הקמת המדינה?',
    options: [
      { id: 'a', label: 'הכריז על הקמת מדינת ישראל, והיה ראש הממשלה הראשון שלה.' },
      { id: 'b', label: 'נבחר לנשיא המדינה הראשון.', feedback: 'הנשיא הראשון היה חיים ויצמן.' },
      { id: 'c', label: 'כתב לבדו את כל מגילת העצמאות.', feedback: 'כמה אנשים עבדו על ניסוח המגילה, לא אדם אחד.' },
    ],
    correct: ['a'],
    hints: ['פתחו את התיק האישי וחפשו את התאריך 14 במאי 1948.', 'הוא עמד בראש הממשלה.', 'הנשיא הראשון היה אדם אחר: חיים ויצמן.'],
    evidenceRefs: ['bio'],
    explanation: 'דוד בן-גוריון הכריז על הקמת המדינה והיה ראש הממשלה הראשון של ישראל.',
  },
  bioMatch,
  {
    id: 'timeline', type: 'timeline', module: 'timeline', score: 'timeline', title: 'מסע בזמן',
    prompt: 'סדרו את האירועים: מה קרה קודם ומה קרה אחר כך?',
    items: [
      { id: 'birth', label: 'דוד בן-גוריון נולד', detail: '1886' },
      { id: 'aliyah', label: 'עלה לארץ ישראל', detail: '1906' },
      { id: 'state', label: 'הכרזת מדינת ישראל', detail: '1948' },
      { id: 'sde', label: 'עבר לשדה בוקר', detail: '1953' },
    ],
    order: ['birth', 'aliyah', 'state', 'sde'],
    hints: ['המספר הקטן ביותר הוא השנה המוקדמת ביותר.', 'התחילו בלידה, ב-1886.', 'האירוע האחרון הוא המעבר לשדה בוקר.'],
    evidenceRefs: ['bio'], feedback: 'השוו בין השנים: שנה קטנה יותר באה קודם.',
    explanation: 'הסדר הוא 1886, 1906, 1948 ו-1953. בן-גוריון היה בן 61 כשהכריז על המדינה.',
  },
  {
    id: 'declaration-clue', type: 'choice', module: 'analysis', score: 'reasoning', title: 'מה מבטיחה מגילת העצמאות?',
    prompt: 'איזו הבטחה חשובה כתובה במגילה?',
    options: [
      { id: 'equal', label: 'זכויות שוות לכל האזרחים, בלי הבדל דת, גזע ומין.' },
      { id: 'one', label: 'זכויות רק למי שנולד בעיר מסוימת.', feedback: 'המגילה מדברת על כל האזרחים, לא על עיר אחת.' },
      { id: 'none', label: 'אין במגילה שום דבר על זכויות.', feedback: 'קראו שוב: יש במגילה משפט שלם על שוויון זכויות.' },
    ],
    correct: ['equal'],
    hints: ['פתחו את הראיה ״מגילת העצמאות״.', 'חפשו את המילה ״שוויון״.', 'ההבטחה היא לכל האזרחים.'],
    evidenceRefs: ['declaration'],
    explanation: 'המגילה מבטיחה שוויון זכויות לכל אזרחי המדינה, בלי הבדל דת, גזע ומין.',
  },
  declarationFacts,
  {
    id: 'osint', type: 'choice', module: 'analysis', score: 'evidence', title: 'על איזה מקור כדאי לסמוך?',
    prompt: 'אתם רוצים לבדוק מה באמת קרה ב-1948. איפה כדאי להתחיל?',
    options: [
      { id: 'official', label: 'בארכיון רשמי, עם מסמך מקורי, תאריך ושם של מי שפרסם.' },
      { id: 'anonymous', label: 'בפוסט בלי שם כותב ובלי הוכחה.', feedback: 'אם לא יודעים מי כתב ועל סמך מה, אי אפשר לבדוק את המידע.' },
      { id: 'rumor', label: 'בהודעה שחבר העביר, ולא ידוע מי כתב אותה.', feedback: 'גם חבר טוב יכול להעביר טעות. חפשו את המקור.' },
    ],
    correct: ['official'],
    hints: ['שאלו: מי כתב את זה?', 'שאלו: יש תאריך ויש ראיה?', 'מסמך מקורי מאפשר לבדוק בעצמכם.'],
    evidenceRefs: ['sources'],
    explanation: 'OSINT הוא חקירה של מידע שגלוי לכולם. בודקים מי פרסם, מתי ועל סמך מה, ואז משווים למקור נוסף.',
  },
  osintMatch,
  {
    id: 'exif', type: 'flag', neutral: true, module: 'analysis', score: 'evidence', title: 'סודות התמונה',
    prompt: 'קובץ תמונה שומר פרטים שנקראים EXIF. בחרו את שלושת הפרטים שבאמת רשומים בקובץ.',
    items: [
      { id: 'date', source: 'EXIF', key: 'תאריך צילום', value: '2026-04-20 10:30' },
      { id: 'author', source: 'EXIF', key: 'שם הצלם', value: 'דוד בן-גוריון' },
      { id: 'device', source: 'EXIF', key: 'מכשיר', value: 'School Camera 01' },
      { id: 'event', source: 'EXIF', key: 'צולמה ב-1948?', value: 'כן' },
      { id: 'gps', source: 'EXIF', key: 'מיקום', value: 'תל אביב' },
    ],
    correct: ['date', 'device', 'gps'],
    hints: ['פתחו את ראיית התמונה והשוו בין הטבלה לבין הרשימה כאן.', 'EXIF יכול לשמור תאריך, מכשיר ומיקום.', 'ניחוש הוא לא פרט שרשום בקובץ.'],
    evidenceRefs: ['photo'], feedback: 'בחרו רק פרטים שמופיעים בטבלה של התמונה.',
    explanation: 'בקובץ רשומים תאריך, מכשיר ומיקום. שם הצלם והשנה 1948 הם ניחושים. כל הנתונים כאן הומצאו לתרגול.',
  },
  exifTruth,
  {
    id: 'map', type: 'mapPin', module: 'map', score: 'geo', title: 'איפה הוכרזה המדינה?',
    prompt: 'נעצו סיכה בתל אביב. שם נמצא בית העצמאות.',
    target: TEL_AVIV, radiusKm: 25, focus: FOCUS,
    hints: ['תל אביב נמצאת לחוף הים.', 'פתחו את ״מפת המקומות״ וראו איפה היא מסומנת.', 'אפשר גם להעתיק את המספרים מ״מפת המקומות״ לתיבות שמתחת למפה.'],
    evidenceRefs: ['places'], feedback: 'השוו למיקום שמסומן ב״מפת המקומות״.',
    explanation: 'המדינה הוכרזה בתל אביב, בבניין שברחוב רוטשילד 16. היום הוא נקרא בית העצמאות.',
  },
  {
    id: 'map-jerusalem', type: 'mapPin', module: 'map', score: 'geo', title: 'איפה ירושלים?',
    prompt: 'נעצו סיכה בירושלים, עיר הבירה.',
    target: JERUSALEM, radiusKm: 25, focus: FOCUS,
    hints: ['ירושלים נמצאת בהרים, רחוק מהים.', 'היא נמצאת מדרום-מזרח לתל אביב.', 'המספרים המדויקים נמצאים ב״מפת המקומות״.'],
    evidenceRefs: ['places'], feedback: 'השוו למיקום שמסומן ב״מפת המקומות״.',
    explanation: 'ירושלים היא בירת ישראל, ובה נמצאת הכנסת.',
  },
  {
    id: 'map-sde', type: 'mapPin', module: 'map', score: 'geo', title: 'איפה שדה בוקר?',
    prompt: 'נעצו סיכה בשדה בוקר, הקיבוץ שבו גר בן-גוריון.',
    target: SDE_BOKER, radiusKm: 25, focus: FOCUS,
    hints: ['שדה בוקר נמצאת בנגב.', 'הנגב נמצא בדרום הארץ.', 'המספרים המדויקים נמצאים ב״מפת המקומות״.'],
    evidenceRefs: ['places'], feedback: 'השוו למיקום שמסומן ב״מפת המקומות״.',
    explanation: 'בן-גוריון האמין שחשוב ליישב את הנגב, ועבר לגור בשדה בוקר.',
  },
  placesMatch,
  {
    id: 'cipher-key', type: 'match', module: 'analysis', score: 'evidence', title: 'מתחילים לפענח',
    prompt: 'כל מספר הוא אות. מצאו את האותיות בעזרת מפתח הצופן.',
    left: [{ id: 'n1', label: '5' }, { id: 'n2', label: '13' }, { id: 'n3', label: '4' }],
    right: [{ id: 'l1', label: 'ה' }, { id: 'l2', label: 'מ' }, { id: 'l3', label: 'ד' }, { id: 'l4', label: 'ל' }],
    pairs: { n1: 'l1', n2: 'l2', n3: 'l3' },
    hints: ['א=1, ב=2, ג=3. מה בא אחר כך?', 'פתחו את ״מעטפת הקוד הסודי״. כל המפתח שם.', 'האות ל היא 12, ולכן היא מיותרת.'],
    evidenceRefs: ['cipher'], feedback: 'בדקו כל מספר במפתח שבמעטפה.',
    explanation: '5 הוא ה, 13 הוא מ ו-4 הוא ד. יש לכם שלוש אותיות ראשונות!',
  },
  {
    id: 'cipher-task', type: 'choice', module: 'analysis', score: 'identification', title: 'פיצוח הקוד הסודי',
    prompt: `מהי המילה שמסתתרת בקוד ${formatCode(encode('המדינה', 'he'))}?`,
    options: [
      { id: 'a', label: 'המדינה' },
      { id: 'b', label: 'התקווה', feedback: 'האות השנייה בקוד היא 13. האם ת היא 13?' },
      { id: 'c', label: 'העצמאות', feedback: 'ספרו: בקוד יש שישה מספרים, ובמילה הזאת יש שבע אותיות.' },
    ],
    correct: ['a'],
    hints: ['ספרו כמה מספרים יש בקוד. זה מספר האותיות במילה.', 'שלוש האותיות הראשונות הן ה, מ, ד.', 'האות האחרונה זהה לאות הראשונה.'],
    evidenceRefs: ['cipher'],
    explanation: 'הקוד הוא ״המדינה״. זה צופן שהמצאנו למשחק, ולא צופן היסטורי.',
  },
];

const advancedTasks: Task[] = [
  {
    id: 'age', type: 'choice', module: 'analysis', score: 'identification', title: 'בן כמה היה?',
    prompt: 'בן כמה היה דוד בן-גוריון ביום שבו הכריז על הקמת המדינה? חשבו לפי התאריכים המדויקים.',
    options: [
      { id: 'a61', label: '61' },
      { id: 'a62', label: '62', feedback: 'זה ההפרש בין השנים. האם יום ההולדת שלו באותה שנה כבר עבר?' },
      { id: 'a42', label: '42', feedback: 'זה מספר השנים מאז שעלה לארץ, לא הגיל שלו.' },
    ],
    correct: ['a61'],
    hints: ['צריך שני תאריכים מלאים: יום הלידה ויום ההכרזה.', '1948 פחות 1886 הם 62. אבל באיזה חודש נולד?', 'במאי 1948 הוא עוד לא חגג יום הולדת באותה שנה.'],
    evidenceRefs: ['bio', 'declaration'],
    explanation: 'הוא נולד ב-16 באוקטובר 1886. ב-14 במאי 1948 יום ההולדת של אותה שנה עוד לא הגיע, ולכן הוא היה בן 61.',
  },
  bioMatch,
  {
    id: 'timeline-adv', type: 'timeline', module: 'timeline', score: 'timeline', title: 'מסע בזמן: שישה אירועים',
    prompt: 'סדרו את האירועים מהמוקדם למאוחר. התאריכים לא מופיעים כאן, וצריך לאתר אותם בראיות.',
    items: [
      { id: 'birth', label: 'דוד בן-גוריון נולד' },
      { id: 'aliyah', label: 'בן-גוריון עלה לארץ ישראל' },
      { id: 'un', label: 'האו״ם הצביע על תוכנית החלוקה' },
      { id: 'state', label: 'הכרזת מדינת ישראל' },
      { id: 'vote', label: 'הבחירות הכלליות הראשונות בישראל' },
      { id: 'sde', label: 'בן-גוריון עבר לשדה בוקר' },
    ],
    order: ['birth', 'aliyah', 'un', 'state', 'vote', 'sde'],
    hints: ['פתחו את ״יומן האירועים״. הרשומות שם מעורבבות.', 'ההצבעה באו״ם הייתה לפני ההכרזה.', 'הבחירות התקיימו כשהמדינה כבר הייתה קיימת, ולפני המעבר לשדה בוקר.'],
    evidenceRefs: ['events', 'bio'], feedback: 'רשמו לעצמכם שנה ליד כל אירוע, ואז השוו.',
    explanation: 'לידה ב-1886, עלייה ב-1906, הצבעת האו״ם ב-29 בנובמבר 1947, ההכרזה ב-14 במאי 1948, הבחירות ב-25 בינואר 1949 והמעבר לשדה בוקר בדצמבר 1953.',
  },
  {
    id: 'principles', type: 'choice', multi: true, module: 'analysis', score: 'reasoning', title: 'מה כתוב במגילה, ומה לא?',
    prompt: 'בחרו את שלושת העקרונות שמופיעים במגילת העצמאות.',
    options: [
      { id: 'equal', label: 'שוויון זכויות לכל האזרחים, בלי הבדל דת, גזע ומין' },
      { id: 'capital', label: 'קביעת עיר הבירה' },
      { id: 'freedom', label: 'חופש דת, מצפון, לשון, חינוך ותרבות' },
      { id: 'pm', label: 'מינוי בן-גוריון לראש הממשלה' },
      { id: 'holy', label: 'שמירה על המקומות הקדושים של כל הדתות' },
    ],
    correct: ['equal', 'freedom', 'holy'],
    hints: ['חפשו עקרונות, לא החלטות על אנשים או על ערים.', 'המגילה לא קובעת מהי עיר הבירה.', 'בן-גוריון חתום על המגילה, אבל לא כתוב בה מה תפקידו.'],
    evidenceRefs: ['declaration'], feedback: 'יש דברים נכונים היסטורית שפשוט לא כתובים במסמך הזה.',
    explanation: 'המגילה מבטיחה שוויון, חופש ושמירה על המקומות הקדושים. עיר הבירה ותפקידו של בן-גוריון לא כתובים בה. חוקרים מבדילים בין מה שנכון לבין מה שהמסמך אומר.',
  },
  declarationFacts,
  {
    id: 'osint-claims', type: 'elimination', module: 'board', score: 'evidence', title: 'בלשי OSINT: הטענה ששרדה',
    prompt: 'ארבע טענות הגיעו מהרשת. הצליבו אותן עם התיק האישי ועם המגילה, ופסלו כל טענה שהראיות סותרות.',
    theories: [
      { id: 'jlm', label: 'המדינה הוכרזה בירושלים.', detail: 'במגילה כתוב: תל אביב.' },
      { id: 'ok', label: 'המדינה הוכרזה בתל אביב ב-14 במאי 1948.', detail: 'שני מקורות שונים מאשרים זאת.' },
      { id: 'y49', label: 'המדינה הוכרזה אחרי הבחירות של 1949.', detail: 'הבחירות התקיימו כשמונה חודשים אחרי ההכרזה.' },
      { id: 'pres', label: 'בן-גוריון היה הנשיא הראשון.', detail: 'הנשיא הראשון היה חיים ויצמן. בן-גוריון היה ראש הממשלה.' },
    ],
    keep: 'ok',
    hints: ['בדקו כל טענה לחוד: מקום, תאריך ותפקיד.', 'המקום והתאריך כתובים בסוף המגילה.', 'אחרי הבדיקה צריכה להישאר טענה אחת בלבד.'],
    evidenceRefs: ['claims', 'declaration', 'bio', 'events'], feedback: 'טענה נפסלת רק אם ראיה סותרת אותה. איזו ראיה בדקתם?',
    explanation: 'רק טענה אחת מתאימה גם למגילה וגם לתיק האישי. להשוואה כזאת בין מקורות קוראים הצלבת מידע.',
  },
  osintMatch,
  {
    id: 'exif-adv', type: 'flag', module: 'analysis', score: 'evidence', title: 'סודות התמונה: מה לא מסתדר?',
    prompt: 'השולח טוען שהתמונה צולמה ביום ההכרזה, וגם בקובץ כתוב 1948. סמנו את שלושת הפרטים שמראים שהטענה לא יכולה להיות נכונה.',
    items: [
      { id: 'title', source: 'EXIF', key: 'ImageDescription', value: 'Tel Aviv street' },
      { id: 'model', source: 'EXIF', key: 'Model', value: 'School Digital Camera 01' },
      { id: 'orientation', source: 'EXIF', key: 'Orientation', value: 'Horizontal' },
      { id: 'modified', source: 'EXIF', key: 'ModifyDate', value: '2026:04:21 09:15:00' },
      { id: 'software', source: 'EXIF', key: 'Software', value: 'Learning Photo Lab' },
    ],
    correct: ['model', 'modified', 'software'],
    hints: ['שאלו על כל פרט: האם זה היה קיים ב-1948?', 'ב-1948 צילמו בסרט צילום, בלי מחשבים.', 'שורה אחת מראה מתי הקובץ שונה.'],
    evidenceRefs: ['photo-adv', 'photo'], feedback: 'חפשו פרטים שלא היו יכולים להתקיים ב-1948.',
    explanation: 'מצלמה דיגיטלית, תוכנת עריכה ותאריך שינוי מ-2026 לא מתאימים ל-1948. מישהו כתב בקובץ תאריך צילום שקרי. כל הנתונים הומצאו לתרגול.',
  },
  exifTruth,
  {
    id: 'map', type: 'mapPin', module: 'map', score: 'geo', title: 'יעד ראשון',
    prompt: 'חידה: עיר לחוף הים, ובה בניין ברחוב רוטשילד 16 שבו נולדה מדינה. נעצו שם סיכה.',
    target: TEL_AVIV, radiusKm: 15, focus: FOCUS,
    hints: ['באיזו עיר נחתמה המגילה?', 'בדקו את הכתובת ב״מפת המקומות״.', 'אפשר להקליד את הקואורדינטות במקום ללחוץ על המפה.'],
    evidenceRefs: ['places', 'declaration'], feedback: 'הגדילו את המפה ודייקו, או השתמשו בקואורדינטות.',
    explanation: 'תל אביב. הבניין היה ביתו של מאיר דיזנגוף, ראש העיר הראשון, ואחר כך מוזיאון. היום הוא בית העצמאות.',
  },
  {
    id: 'map-jerusalem', type: 'mapPin', module: 'map', score: 'geo', title: 'יעד שני',
    prompt: 'חידה: עיר בהרים שבה יושבת הכנסת. נעצו שם סיכה.',
    target: JERUSALEM, radiusKm: 15, focus: FOCUS,
    hints: ['באיזו עיר נמצאת הכנסת?', 'היא נמצאת כ-55 ק״מ מדרום-מזרח לתל אביב.', 'הקואורדינטות נמצאות ב״מפת המקומות״.'],
    evidenceRefs: ['places'], feedback: 'הגדילו את המפה ודייקו, או השתמשו בקואורדינטות.',
    explanation: 'ירושלים היא בירת ישראל, ובה נמצאת הכנסת.',
  },
  {
    id: 'map-sde', type: 'mapPin', module: 'map', score: 'geo', title: 'יעד שלישי',
    prompt: 'חידה: קיבוץ בנגב, ובו צריף פשוט שבו גר ראש ממשלה. נעצו שם סיכה.',
    target: SDE_BOKER, radiusKm: 15, focus: FOCUS,
    hints: ['לאן עבר בן-גוריון ב-1953?', 'המקום נמצא מדרום לבאר שבע.', 'הקואורדינטות נמצאות ב״מפת המקומות״.'],
    evidenceRefs: ['places', 'bio'], feedback: 'הגדילו את המפה ודייקו, או השתמשו בקואורדינטות.',
    explanation: 'שדה בוקר. בן-גוריון רצה לתת דוגמה אישית ליישוב הנגב.',
  },
  placesMatch,
  {
    id: 'cipher-shift', type: 'choice', module: 'analysis', score: 'evidence', title: 'מוצאים את המפתח',
    prompt: 'לפי המעטפה המתקדמת, מפתח ההזזה הוא ספרת האחדות של השנה שבה עבר בן-גוריון לשדה בוקר. מהו המפתח?',
    options: [
      { id: 'k3', label: '3' },
      { id: 'k6', label: '6', feedback: 'זו ספרת האחדות של שנת העלייה, 1906.' },
      { id: 'k8', label: '8', feedback: 'זו ספרת האחדות של שנת ההכרזה, 1948.' },
    ],
    correct: ['k3'],
    hints: ['ספרת האחדות היא הספרה האחרונה.', 'שנת המעבר מופיעה בתיק האישי.', 'המעבר היה בדצמבר 1953.'],
    evidenceRefs: ['cipher-adv', 'bio'],
    explanation: 'בן-גוריון עבר לשדה בוקר ב-1953, ולכן כל אות הוזזה שלושה מקומות קדימה.',
  },
  {
    id: 'cipher-word', type: 'choice', module: 'analysis', score: 'identification', title: 'פיצוח צופן ההזזה',
    prompt: `פענחו את הקוד ${formatCode(encode('עצמאות', 'he', 3))}. הפחיתו מכל מספר את המפתח, ואז המירו לאות.`,
    options: [
      { id: 'w1', label: 'מדינות', feedback: 'בדקו את המספר הראשון: אחרי ההפחתה מתקבל 16. איזו אות היא 16?' },
      { id: 'w2', label: 'עצמאות' },
      { id: 'w3', label: 'בחירות', feedback: 'בדקו את המספר הראשון: אחרי ההפחתה מתקבל 16. איזו אות היא 16?' },
      { id: 'w4', label: 'עתידות', feedback: 'האות הראשונה נכונה. המשיכו למספר השני: 21 פחות 3.' },
    ],
    correct: ['w2'],
    hints: ['דוגמה: 19 פחות 3 הם 16, והאות ה-16 היא ע.', 'אם יוצא אפס, חוזרים לסוף האלפבית: 0 הוא ת.', 'האות השנייה היא 21 פחות 3, כלומר האות ה-18.'],
    evidenceRefs: ['cipher-adv', 'cipher'],
    explanation: 'המילה היא ״עצמאות״. צופן הזזה הוא רעיון עתיק, אבל הקוד הזה הומצא במיוחד למשחק.',
  },
];

const advancedEvidence: Evidence[] = [
  {
    id: 'events', title: 'יומן האירועים', kind: 'log', provenance: 'history', summary: 'רשומות עם תאריכים. הסדר התבלבל!',
    rows: [
      { time: '25 בינואר 1949', text: 'הבחירות הכלליות הראשונות במדינת ישראל.' },
      { time: '16 באוקטובר 1886', text: 'דוד בן-גוריון נולד בפלונסק.' },
      { time: '29 בנובמבר 1947', text: 'העצרת הכללית של האו״ם הצביעה בעד תוכנית החלוקה.' },
      { time: 'דצמבר 1953', text: 'בן-גוריון עבר לשדה בוקר.' },
      { time: '14 במאי 1948', text: 'הכרזת מדינת ישראל בתל אביב.' },
      { time: '1906', text: 'בן-גוריון עלה לארץ ישראל.' },
    ],
  },
  {
    id: 'claims', title: 'טענות מהרשת', kind: 'log', provenance: 'demo', summary: 'ארבע טענות בלי שם כותב. אחת נכונה, והשאר שגויות.',
    rows: [
      { time: 'טענה 1', text: 'המדינה הוכרזה בירושלים.' },
      { time: 'טענה 2', text: 'המדינה הוכרזה בתל אביב ב-14 במאי 1948.' },
      { time: 'טענה 3', text: 'המדינה הוכרזה אחרי הבחירות של 1949.' },
      { time: 'טענה 4', text: 'בן-גוריון היה הנשיא הראשון.' },
    ],
  },
  {
    id: 'photo-adv', title: 'עותק חשוד של התמונה', kind: 'metadata', provenance: 'demo', summary: 'אותה תמונה הגיעה משולח אחר, עם נתוני EXIF שונים.',
    fields: [field('t', 'ImageDescription', 'Tel Aviv street'), field('d', 'DateTimeOriginal', '1948:05:14 16:00:00'), field('m', 'Model', 'School Digital Camera 01'), field('o', 'Orientation', 'Horizontal'), field('s', 'Software', 'Learning Photo Lab'), field('md', 'ModifyDate', '2026:04:21 09:15:00')],
    body: ['הנתונים הומצאו לתרגול. הם מראים כמה קל לכתוב בקובץ תאריך לא נכון.'],
  },
  {
    id: 'cipher-adv', title: 'המעטפה המתקדמת', kind: 'document', provenance: 'demo', summary: 'צופן הזזה: כל אות זזה קדימה באלפבית.',
    body: [
      `הקוד: ${formatCode(encode('עצמאות', 'he', 3))}`,
      'המפתח: ספרת האחדות של השנה שבה עבר בן-גוריון לשדה בוקר.',
      'איך מפענחים? מפחיתים מכל מספר את המפתח, ומחפשים את האות במפתח האותיות. אם יוצא 0, חוזרים לסוף האלפבית, לאות ת.',
      ...keyLines('he'),
    ],
  },
];

/** Educational mission for ages 8-13. The base scenario is the young track; `levels` holds the advanced one. */
export const benGurionMission: Scenario = {
  id: 'ben-gurion-digital-mission',
  caseNumber: 'BG-1948',
  title: 'המסע הדיגיטלי להקמת מדינת ישראל',
  location: 'תל אביב, ירושלים ושדה בוקר',
  region: 'Asia',
  coords: TEL_AVIV,
  difficulty: 'Rookie',
  categories: ['osint', 'forensics', 'mystery', 'explorer', 'report'],
  parMinutes: 30,
  tagline: 'שבע תחנות, תיק ראיות אחד ומשימה היסטורית: לגלות איך הוקמה מדינת ישראל.',
  coverArt: 'telavivhall',
  certificate: true,
  intro: [
    'ברוכים הבאים לחדר החקירות של בית הספר בן-גוריון! קיבלתם משימה מיוחדת: לגלות איך הוקמה מדינת ישראל.',
    'תעברו שבע תחנות. בכל תחנה תבדקו ראיות, תפתרו משימות ותאספו נקודות. בסוף תכתבו דוח ותקבלו תעודה.',
    'כל הקודים והתמונות הם תרגילים שפועלים רק כאן במשחק. לא צריך למסור שום פרט אישי, ולעולם לא מנסים קודים או סיסמאות באתרים אמיתיים.',
  ],
  objectives: [
    'להכיר את דוד בן-גוריון.',
    'לסדר אירועים היסטוריים על ציר הזמן.',
    'לגלות מה מבטיחה מגילת העצמאות.',
    'לבדוק אם מקור מידע אמין.',
    'להבין מה נתוני תמונה מגלים, ומה לא.',
    'לאתר מקומות חשובים על המפה.',
    'לפצח קוד סודי.',
  ],
  stations: [
    { id: 's1', title: 'מי הוא דוד בן-גוריון?', guide: 'היי, אני עומר! קודם כול נכיר את האיש שעל שמו נקרא בית הספר. פתחו את התיק האישי וחפשו את הפרטים החשובים.', tasks: ['who', 'age', 'bio-match'] },
    { id: 's2', title: 'מסע בזמן', guide: 'התחלה מצוינת! עכשיו קצת סדר: מה קרה קודם ומה קרה אחר כך? השנים יעזרו לכם.', tasks: ['timeline', 'timeline-adv'] },
    { id: 's3', title: 'מגילת העצמאות', guide: 'הגענו למסמך חשוב במיוחד. קראו לאט, וחפשו מה הוא מבטיח לאנשים.', tasks: ['declaration-clue', 'principles', 'declaration-facts'] },
    { id: 's4', title: 'בלשי OSINT', guide: 'לא כל מה שכתוב ברשת נכון. לפני שמאמינים שואלים: מי כתב, מתי, ואיך הוא יודע?', tasks: ['osint', 'osint-claims', 'osint-match'] },
    { id: 's5', title: 'סודות התמונה', guide: 'הגדילו את התמונה והסתכלו היטב. יש בה דברים שלא היו ב-1948. תצליחו למצוא אותם?', tasks: ['exif', 'exif-adv', 'exif-truth'] },
    { id: 's6', title: 'מפת המשימה', guide: 'יוצאים לשטח! ״מפת המקומות״ תעזור לכם למצוא כל יעד.', tasks: ['map', 'map-jerusalem', 'map-sde', 'places-match'] },
    { id: 's7', title: 'פיצוח הקוד הסודי', guide: 'תחנה אחרונה! מאחורי המספרים מסתתרת מילה. עבדו לאט, אות אחרי אות.', tasks: ['cipher-key', 'cipher-task', 'cipher-shift', 'cipher-word'] },
  ],
  evidence: [
    {
      id: 'bio', title: 'תיק אישי: דוד בן-גוריון', kind: 'document', provenance: 'history', summary: 'האיש שהכריז על הקמת המדינה.',
      body: ['דוד בן-גוריון נולד בעיר פלונסק, שהייתה אז חלק מהאימפריה הרוסית. שם המשפחה שלו בילדותו היה גרין.', 'הוא עלה לארץ ישראל בשנת 1906 ונעשה אחד ממנהיגי היישוב היהודי.', 'ב-14 במאי 1948 הכריז על הקמת מדינת ישראל, והיה ראש הממשלה הראשון שלה.', 'בדצמבר 1953 עבר עם אשתו פולה לצריף פשוט בקיבוץ שדה בוקר שבנגב.'],
      fields: [field('birth', 'תאריך לידה', '16 באוקטובר 1886'), field('aliyah', 'עלייה לארץ', '1906'), field('declaration', 'הכרזת המדינה', '14 במאי 1948'), field('sde', 'מעבר לשדה בוקר', 'דצמבר 1953')],
    },
    {
      id: 'declaration', title: 'מגילת העצמאות', kind: 'document', provenance: 'history', summary: 'הרעיונות המרכזיים, במילים פשוטות. שמה הרשמי: ״הכרזה על הקמת מדינת ישראל״.',
      body: ['המגילה מכריזה על הקמת מדינה יהודית בארץ ישראל, היא מדינת ישראל.', 'היא מבטיחה שוויון זכויות חברתי ומדיני לכל האזרחים, בלי הבדל דת, גזע ומין.', 'היא מבטיחה חופש דת, מצפון, לשון, חינוך ותרבות, ושמירה על המקומות הקדושים של כל הדתות.', 'היא אומרת שהמדינה תהיה פתוחה לעלייה יהודית.', 'בסוף המגילה כתובים המקום והתאריך, ואחריהם החתימות. דוד בן-גוריון הוא הראשון ברשימת החותמים.'],
      fields: [field('date', 'תאריך', '14 במאי 1948, ה׳ באייר תש״ח'), field('place', 'מקום', 'תל אביב'), field('promise', 'עיקרון חשוב', 'שוויון זכויות לכל האזרחים')],
    },
    {
      id: 'photo', title: 'התמונה המסתורית', kind: 'photo', provenance: 'demo', art: 'telavivhall', summary: 'איור שמשמש כתמונת תרגול, עם נתוני EXIF מומצאים.',
      hotspots: [
        { id: 'scooter', x: 588, y: 440, r: 46, label: 'קורקינט חשמלי', detail: 'ב-1948 לא היו קורקינטים חשמליים. התמונה לא יכולה להיות משם.' },
        { id: 'camera', x: 192, y: 180, r: 28, label: 'מצלמת אבטחה', detail: 'גם מצלמות כאלה הגיעו שנים רבות אחרי 1948.' },
        { id: 'flags', x: 418, y: 88, r: 40, label: 'דגלי ישראל', detail: 'דגל יכול להתאים לשנים רבות, ולכן הוא לא מוכיח תאריך.' },
      ],
      body: ['הגדילו את התמונה וחפשו פרטים שלא היו ב-1948.', 'התמונה והנתונים נוצרו במיוחד למשחק. זה לא צילום היסטורי.'],
      fields: [field('filename', 'שם הקובץ', 'independence-hall-demo.jpg'), field('date', 'תאריך צילום', '2026-04-20 10:30'), field('device', 'מכשיר', 'School Camera 01'), field('gps', 'מיקום', 'תל אביב'), field('software', 'תוכנה', 'Learning Photo Lab')],
    },
    {
      id: 'sources', title: 'יומן OSINT: שלושה מקורות', kind: 'log', provenance: 'demo', summary: 'שלושה מקורות לדוגמה, שהומצאו לתרגול. על מי אפשר לסמוך?',
      rows: [
        { time: 'מקור א׳', text: 'אתר של ארכיון רשמי: מסמך סרוק מ-1948, עם תאריך ושם המפרסם.' },
        { time: 'מקור ב׳', text: 'פוסט ברשת חברתית: אין שם כותב, אין קישור, ויש טענה מפתיעה.' },
        { time: 'מקור ג׳', text: 'ערך באנציקלופדיה: נכתב שנים אחרי האירוע, ומפרט על אילו מקורות הסתמך.' },
      ],
    },
    {
      id: 'places', title: 'מפת המקומות', kind: 'map', provenance: 'history', summary: 'המקומות החשובים במסע, עם הסבר קצר על כל אחד.',
      fields: [
        field('ta', 'תל אביב', 'כאן הוכרזה מדינת ישראל.'),
        field('hall', 'בית העצמאות', 'הבניין ברחוב רוטשילד 16 בתל אביב שבו נערך הטקס. היום הוא מוזיאון.'),
        field('jlm', 'ירושלים', 'בירת ישראל. כאן נמצאת הכנסת.'),
        field('sde', 'שדה בוקר', 'קיבוץ בנגב. כאן גר בן-גוריון, והצריף שלו פתוח למבקרים.'),
      ],
      points: [{ ...TEL_AVIV, label: 'תל אביב' }, { ...JERUSALEM, label: 'ירושלים' }, { ...SDE_BOKER, label: 'שדה בוקר' }],
      mapZoom: 40,
    },
    {
      id: 'cipher', title: 'מעטפת הקוד הסודי', kind: 'document', provenance: 'demo', summary: 'פתק עם מספרים, ומפתח שהופך אותם לאותיות.',
      body: [`הקוד: ${formatCode(encode('המדינה', 'he'))}`, 'המפתח: לכל אות יש מספר, לפי הסדר באלפבית.', ...keyLines('he')],
    },
    {
      id: 'refs', title: 'למורים ולסקרנים: מאיפה המידע?', kind: 'log', provenance: 'sources', summary: 'המקורות האמיתיים שלפיהם נבדקו העובדות במשחק.',
      rows: [
        { time: 'נוסח ההכרזה', text: 'ויקיטקסט, לפי העיתון הרשמי מס׳ 1: he.wikisource.org, ״הכרזה על הקמת מדינת ישראל״' },
        { time: 'חיי בן-גוריון', text: 'en.wikipedia.org/wiki/David_Ben-Gurion' },
        { time: 'בית העצמאות', text: 'jewishvirtuallibrary.org/independence-hall' },
        { time: 'שדה בוקר', text: 'המועצה לשימור אתרים: shimur.org/sites/ben-gurions-hut-sde-boker' },
        { time: 'הצבעת האו״ם', text: 'en.wikipedia.org/wiki/United_Nations_Partition_Plan_for_Palestine' },
        { time: 'בחירות 1949', text: 'en.wikipedia.org/wiki/1949_Israeli_Constituent_Assembly_election' },
      ],
    },
  ],
  tasks: youngTasks,
  report: {
    prompt: 'מה למדנו במסע? בחרו את המסקנה שהראיות תומכות בה.',
    options: [
      { id: 'a', label: 'בן-גוריון הכריז על המדינה בתל אביב ב-1948, המגילה מבטיחה שוויון, וחוקר טוב בודק כל מקור.' },
      { id: 'b', label: 'אם בתמונה רשומים תאריך ומקום, היא תמיד אמיתית.' },
      { id: 'c', label: 'אפשר להאמין לכל הודעה, גם אם לא יודעים מי כתב אותה.' },
    ],
    correct: 'a', requiredEvidence: ['bio', 'declaration', 'sources'], acceptableEvidence: ['photo', 'places', 'cipher', 'refs'],
    explanation: 'התיק האישי והמגילה מספרים מה קרה, ויומן המקורות מלמד איך לבדוק את זה. כך בונים מסקנה: עובדות, ראיות והשוואה.',
  },
  levels: [
    { id: 'young', label: 'חוקרים צעירים', ages: 'גילאי 8–10', description: 'הוראות קצרות, חידות קלות ורמזים ברורים.' },
    {
      id: 'advanced', label: 'חוקרים מתקדמים', ages: 'גילאי 11–13', description: 'הצלבת מקורות, ניתוח מטא-דאטה וצופן מורכב יותר.',
      parMinutes: 35, difficulty: 'Agent', tasks: advancedTasks, extraEvidence: advancedEvidence,
      report: {
        prompt: 'בחרו את המסקנה שכל חלקיה נתמכים בראיות.',
        options: [
          { id: 'a', label: 'המדינה הוכרזה בתל אביב ב-14 במאי 1948. גם המגילה וגם התיק האישי מאשרים זאת, ואילו תאריך שרשום בקובץ תמונה דורש אימות נוסף.' },
          { id: 'b', label: 'המדינה הוכרזה ב-14 במאי 1948, והתמונה החשודה מוכיחה זאת, כי התאריך הזה רשום בה.' },
          { id: 'c', label: 'המגילה קבעה את ירושלים כבירה ומינתה את בן-גוריון לראש הממשלה.' },
        ],
        correct: 'a', requiredEvidence: ['bio', 'declaration', 'photo-adv'], acceptableEvidence: ['photo', 'sources', 'events', 'claims', 'places', 'refs'],
        explanation: 'במסקנה ב׳ התאריך נכון, אבל ההוכחה גרועה: הנתונים בתמונה זויפו. מסקנה ג׳ מייחסת למגילה דברים שלא כתובים בה. רק מסקנה א׳ נשענת על שני מקורות שמאשרים זה את זה.',
      },
    },
  ],
  epilogue: 'כל הכבוד, חוקרים! גיליתם איך הוקמה המדינה, ולמדתם לבדוק, להשוות ולחשוב לפני שמסיקים מסקנות.',
};
