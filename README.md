<div dir="rtl">

# המסע הדיגיטלי להקמת מדינת ישראל

**BEN-GURION – DIGITAL TIME MISSION**: מהדורת בית הספר בן-גוריון של משחק החקירות ״בלש דיגיטלי״.

משחק דפדפן לתלמידי בית ספר יסודי בגילאי 8–13. התלמידים עוברים שבע תחנות, בודקים ראיות, פותרים משימות, מגישים דוח ומקבלים תעודה להדפסה. המשחק פועל בעברית ובאנגלית, במחשב, בטאבלט ובטלפון, וגם בלי חיבור לאינטרנט אחרי הביקור הראשון. שלוש חקירות נוספות של ״בלש דיגיטלי״ זמינות גם הן. התיקים DD-2041 ו-DD-2044 מושבתים; כדי להחזיר אותם, מוחקים את המזהה שלהם מ-`DISABLED` בקובץ `src/scenarios/index.ts`.

## התקנה והרצה

נדרש Node.js מגרסה 20 ומעלה.

</div>

```bash
npm ci               # התקנה
npm run dev          # הרצה לפיתוח: http://localhost:5173
npm run build        # בדיקת טיפוסים ובנייה לתיקיית dist
npm run preview      # צפייה בגרסה הבנויה: http://localhost:4173
npm run typecheck    # בדיקת טיפוסים
npm test             # בדיקות יחידה
npx playwright install chromium firefox webkit   # פעם אחת, לפני בדיקות הדפדפן
npm run test:e2e     # בדיקות מקצה לקצה
```

<div dir="rtl">

## מטרות לימודיות

| תחנה | מה לומדים |
| --- | --- |
| 1. מי הוא דוד בן-גוריון? | פרטים מרכזיים בחייו, ואיתור מידע בטקסט |
| 2. מסע בזמן | סידור אירועים לפי סדר כרונולוגי |
| 3. מגילת העצמאות | מתי והיכן הוכרזה המדינה, ועקרון שוויון הזכויות |
| 4. בלשי OSINT | מקור ראשוני ומשני, בדיקת מחבר, תאריך וראיות, והצלבת מידע |
| 5. סודות התמונה | מה נתוני EXIF מגלים, ולמה הם לא הוכחה |
| 6. מפת המשימה | תל אביב, בית העצמאות, ירושלים ושדה בוקר |
| 7. פיצוח הקוד הסודי | צופן אותיות ומספרים, וחשיבה לוגית |

## מסלולים

- **חוקרים צעירים (8–10)**: הוראות קצרות, שאלות בחירה, התאמות ורמזים ברורים.
- **חוקרים מתקדמים (11–13)**: חישוב והסקה, הצלבת טענות, איתור סתירות במטא-דאטה וצופן הזזה.

בכל מסלול 15 משימות ודוח מסכם, והניקוד המרבי זהה (1,300). לכל משימה שלושה רמזים, וכל רמז מוריד 15 נקודות. המחיר מופיע על הכפתור. התעודה ניתנת אחרי השלמת כל התחנות ובחירת המסקנה הנכונה.

## פרטיות ובטיחות

- אין חשבונות, מעקב, פרסומות או שירותי צד שלישי. ההתקדמות נשמרת רק בדפדפן שבו משחקים.
- כינוי השחקן אינו חובה. השם שמקלידים בתעודה לא נשמר בכלל.
- במחשב משותף, תלמיד שמשחק אחרי תלמיד אחר רואה את ההתקדמות שלו. אפשר לאפס בהגדרות.
- אתגרי הסייבר הם חידות מקומיות. המשחק לא מתחבר לשום מערכת ולא מבקש סיסמאות.

## עובדות לעומת חומר תרגול

כל ראיה במשימה מסומנת בתווית: ״עובדות היסטוריות״, ״חומר תרגול מומצא״ או ״מקורות חיצוניים״. **התמונה, נתוני ה-EXIF, רשימת המקורות לדוגמה, הטענות מהרשת והקודים הומצאו לתרגול.** התמונה היא איור שנוצר למשחק ולא צילום היסטורי.

## מקורות היסטוריים

העובדות נבדקו בדצמבר 2026 מול המקורות הבאים:

- נוסח ההכרזה, לפי העיתון הרשמי מס׳ 1: [ויקיטקסט](https://he.wikisource.org/wiki/%D7%94%D7%9B%D7%A8%D7%96%D7%94_%D7%A2%D7%9C_%D7%94%D7%A7%D7%9E%D7%AA_%D7%9E%D7%93%D7%99%D7%A0%D7%AA_%D7%99%D7%A9%D7%A8%D7%90%D7%9C)
- חיי בן-גוריון: [Wikipedia](https://en.wikipedia.org/wiki/David_Ben-Gurion)
- בית העצמאות: [Jewish Virtual Library](https://www.jewishvirtuallibrary.org/independence-hall)
- המעבר לשדה בוקר והצריף: [המועצה לשימור אתרי מורשת](https://shimur.org/sites/ben-gurions-hut-sde-boker/?lang=en), [JTA](https://www.jta.org/archive/ben-gurion-vacates-his-tel-aviv-home-leaves-for-negev-village)
- הצבעת האו״ם, 29 בנובמבר 1947: [Wikipedia](https://en.wikipedia.org/wiki/United_Nations_Partition_Plan_for_Palestine)
- הבחירות הראשונות, 25 בינואר 1949: [Wikipedia](https://en.wikipedia.org/wiki/1949_Israeli_Constituent_Assembly_election)
- הנשיא הראשון, חיים ויצמן: [Wikipedia](https://en.wikipedia.org/wiki/Chaim_Weizmann)

## עריכת התוכן

תוכן המשימה נמצא ב-`src/scenarios/he/ben-gurion-mission.ts` ובקובץ המקביל ב-`en`. כל שינוי במבנה או בתשובות חייב להופיע בשניהם, ובדיקות היחידה מוודאות זאת. הלוגו נמצא ב-`public/ben-gurion-school-logo.webp`.

</div>

---

# Digital Detective – Global Investigation

*Observe. Analyze. Connect the Evidence. Solve the Mystery.*

A single-player browser investigation game: digital forensics, OSINT, world exploration, mystery solving and final case reports. It runs on Windows desktops and laptops, Android phones and iPhones in Chrome, Edge, Firefox and Safari, and it can be installed as a Progressive Web App (PWA) that works offline.

It doesn't need a paid API or an account.

The game is bilingual: **Hebrew** (the default, right-to-left) and **English** (left-to-right). Switch with the עברית / English toggle on the title screen or in Settings; the choice is saved with your progress, and an open case carries over between languages. Technical evidence (EXIF fields, email headers, coordinates) keeps its original form in both. All case data is fictional and bundled with the game.

### Adding or editing text

- Interface strings are written inline as `L('עברית', 'English')` (from `src/i18n.ts`), which returns the string for the active language.
- Each case exists in two editions, `src/scenarios/he/` and `src/scenarios/en/`, with identical ids, tasks and answers. The World Explorer data is split the same way under `src/scenarios/explorer/`.
- A unit test checks that the two editions have the same structure and answers, so a change to one edition must be mirrored in the other.

## Features

- **Six complete investigations** (four enabled; DD-2041 and DD-2044 are switched off through `DISABLED` in `src/scenarios/index.ts`), each with a story, objectives, 6–9 evidence items, interactive tasks, hints, a final report and scoring:
  0. **BG-1948 The Digital Journey to the Founding of Israel**: the Ben-Gurion School mission, described in Hebrew above.
  1. **DD-2041 The Missing Photograph** (Tokyo): EXIF forensics, landmark identification, map pin and timestamp analysis.
  2. **DD-2042 The European Mystery** (Prague): photo-to-city matching, coordinates and route reconstruction.
  3. **DD-2043 The Lost Expedition** (southern Peru): corrupted GPS detection, timeline and last known position.
  4. **DD-2044 The Digital Identity** (international): email header analysis, SPF/DKIM, daylight saving time and spoof detection.
  5. **DD-2045 The World Heritage Mystery** (worldwide): six UNESCO sites, countries, historical periods and the world map.
- **Investigation workstation** with these modules: Case File, Evidence Center (zoom, read, inspect metadata, mark relevant, compare side by side), Analysis, World Map, Timeline, Deduction Board and Final Report.
- **Phaser 3 photo inspector**: pan and pinch-zoom, plus a scanner that reveals hidden details. **Phaser 3 deduction board**: drag evidence cards and pin strings between them.
- **Interactive world map** (d3-geo, Natural Earth data bundled offline): zoom, pan, select countries, drop pins, enter coordinates.
- **World Explorer**: randomised field missions on six continents.
- **Scoring**: identification 100, geography 50, evidence analysis 50, timeline 100, reasoning 100 and conclusion 200 points, plus an evidence-selection score and a time bonus. Penalties apply for wrong answers, hints and repeated failures. Each case earns a Bronze, Silver or Gold grade. Detective levels and a bureau ranking track overall progress.
- **16 achievements** (15 while DD-2041 and DD-2044 are off), a statistics screen, replayable cases with best scores kept, and autosave to `localStorage`.
- **Sound and music**: synthesised with the Web Audio API (no audio files), with on/off toggles.
- **Accessibility**: reduced motion and large text options, keyboard shortcuts, and list-based alternatives to the canvas and map interactions.

## Requirements

- Node.js 20 or later (developed on Node 26)
- npm 10 or later

## Installation

```bash
npm install
```

## Local development

```bash
npm run dev          # Vite dev server at http://localhost:5173
```

## Tests

```bash
npm test             # unit tests (Vitest): scoring, saves, data checks for all scenarios
npx playwright install chromium webkit firefox   # once, to download the test browsers
npm run test:e2e     # end-to-end tests (Playwright)
```

The end-to-end suite builds the game and plays every scenario through the real UI to a Gold grade. It also covers penalties, saving, restoring and resetting, and the World Explorer. It checks for horizontal overflow on every screen at 1366×768 and 1920×1080 (Chromium and Firefox), on a Pixel 7 (Android Chromium) and on an iPhone 13 (WebKit).

## Production build

```bash
npm run build        # type-check + build into dist/
npm run preview      # preview the build at http://localhost:4173
npm start            # serve dist/ with the bundled Express server (PORT, default 3000)
```

`dist/` is a fully static site. Every asset uses a relative path, so the game also works from a subfolder.

## Deployment

You can deploy to any static host:

- **Netlify or Cloudflare Pages**: set the build command to `npm run build` and the output directory to `dist`.
- **Vercel**: choose the Vite framework preset (output `dist`).
- **GitHub Pages**: run `npm run build` and publish the contents of `dist/` (for example with the `actions/deploy-pages` workflow). No base-path change is needed.
- **Your own server**: copy the project, then run `npm ci && npm run build && npm start` (Express serves `dist/` with an SPA fallback). Put it behind HTTPS so the PWA can be installed.

Players install the PWA from the browser menu ("Install app" on desktop and Android, "Add to Home Screen" on iOS). After the first visit, the service worker caches the game for offline play.

## Project structure

```
src/
  audio/        Web Audio sound engine
  components/   Shared UI (shell, modal, toasts, toggles)
  evidence/     SVG "photographs", evidence viewers, Phaser photo inspector
  game/         Types, answer checking, game state / autosave context
  map/          World map (d3-geo) and country data helpers
  scenarios/    One file per investigation + World Explorer data (pure data)
  scoring/      Points, grades, achievements, ranks
  screens/      Title, dashboard, missions, workstation, results, settings…
  storage/      Versioned localStorage save/migration
  styles/       Global CSS (dark navy / cyan theme, responsive layout)
  tasks/        Generic task renderer + Phaser deduction board
  utils/        Geo maths, formatting, seeded shuffle
tests/unit      Vitest
tests/e2e       Playwright
public/         PWA manifest, service worker, icons
index.js        Express production server
```

### Adding a new investigation

1. Create the case in both `src/scenarios/he/` and `src/scenarios/en/`; each file exports a `Scenario` (see `src/game/types.ts`). It needs evidence, tasks (`choice`, `mapCountry`, `mapPin`, `match`, `timeline`, `flag`, `deduction`, `elimination`) and a final report.
2. Export it from both `index.ts` files and add it to the `HE` and `EN` arrays in `src/scenarios/index.ts`.
3. Run `npm test`. The data checks catch broken references, unsolvable tasks and map coordinates that fall in the wrong country.

The engine, workstation, scoring and saving pick up new cases automatically. Optional extras: `levels` (age tracks), `stations` (a path with a guide), `certificate`, per-choice and per-task `feedback`, and `provenance` badges on evidence.

## Credits

- Country shapes: Natural Earth via [world-atlas](https://github.com/topojson/world-atlas) (public domain).
- Icons: [Lucide](https://lucide.dev) (ISC).
- Every illustration, story, person, organisation and document is original and fictional. Real places and historical facts are used for the geography.
