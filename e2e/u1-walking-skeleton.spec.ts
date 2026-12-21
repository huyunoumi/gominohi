// U1 最小版の通しのテスト（Chromium・WebKit）。毎回、空の保存領域（新しいブラウザの文脈）から始める。
import { readFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';

const STORAGE_KEY = 'gominohi-calendar:settings';
const vercelConfig = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')) as {
  headers: { source: string; headers: { key: string; value: string }[] }[];
};
const EXPECTED_CSP = vercelConfig.headers
  .flatMap((rule) => rule.headers)
  .find((header) => header.key === 'Content-Security-Policy')?.value;

function column(page: Page, weekday: string) {
  return page.getByRole('region', { name: '曜日カレンダー' }).getByTestId(`calendar-column-${weekday}`);
}

/** CSP の違反と window.print の呼び出しを数える（ページの読み込み前に入れる）。 */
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
}

function pdfFacts(pdf: Buffer) {
  const text = pdf.toString('latin1');
  const pages = text.match(/\/Type\s*\/Page(?!s)/g)?.length ?? 0;
  const box = /\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/.exec(text);
  return { pages, width: Number(box?.[1] ?? 0), height: Number(box?.[2] ?? 0) };
}

test('流れ1：開く → 曜日を選び直して保存 → 開き直しても残る → 印刷の見た目で A4 横・7列の一覧表', async ({
  page,
  browserName,
}) => {
  await watchPage(page);
  await page.goto('/');
  await expect(page).toHaveTitle('ゴミの日カレンダー');
  await expect(page.getByRole('heading', { level: 1, name: 'ゴミの日カレンダー' })).toBeVisible();

  // 初期の5種類が7曜日に並ぶ
  await expect(column(page, 'mon').getByTestId('type-badge-burnable')).toBeVisible();
  await expect(column(page, 'tue').getByTestId('type-badge-recyclable')).toBeVisible();
  await expect(column(page, 'wed').getByTestId('type-badge-plastic')).toBeVisible();
  await expect(column(page, 'fri').getByTestId('type-badge-non-burnable')).toContainText('[第2・4週]');
  await expect(column(page, 'sat').getByTestId('type-badge-paper')).toContainText('[第1・3週]');
  await expect(column(page, 'sun')).toContainText('なし');

  // 「燃えるゴミ」を押して曜日を選び直して保存
  await column(page, 'mon').getByTestId('type-badge-burnable').click();
  const dialog = page.getByRole('dialog', { name: '燃えるゴミの編集' });
  await expect(dialog).toBeVisible();
  await dialog.getByTestId('weekday-toggle-mon').click();
  await dialog.getByTestId('weekday-toggle-tue').click();
  await expect(dialog.getByTestId('rule-preview')).toHaveText('確認：毎週 火・木曜日');
  await dialog.getByTestId('type-editor-save').click();
  // NFR3.4：保存を押してから曜日カレンダーが変わるまで 1秒以内
  await expect(column(page, 'tue').getByTestId('type-badge-burnable')).toBeVisible({ timeout: 1_000 });
  await expect(column(page, 'mon').getByTestId('type-badge-burnable')).toHaveCount(0, { timeout: 1_000 });
  await expect(page.getByRole('status')).toHaveText('保存しました');
  await expect(page.getByRole('status')).toBeHidden({ timeout: 5_000 });

  // 開き直しても残っている
  await page.reload();
  await expect(column(page, 'tue').getByTestId('type-badge-burnable')).toBeVisible();
  await expect(column(page, 'mon')).toContainText('なし');

  // 印刷ボタンでブラウザの印刷機能を呼ぶ
  await page.getByTestId('print-button').click();
  expect(await page.evaluate(() => (window as unknown as { __printCalls: number }).__printCalls)).toBe(1);

  // 印刷の見た目：一覧表だけを出し、7列、文字は 10pt 以上
  await page.emulateMedia({ media: 'print' });
  const sheet = page.getByTestId('print-sheet');
  await expect(sheet).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeHidden();
  await expect(page.getByTestId('print-button')).toBeHidden();
  await expect(sheet.getByRole('columnheader')).toHaveText(['月', '火', '水', '木', '金', '土', '日']);
  await expect(page.getByTestId('print-title')).toHaveText('ゴミの日カレンダー');
  const smallestFontPx = await sheet.evaluate((root) =>
    Math.min(
      ...[...root.querySelectorAll('*')]
        .filter((el) => el.textContent?.trim())
        .map((el) => parseFloat(getComputedStyle(el).fontSize)),
    ),
  );
  expect(smallestFontPx).toBeGreaterThanOrEqual((10 * 96) / 72 - 0.01);

  // 用紙は A4 横で1枚（PDF に書き出せるのは Chromium だけ）
  if (browserName === 'chromium') {
    const facts = pdfFacts(await page.pdf({ preferCSSPageSize: true, printBackground: true }));
    expect(facts.pages).toBe(1);
    expect(facts.width).toBeCloseTo(841.89, 0);
    expect(facts.height).toBeCloseTo(595.28, 0);
  }
});

test('流れ1（上限）：どの曜日にも5種類・名前20文字・第N週でも、一覧表は A4 横1枚に収まる', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'PDF への書き出しは Chromium だけで確かめる');
  // 上限：種類は20、どの曜日にも5種類（35か所を20種類に順に割り当てる。1つの種類は最大2つの曜日に出る）
  const weekdays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  const slots = weekdays.flatMap((weekday) => Array.from({ length: 5 }, () => weekday));
  const garbageTypes = Array.from({ length: 20 }, (_, i) => ({
    id: `type-${i}`,
    name: `${'長'.repeat(18)}${String(i).padStart(2, '0')}`,
    icon: 'paper',
    color: 'gray',
    rule: { weekdays: slots.filter((_, slot) => slot % 20 === i), frequency: 'nth', weeks: [1, 3, 5] },
    addedOrder: i,
  }));
  await page.goto('/');
  await page.evaluate(({ key, value }) => window.localStorage.setItem(key, value), {
    key: STORAGE_KEY,
    value: JSON.stringify({ schemaVersion: 1, garbageTypes, language: null, printTitle: '', notices: [] }),
  });
  await page.reload();
  await expect(column(page, 'sun').locator('[data-testid^="type-badge-"]')).toHaveCount(5);
  await page.emulateMedia({ media: 'print' });
  const facts = pdfFacts(await page.pdf({ preferCSSPageSize: true, printBackground: true }));
  expect(facts.pages).toBe(1);
  expect(facts.width).toBeGreaterThan(facts.height);
});

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (box === null) throw new Error('element is not visible');
  return box;
}

test('流れ2：幅 768px 未満では縦に、768px 以上では横に7列並び、320〜1920px で横にはみ出さない', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  const mon = column(page, 'mon');
  const tue = column(page, 'tue');
  let monBox = await boxOf(mon);
  let tueBox = await boxOf(tue);
  expect(tueBox.y).toBeGreaterThan(monBox.y);
  expect(Math.abs(tueBox.x - monBox.x)).toBeLessThan(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.setViewportSize({ width: 1280, height: 800 });
  monBox = await boxOf(mon);
  tueBox = await boxOf(tue);
  expect(Math.abs(tueBox.y - monBox.y)).toBeLessThan(1);
  expect(tueBox.x).toBeGreaterThan(monBox.x);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // NFR2.1：320px〜1920px で横にはみ出さず、名前は折り返して切れない。768px から横7列（BR6.1）
  for (const width of [320, 375, 767, 768, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const clipped = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.type-badge__name')].some(
        (el) => el.scrollWidth > el.clientWidth + 1,
      ),
    );
    expect(clipped).toBe(false);
    monBox = await boxOf(mon);
    tueBox = await boxOf(tue);
    if (width >= 768) expect(Math.abs(tueBox.y - monBox.y)).toBeLessThan(1);
    else expect(tueBox.y).toBeGreaterThan(monBox.y);
  }
});

test('流れ3：操作の間、自分のアドレス以外への通信が0件、CSP の違反が0件、応答に固定の CSP', async ({
  page,
  baseURL,
}) => {
  const origin = new URL(baseURL ?? 'http://127.0.0.1:4173').origin;
  const external: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol !== 'data:' && url.origin !== origin) external.push(url.origin);
  });
  await watchPage(page);

  const response = await page.goto('/');
  expect(response?.headers()['content-security-policy']).toBe(EXPECTED_CSP);
  expect(response?.headers()['x-content-type-options']).toBe('nosniff');
  expect(response?.headers()['referrer-policy']).toBe('no-referrer');
  await expect(page.locator('meta[name="app-version"]')).toHaveAttribute('content', /.+/);

  await column(page, 'wed').getByTestId('type-badge-plastic').click();
  await page.getByTestId('weekday-toggle-sun').click();
  await page.getByTestId('type-editor-save').click();
  await expect(page.getByRole('status')).toHaveText('保存しました');
  await page.reload();
  await expect(column(page, 'sun').getByTestId('type-badge-plastic')).toBeVisible();
  await page.getByTestId('print-button').click();
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByTestId('print-sheet')).toBeVisible();

  const violations = await page.evaluate(() => (window as unknown as { __cspViolations: string[] }).__cspViolations);
  expect(violations).toEqual([]);
  expect(external).toEqual([]);
});

test('部品の使用許諾の表示（MIT）が、配るページの中に含まれる', async ({ request }) => {
  const licenses = await request.get('/third-party-licenses.txt');
  expect(licenses.status()).toBe(200);
  const text = await licenses.text();
  for (const name of ['@tabler/icons-react', 'react', 'react-dom', 'scheduler']) {
    expect(text).toContain(`==== ${name}@`);
  }
  expect(text).toContain('Copyright (c) 2020-2026 Paweł Kuna');
  expect(text).toContain('Permission is hereby granted, free of charge');

  const html = await (await request.get('/')).text();
  const script = /<script[^>]+src="([^"]+\.js)"/.exec(html)?.[1];
  expect(script).toBeTruthy();
  const code = await (await request.get(script ?? '')).text();
  expect(code.startsWith('/*! Third-party licenses: /third-party-licenses.txt')).toBe(true);
  expect(code).toContain('@tabler/icons-react MIT Copyright (c) 2020-2026 Paweł Kuna');
});
