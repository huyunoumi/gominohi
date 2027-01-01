// U4 印刷の仕上げの通しのテスト（Chromium・WebKit）。毎回、空の保存領域（新しいブラウザの文脈）から始める。
// 印刷画面で止まらないよう、ページの読み込み前に window.print を何もしない関数に差し替える。
import { expect, test, type Page } from '@playwright/test';

const STORAGE_KEY = 'gominohi-calendar:settings';
const PT_IN_PX = 96 / 72;
const MM_IN_PX = 96 / 25.4;
const LONG_TITLE = '〇'.repeat(30);

/** CSP の違反・dialog・window.print の呼び出しを数える。 */
async function watchPage(page: Page) {
  await page.addInitScript(() => {
    const record = window as unknown as { __cspViolations: string[]; __printCalls: number };
    record.__cspViolations = [];
    record.__printCalls = 0;
    document.addEventListener('securitypolicyviolation', (event) => {
      record.__cspViolations.push(event.violatedDirective);
    });
    window.print = () => {
      record.__printCalls += 1;
    };
  });
  const dialogs: string[] = [];
  page.on('dialog', (dialog) => {
    dialogs.push(dialog.type());
    void dialog.dismiss();
  });
  return dialogs;
}

async function cspViolations(page: Page): Promise<string[]> {
  return page.evaluate(() => (window as unknown as { __cspViolations: string[] }).__cspViolations);
}

async function printCalls(page: Page): Promise<number> {
  return page.evaluate(() => (window as unknown as { __printCalls: number }).__printCalls);
}

function pdfFacts(pdf: Buffer) {
  const text = pdf.toString('latin1');
  const pages = text.match(/\/Type\s*\/Page(?!s)/g)?.length ?? 0;
  const box = /\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/.exec(text);
  return { pages, width: Number(box?.[1] ?? 0), height: Number(box?.[2] ?? 0) };
}

/** 上限のデータ：20種類、どの曜日にも5種類、名前20文字、第N週。 */
function fullTypes() {
  const weekdays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  const slots = weekdays.flatMap((weekday) => Array.from({ length: 5 }, () => weekday));
  const icons = ['paper', 'emoji-recycle'];
  return Array.from({ length: 20 }, (_, i) => ({
    id: `type-${i}`,
    name: `${'長'.repeat(18)}${String(i).padStart(2, '0')}`,
    icon: icons[i % icons.length],
    color: 'gray',
    rule: { weekdays: slots.filter((_, slot) => slot % 20 === i), frequency: 'nth', weeks: [1, 3, 5] },
    addedOrder: i,
  }));
}

async function seed(page: Page, value: Record<string, unknown>) {
  await page.goto('/');
  await page.evaluate(({ key, json }) => window.localStorage.setItem(key, json), {
    key: STORAGE_KEY,
    json: JSON.stringify({ schemaVersion: 1, language: null, notices: [], ...value }),
  });
  await page.reload();
}

test('流れ1：タイトルを入れる → 開き直しても残る → 印刷の見た目で見出しに出て、画面の部品は出ない', async ({
  page,
}) => {
  await watchPage(page);
  await page.goto('/');
  const input = page.getByTestId('title-input');
  // 印刷の領域も同じ見出しで名前が付くので、欄は役割で絞って探す（GOM-4）
  await expect(page.getByRole('textbox', { name: 'タイトル（任意・30文字まで）' })).toBeVisible();
  await input.fill('〇〇町のゴミの日');
  await expect(page.getByTestId('title-count')).toHaveText('8/30');
  // 0.5秒の区切りで保存される
  await expect
    .poll(async () => page.evaluate((key) => window.localStorage.getItem(key), STORAGE_KEY), { timeout: 3_000 })
    .toContain('〇〇町のゴミの日');

  await page.reload();
  await expect(page.getByTestId('title-input')).toHaveValue('〇〇町のゴミの日');
  await page.getByTestId('print-button').click();
  expect(await printCalls(page)).toBe(1);

  await page.emulateMedia({ media: 'print' });
  await expect(page.getByTestId('print-title')).toHaveText('〇〇町のゴミの日');
  for (const testId of ['print-button', 'title-input', 'print-mobile-hint']) {
    await expect(page.getByTestId(testId)).toBeHidden();
  }
});

test('流れ2：上限のデータと30文字のタイトルでも1枚に収まり、文字は10pt以上、色の丸に0.5ptの枠線', async ({
  page,
  browserName,
}) => {
  await watchPage(page);
  await seed(page, { garbageTypes: fullTypes(), printTitle: LONG_TITLE });
  await page.emulateMedia({ media: 'print' });
  const sheet = page.getByTestId('print-sheet');
  await expect(sheet).toBeVisible();
  await expect(page.getByTestId('print-title')).toHaveText(LONG_TITLE);

  const facts = await sheet.evaluate((root) => {
    const texts = [...root.querySelectorAll('*')].filter((el) =>
      [...el.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()),
    );
    const dot = root.querySelector('.type-dot');
    const dotStyle = dot === null ? null : getComputedStyle(dot);
    return {
      smallestFontPx: Math.min(...texts.map((el) => parseFloat(getComputedStyle(el).fontSize))),
      dotBorderPx: dotStyle === null ? 0 : parseFloat(dotStyle.borderTopWidth),
      dotBorderStyle: dotStyle?.borderTopStyle ?? '',
      heightPx: root.getBoundingClientRect().height,
    };
  });
  expect(facts.smallestFontPx).toBeGreaterThanOrEqual(10 * PT_IN_PX - 0.01);
  expect(facts.dotBorderStyle).toBe('solid');
  expect(facts.dotBorderPx).toBeGreaterThan(0);
  // 指定は 0.5pt（約0.67px）。Chromium は計算後の枠線の太さを機器の1画素に切り上げるため、1px 以下を合格にする
  expect(facts.dotBorderPx).toBeLessThanOrEqual(1);

  if (browserName === 'chromium') {
    const pdf = pdfFacts(await page.pdf({ preferCSSPageSize: true, printBackground: true }));
    expect(pdf.pages).toBe(1);
    expect(pdf.width).toBeGreaterThan(pdf.height);
  } else {
    // WebKit は PDF に書き出せないため、一覧表全体の高さが A4 横の印刷できる高さ（190mm）以内かを測る
    await page.setViewportSize({ width: Math.round(277 * MM_IN_PX), height: Math.round(190 * MM_IN_PX) });
    const heightPx = await sheet.evaluate((root) => root.getBoundingClientRect().height);
    expect(heightPx).toBeLessThanOrEqual(190 * MM_IN_PX);
  }
});

test('流れ3：幅320pxではみ出さず、欄とボタンは44px以上。案内はスマートフォンの幅だけに出る', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  for (const testId of ['title-input', 'print-button']) {
    const box = await page.getByTestId(testId).boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(320);
  }
  await expect(page.getByTestId('print-mobile-hint')).toBeVisible();

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.getByTestId('print-mobile-hint')).toBeHidden();
});

test('流れ4：HTML のようなタイトルも文字として出し、何も実行されず、CSP の違反もない', async ({ page }) => {
  const dialogs = await watchPage(page);
  const title = '<img src=x onerror=alert(1)>';
  await page.goto('/');
  await page.getByTestId('title-input').fill(title);
  await page.getByTestId('title-input').blur();
  await page.reload();
  await expect(page.getByTestId('title-input')).toHaveValue(title);
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByTestId('print-title')).toHaveText(title);
  await expect(page.getByTestId('print-title').locator('img')).toHaveCount(0);
  expect(dialogs).toEqual([]);
  expect(await cspViolations(page)).toEqual([]);
});

test('流れ5：タイトルの保存と印刷の間、自分のアドレス以外への通信が0件', async ({ page, baseURL }) => {
  await watchPage(page);
  const origin = new URL(baseURL ?? 'http://127.0.0.1:4173').origin;
  const external: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol !== 'data:' && url.origin !== origin) external.push(url.origin);
  });
  await page.goto('/');
  await page.getByTestId('title-input').fill('〇〇町のゴミの日');
  await page.waitForTimeout(700);
  await page.reload();
  await page.getByTestId('print-button').click();
  expect(await printCalls(page)).toBe(1);
  expect(external).toEqual([]);
  expect(await cspViolations(page)).toEqual([]);
});
