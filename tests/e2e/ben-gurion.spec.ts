import { expect, test, type Page } from '@playwright/test';
import { SCENARIO_EDITIONS, atLevel } from '../../src/scenarios';
import { maxScore } from '../../src/scoring/score';
import { newPlayer, noHorizontalOverflow, openModule, playCase, setTestLang, solveTask } from './helpers';

const ID = 'ben-gurion-digital-mission';
const mission = SCENARIO_EDITIONS.he.find((s) => s.id === ID)!;
const advanced = atLevel(mission, 'advanced');
const FOOTER = ['נוצר בהוקרה וההערכה לצוותים החינוכיים של בית הספר על פועלם לחינוך הדור הבא של מדינת ישראל !', 'נוצר באמצעות Claude Code ע"י גרשון רביד'];

async function branded(page: Page) {
  for (const line of FOOTER) await expect(page.locator('.school-footer').getByText(line, { exact: true })).toBeVisible();
  const logo = page.getByAltText(/לוגו בית הספר/).first();
  await expect(logo).toBeVisible();
  // Loaded, and shown in its original proportions.
  await expect.poll(() => logo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(628);
  const box = (await logo.boundingBox())!;
  expect(box.width / box.height).toBeCloseTo(628 / 163, 1);
}

async function startMission(page: Page, track = /חוקרים צעירים/) {
  await page.goto('/');
  await page.getByRole('button', { name: /יוצאים למסע/ }).click();
  await page.getByRole('button', { name: /תחילת הקריירה/ }).click();
  await page.getByRole('button', { name: track }).click();
  await page.getByRole('button', { name: /תחילת החקירה/ }).click();
}

test.beforeEach(() => setTestLang('he'));

test('opening screen leads into the mission without asking for a name @mobile', async ({ page }) => {
  await page.goto('/');
  await branded(page);
  await noHorizontalOverflow(page, 'title');
  await startMission(page);
  await branded(page);
  await expect(page.locator('.station')).toHaveCount(7);
  await noHorizontalOverflow(page, 'mission');
  await page.getByRole('button', { name: /תחנה 1:/ }).click();
  const card = page.locator('#task-who');
  await expect(card).toBeInViewport();
  // A wrong answer explains itself.
  await card.getByRole('button', { name: /נבחר לנשיא/ }).click();
  await card.getByRole('button', { name: /בדיקת התשובה/ }).click();
  await expect(card.getByText(/חיים ויצמן/)).toBeVisible();
  await solveTask(page, mission.tasks[0]);
  await expect(card.getByText('+80 נק׳')).toBeVisible();
});

for (const [level, s] of [['young', mission], ['advanced', advanced]] as const) {
  test(`the ${level} track can be completed for Gold, with a certificate @mobile`, async ({ page }) => {
    await newPlayer(page);
    await page.getByRole('button', { name: /בחירת משימה/ }).click();
    await playCase(page, s, level);
    await expect(page.locator('.score-big')).toHaveText(String(maxScore(s)));
    await expect(page.locator('.certificate')).toContainText(s.levels!.find((l) => l.id === level)!.label);
    await page.getByLabel(/שם לתעודה/).fill('כוכב');
    await expect(page.locator('.certificate-name')).toHaveText('כוכב');
    await noHorizontalOverflow(page, 'results');
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('כוכב');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.certificate')).toBeVisible();
    await expect(page.locator('.topbar')).toBeHidden();
  });
}

test('pausing stops the clock, and switching track asks before restarting', async ({ page }) => {
  await startMission(page);
  await page.getByRole('button', { name: /השהיית המשחק/ }).click();
  const clock = page.locator('.timer');
  const before = await clock.textContent();
  await page.waitForTimeout(2300);
  expect(await clock.textContent()).toBe(before);
  await page.getByRole('button', { name: /חזרה למשחק/ }).click();
  await expect(clock).not.toHaveText(before!);
  await page.getByRole('button', { name: 'יציאה ללוח הבקרה' }).click();
  await page.getByRole('button', { name: /דילוג על המדריך/ }).click();
  await page.locator('.ev-item', { hasText: mission.title }).click();
  await page.getByRole('button', { name: /חוקרים מתקדמים/ }).click();
  await page.getByRole('button', { name: /התחלה במסלול שנבחר/ }).click();
  await page.getByRole('button', { name: 'התחלה מחדש', exact: true }).click();
  await openModule(page, 'board');
  await expect(page.locator('#task-osint-claims')).toBeVisible();
});

test('a report filed without visiting the stops earns no certificate', async ({ page }) => {
  await startMission(page);
  await openModule(page, 'report');
  await page.getByRole('button', { name: /^תיק אישי/ }).locator('visible=true').first().click();
  await page.getByRole('button', { name: /חוקר טוב בודק כל מקור/ }).click();
  await page.getByRole('button', { name: /הגשת החקירה/ }).click();
  await page.getByRole('button', { name: /הגשת הדוח/ }).click();
  await expect(page.getByText(/התעודה מחכה/)).toBeVisible();
  await expect(page.locator('.certificate')).toHaveCount(0);
});

test('a task can be solved with the keyboard alone', async ({ page, browserName }) => {
  await startMission(page);
  const press = async (name: RegExp) => {
    const b = page.getByRole('button', { name });
    for (let i = 0; i < 80 && !(await b.evaluate((e) => e === document.activeElement)); i++) await page.keyboard.press('Tab');
    await expect(b, `${name} reachable by Tab in ${browserName}`).toBeFocused();
    await page.keyboard.press('Enter');
  };
  await press(/תחנה 1:/);
  await press(/^הכריז על הקמת/);
  const check = page.locator('#task-who').getByRole('button', { name: /בדיקת התשובה/ });
  for (let i = 0; i < 10 && !(await check.evaluate((e) => e === document.activeElement)); i++) await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('#task-who').getByText(/^נפתר\./)).toBeVisible();
});

test('every module fits a 320px screen on both tracks', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const track of [/חוקרים צעירים/, /חוקרים מתקדמים/]) {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.goto('about:blank');
    await page.addInitScript(() => sessionStorage.getItem('c') ?? (localStorage.clear(), sessionStorage.setItem('c', '1')));
    await startMission(page, track);
    for (const m of ['case', 'evidence', 'analysis', 'map', 'timeline', 'board', 'report']) {
      await openModule(page, m);
      await page.waitForTimeout(100);
      await noHorizontalOverflow(page, m);
    }
    await page.evaluate(() => sessionStorage.clear());
  }
});

test('works offline after one visit, including the logo and the photo inspector', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'offline emulation with service workers is Chromium-only in Playwright');
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await startMission(page);
  await branded(page);
  await openModule(page, 'evidence');
  await page.locator('.ev-center-list .ev-item', { hasText: 'התמונה המסתורית' }).click();
  await expect(page.locator('.inspector canvas')).toBeVisible();
});
