// U3 言語と設定の守りの通しのテスト（Chromium・WebKit）。
// 既定のブラウザの言語は playwright.config.ts の ja-JP。英語が要る流れだけ test.use({ locale: 'en-US' }) で上書きする。
// 毎回、空の保存領域（新しいブラウザの文脈）から始める（保存内容を入れる流れを除く）。
import { expect, test, type Locator, type Page } from '@playwright/test';

const STORAGE_KEY = 'gominohi-calendar:settings';
const JA_REGION = '曜日カレンダー';
const EN_REGION = 'Weekly calendar';
const CARD_KINDS = ['warning-storage', 'warning-load', 'warning-newer', 'info'] as const;

function column(page: Page, weekday: string, region = JA_REGION) {
  return page.getByRole('region', { name: region }).getByTestId(`calendar-column-${weekday}`);
}

interface InitOptions {
  /** 開く前に保存領域に入れる文字列。同じタブでは最初の1回だけ入れる（開き直しで入れ直さない）。 */
  seed?: string;
  /** Storage.prototype の getItem・setItem を例外にする。 */
  failRead?: boolean;
  failWrite?: boolean;
}

/** ページの読み込み前に、保存内容を入れたり、保存領域を例外にしたりする。 */
async function prepareStorage(page: Page, options: InitOptions) {
  await page.addInitScript(
    ({ key, seed, failRead, failWrite }) => {
      if (seed !== undefined && window.sessionStorage.getItem('__u3-seeded') === null) {
        window.localStorage.setItem(key, seed);
        window.sessionStorage.setItem('__u3-seeded', '1');
      }
      if (failRead) {
        Storage.prototype.getItem = () => {
          throw new DOMException('blocked', 'SecurityError');
        };
      }
      if (failWrite) {
        Storage.prototype.setItem = () => {
          throw new DOMException('blocked', 'QuotaExceededError');
        };
      }
    },
    { key: STORAGE_KEY, ...options },
  );
}

async function storedRaw(page: Page): Promise<string | null> {
  return page.evaluate((key) => window.localStorage.getItem(key), STORAGE_KEY);
}

/** 月曜日の「燃えるゴミ」に日曜日を足して保存する。 */
async function saveBurnable(page: Page, region = JA_REGION) {
  await column(page, 'mon', region).getByTestId('type-badge-burnable').click();
  await page.getByTestId('weekday-toggle-sun').click();
  await page.getByTestId('type-editor-save').click();
  await expect(column(page, 'sun', region).getByTestId('type-badge-burnable')).toBeVisible();
}

async function expectAtLeast44(locator: Locator) {
  const box = await locator.boundingBox();
  if (box === null) throw new Error('element is not visible');
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
}

test.describe('英語のブラウザ', () => {
  test.use({ locale: 'en-US' });

  test('流れ1：en-US で開く → 英語の表示と初期名と案内 → 日本語に切り替える → 開き直しても日本語、種類の名前は英語のまま、外への通信0件', async ({
    page,
    baseURL,
  }) => {
    const origin = new URL(baseURL ?? 'http://127.0.0.1:4173').origin;
    const external: string[] = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (url.protocol !== 'data:' && url.origin !== origin) external.push(url.origin);
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Garbage Day Calendar' })).toBeVisible();
    await expect(page).toHaveTitle('Garbage Day Calendar');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(column(page, 'mon', EN_REGION).getByTestId('type-badge-burnable')).toContainText('Burnable');
    await expect(page.getByTestId('notice-info')).toContainText('Collection days are just examples.');
    // ブラウザの言語で決めただけでは何も書かない
    expect(await storedRaw(page)).toBeNull();

    const started = Date.now();
    await page.getByLabel('Language').selectOption('ja');
    await expect(page.getByRole('heading', { level: 1, name: 'ゴミの日カレンダー' })).toBeVisible({ timeout: 1_000 });
    expect(Date.now() - started).toBeLessThan(1_000);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
    await expect(page).toHaveTitle('ゴミの日カレンダー');
    await expect(page.getByTestId('saved-toast')).toHaveText('保存しました');

    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: 'ゴミの日カレンダー' })).toBeVisible();
    await expect(page.getByLabel('表示の言語')).toHaveValue('ja');
    // 英語の初期名を保存したあとで開き直しても、読み込めなかった警告は出ない（初期名が確かめを通る）
    await expect(page.getByTestId('notice-warning-load')).toBeHidden();
    await expect(column(page, 'mon').getByTestId('type-badge-burnable')).toContainText('Burnable');
    expect(JSON.parse((await storedRaw(page)) ?? '{}')).toMatchObject({ schemaVersion: 1, language: 'ja' });
    expect(external).toEqual([]);
  });

  test('流れ6：最初の状態に戻す → 確認 → 初期の5種類・空のタイトル・案内、言語はそのまま', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('notice-dismiss-info').click();
    await expect(page.getByTestId('notice-info')).toBeHidden();
    await saveBurnable(page, EN_REGION);
    const title = page.getByTestId('title-input');
    await title.fill('My street');
    await title.blur();
    await expect.poll(async () => storedRaw(page)).toContain('My street');

    await page.getByRole('button', { name: 'Reset to defaults' }).click();
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toContainText(
      'Reset to defaults? Garbage types, collection days, and the title will be reset.',
    );
    await dialog.getByTestId('confirm-cancel').click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByTestId('reset-button')).toBeFocused();
    await expect(title).toHaveValue('My street');

    await page.getByTestId('reset-button').click();
    await page.getByTestId('confirm-ok').click();
    await expect(column(page, 'sun', EN_REGION).getByTestId('type-badge-burnable')).toHaveCount(0);
    await expect(column(page, 'mon', EN_REGION).getByTestId('type-badge-burnable')).toContainText('Burnable');
    await expect(title).toHaveValue('');
    await expect(page.getByTestId('notice-info')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page.reload();
    // 英語の初期名を保存したあとに開き直しても、読み込みの確かめで落ちない（初期名は20文字以内）。
    await expect(page.getByTestId('notice-warning-load')).toBeHidden();
    await expect(page.getByTestId('notice-info')).toBeVisible();
    await expect(page.getByTestId('title-input')).toHaveValue('');
    expect(JSON.parse((await storedRaw(page)) ?? '{}')).toMatchObject({
      printTitle: '',
      notices: [{ noticeId: 'sample-schedule', dismissed: false }],
    });
  });
});

test('流れ2：ja-JP で開く → 日本語の表示と初期名', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'ゴミの日カレンダー' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
  await expect(page.getByLabel('表示の言語')).toHaveValue('ja');
  await expect(column(page, 'mon').getByTestId('type-badge-burnable')).toContainText('燃えるゴミ');
  await expect(page.getByTestId('notice-info')).toContainText('収集日は例です。');
});

test('流れ3：壊れた内容で開く → 警告 → 閉じて開き直しても保存内容はそのまま → 種類を保存すると上書きされ、警告が消える（NFR7.11）', async ({
  page,
}) => {
  await prepareStorage(page, { seed: '{not json' });
  await page.goto('/');
  await expect(page.getByTestId('notice-warning-load')).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('保存されていた設定を読み込めなかったため');
  await page.getByTestId('notice-dismiss-warning-load').click();
  await expect(page.getByTestId('notice-warning-load')).toBeHidden();

  await page.reload();
  expect(await storedRaw(page)).toBe('{not json');
  await expect(page.getByTestId('notice-warning-load')).toBeVisible();

  await saveBurnable(page);
  await expect(page.getByTestId('notice-warning-load')).toBeHidden();
  expect(JSON.parse((await storedRaw(page)) ?? '{}')).toMatchObject({ schemaVersion: 1 });
});

test('流れ4：版 2 の内容で開く → 新しい版の警告 → 種類を保存しても保存内容はそのまま（NFR7.12）', async ({ page }) => {
  const newer = JSON.stringify({ schemaVersion: 2, garbageTypes: [], language: 'en', future: true });
  await prepareStorage(page, { seed: newer });
  await page.goto('/');
  await expect(page.getByTestId('notice-warning-newer')).toBeVisible();
  await page.getByTestId('notice-dismiss-warning-newer').click();
  await saveBurnable(page);
  await expect(page.getByTestId('notice-warning-newer')).toBeVisible();
  await page.getByTestId('language-switch').selectOption('en');
  expect(await storedRaw(page)).toBe(newer);
});

test('流れ5：保存領域が使えない環境で開く → 保存できない警告 → 種類を変えると表示が変わり、印刷の見た目でも出る（NFR7.15）', async ({
  page,
}) => {
  await prepareStorage(page, { failRead: true, failWrite: true });
  await page.goto('/');
  await expect(page.getByTestId('notice-warning-storage')).toBeVisible();
  await expect(page.getByTestId('notice-warning-storage')).toContainText('この端末のブラウザには設定を保存できません');
  await saveBurnable(page);
  await expect(page.getByTestId('notice-warning-storage')).toBeVisible();
  await expect(page.getByTestId('save-failed-toast')).toHaveCount(0);

  await page.emulateMedia({ media: 'print' });
  const sheet = page.getByTestId('print-sheet');
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText('燃えるゴミ');
  for (const testId of ['notice-list', 'reset-button', 'language-switch']) {
    await expect(page.getByTestId(testId)).toBeHidden();
  }
});

test('流れ7：幅 320px で、カードが出ていてもはみ出さず、言語の切り替え・閉じるボタン・戻すボタンが 44px 以上（NFR2.4）', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const measured = new Set<string>();

  async function checkCards(target: Page) {
    expect(await target.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    for (const kind of CARD_KINDS) {
      const card = target.getByTestId(`notice-${kind}`);
      if (!(await card.isVisible())) continue;
      const box = await card.boundingBox();
      expect(box).not.toBeNull();
      expect(box?.x ?? -1).toBeGreaterThanOrEqual(0);
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(321);
      await expectAtLeast44(target.getByTestId(`notice-dismiss-${kind}`));
      measured.add(kind);
    }
    await expectAtLeast44(target.getByTestId('language-switch'));
    await expectAtLeast44(target.getByTestId('reset-button'));
  }

  // 読み込めなかった警告＋保存できない警告＋案内の3枚：壊れた内容で開き、書き込みを例外にしてタイトルを保存する。
  await prepareStorage(page, { seed: '{not json', failWrite: true });
  await page.goto('/');
  const title = page.getByTestId('title-input');
  await title.fill('〇〇町');
  await title.blur();
  await expect(page.getByTestId('notice-warning-storage')).toBeVisible();
  await expect(page.getByTestId('notice-warning-load')).toBeVisible();
  await expect(page.getByTestId('notice-info')).toBeVisible();
  await checkCards(page);

  // 新しい版の警告＋案内：別のブラウザの文脈（保存領域も別）で、版 2 の内容で開く。
  const browser = page.context().browser();
  if (browser === null) throw new Error('browser is not available');
  const context = await browser.newContext({ viewport: { width: 320, height: 800 }, locale: 'ja-JP' });
  const second = await context.newPage();
  await prepareStorage(second, { seed: JSON.stringify({ schemaVersion: 2 }) });
  await second.goto(new URL('/', page.url()).toString());
  await expect(second.getByTestId('notice-warning-newer')).toBeVisible();
  await expect(second.getByTestId('notice-info')).toBeVisible();
  await checkCards(second);
  await context.close();

  expect([...measured].sort()).toEqual([...CARD_KINDS].sort());
});
