// U2 種類のカスタマイズの通しのテスト（Chromium・WebKit）。毎回、空の保存領域（新しいブラウザの文脈）から始める。
import { expect, test, type Page } from '@playwright/test';

const STORAGE_KEY = 'gominohi-calendar:settings';
const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

function column(page: Page, weekday: string) {
  return page.getByRole('region', { name: '曜日カレンダー' }).getByTestId(`calendar-column-${weekday}`);
}

async function seed(page: Page, garbageTypes: unknown[]) {
  await page.goto('/');
  await page.evaluate(({ key, value }) => window.localStorage.setItem(key, value), {
    key: STORAGE_KEY,
    value: JSON.stringify({ schemaVersion: 1, garbageTypes, language: null, printTitle: '', notices: [] }),
  });
  await page.reload();
}

function typesOn(weekdays: string[], count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: `t${i}`,
    name: `種類${i}`,
    icon: 'trash',
    color: 'gray',
    rule: { weekdays: [weekdays[i % weekdays.length]], frequency: 'every' },
    addedOrder: i,
  }));
}

test('流れ1：「ゴミの種類を追加」で追加 → 金曜・第2・4週で保存 → 印が付く → 開き直しても残る → 一覧表に出る → 削除で消える', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByTestId('add-type').click();
  const dialog = page.getByRole('dialog', { name: '種類を追加' });
  await expect(dialog.getByTestId('name-input')).toBeFocused();
  for (const weekday of WEEKDAYS) {
    await expect(dialog.getByTestId(`weekday-toggle-${weekday}`)).toHaveAttribute('aria-pressed', 'false');
  }
  await dialog.getByTestId('name-input').fill('スプレー缶');
  await dialog.getByTestId('weekday-toggle-fri').click();
  await dialog.getByTestId('icon-tab-emoji').click();
  await dialog.getByTestId('icon-emoji-warning').click();
  await dialog.getByTestId('color-ochre').click();
  await dialog.getByTestId('frequency-nth').click();
  await dialog.getByTestId('week-2').click();
  await dialog.getByTestId('week-4').click();
  await expect(dialog.getByTestId('rule-preview')).toHaveText('確認：[第2・4週] 金曜日');

  const started = Date.now();
  await dialog.getByTestId('type-editor-save').click();
  const badge = column(page, 'fri').getByRole('button', { name: /スプレー缶/ });
  await expect(badge).toContainText('[第2・4週]', { timeout: 1_000 });
  expect(Date.now() - started).toBeLessThan(1_000);
  await expect(badge).toContainText('⚠️');

  await page.reload();
  await expect(column(page, 'fri').getByRole('button', { name: /スプレー缶/ })).toContainText('[第2・4週]');
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByTestId('print-sheet')).toContainText('スプレー缶');
  await expect(page.getByTestId('add-type')).toBeHidden();
  await page.emulateMedia({ media: 'screen' });

  await column(page, 'fri')
    .getByRole('button', { name: /スプレー缶/ })
    .click();
  await page.getByTestId('editor-delete').click();
  await page.getByTestId('confirm-ok').click();
  await expect(column(page, 'fri').getByRole('button', { name: /スプレー缶/ })).toHaveCount(0);
  await expect(page.getByTestId('add-type')).toBeFocused();
  await page.reload();
  await expect(column(page, 'fri').getByRole('button', { name: /スプレー缶/ })).toHaveCount(0);
});

test('流れ2：20種類なら追加のボタンが押せず知らせが出る。5種類の曜日は、保存のときに案内が出る', async ({ page }) => {
  await seed(page, typesOn(['mon', 'tue', 'wed', 'thu'], 20));
  await expect(page.getByTestId('limit-notice')).toBeVisible();
  await expect(page.getByTestId('add-type')).toBeDisabled();
  await expect(page.getByTestId('add-type-reason')).toHaveText('種類は20までです');

  await seed(page, typesOn(['fri'], 5));
  await expect(page.getByTestId('limit-notice')).toHaveCount(0);
  await expect(page.getByTestId('add-type')).toBeEnabled();
  await page.getByTestId('add-type').click();
  const dialog = page.getByRole('dialog', { name: '種類を追加' });
  await dialog.getByTestId('name-input').fill('びん');
  await dialog.getByTestId('weekday-toggle-fri').click();
  await dialog.getByTestId('type-editor-save').click();
  await expect(dialog.getByTestId('weekday-error')).toHaveText(/金曜日はすでに5種類あります/);
  await expect(column(page, 'fri').getByRole('button', { name: /びん/ })).toHaveCount(0);

  await dialog.getByTestId('weekday-toggle-fri').click();
  await dialog.getByTestId('weekday-toggle-sat').click();
  await dialog.getByTestId('type-editor-save').click();
  await expect(dialog).toHaveCount(0);
  await expect(column(page, 'sat').getByRole('button', { name: /びん/ })).toBeVisible();
});

test('流れ3：2つのタブで別々に保存して開き直すと、後に保存したほうが残り、壊れない', async ({ context }) => {
  const first = await context.newPage();
  const second = await context.newPage();
  await first.goto('/');
  await second.goto('/');

  await column(first, 'wed').getByTestId('type-badge-plastic').click();
  await first.getByTestId('weekday-toggle-sun').click();
  await first.getByTestId('type-editor-save').click();
  await expect(first.getByRole('status')).toHaveText('保存しました');

  await column(second, 'sat').getByTestId('type-badge-paper').click();
  await second.getByTestId('weekday-toggle-sun').click();
  await second.getByTestId('type-editor-save').click();
  await expect(second.getByRole('status')).toHaveText('保存しました');

  await first.reload();
  await expect(column(first, 'sun').getByTestId('type-badge-paper')).toBeVisible();
  await expect(column(first, 'sun').getByTestId('type-badge-plastic')).toHaveCount(0);
  await expect(column(first, 'mon').getByTestId('type-badge-burnable')).toBeVisible();
});

test('流れ4：320・375・1280px で編集画面が切れず、ボタンは 44px 以上、キーボードだけで追加して保存できる', async ({
  page,
}) => {
  for (const width of [320, 375, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await page.getByTestId('add-type').click();
    const dialog = page.getByRole('dialog', { name: '種類を追加' });
    await expect(dialog).toBeVisible();
    const box = await dialog.boundingBox();
    expect(box).not.toBeNull();
    expect((box?.x ?? -1) >= 0 && (box?.x ?? 0) + (box?.width ?? 0) <= width + 1).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    for (const testId of ['type-editor-save', 'icon-trash', 'color-red', 'weekday-toggle-mon']) {
      const size = await dialog.getByTestId(testId).boundingBox();
      expect(size?.width ?? 0).toBeGreaterThanOrEqual(44);
      expect(size?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  }

  // 後ろの画面は inert で押せない。キーボードだけで追加して保存する。
  await page.getByTestId('add-type').focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: '種類を追加' });
  await expect(page.locator('#root')).toHaveAttribute('inert', '');
  await page.keyboard.type('ペットボトル');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowRight');
  await expect(dialog.getByTestId('icon-burnable')).toHaveAttribute('aria-checked', 'true');
  await dialog.getByTestId('weekday-toggle-sun').focus();
  await page.keyboard.press('Space');
  await expect(dialog.getByTestId('weekday-toggle-sun')).toHaveAttribute('aria-pressed', 'true');
  await dialog.getByTestId('type-editor-save').focus();
  await page.keyboard.press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(column(page, 'sun').getByRole('button', { name: /ペットボトル/ })).toBeVisible();
});

test('流れ5：追加・編集・削除の間、自分のアドレス以外への通信が0件、CSP の違反が0件', async ({ page, baseURL }) => {
  const origin = new URL(baseURL ?? 'http://127.0.0.1:4173').origin;
  const external: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol !== 'data:' && url.origin !== origin) external.push(url.origin);
  });
  await page.addInitScript(() => {
    const record = window as unknown as { __cspViolations: string[] };
    record.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (event) => {
      record.__cspViolations.push(event.violatedDirective);
    });
  });
  await page.goto('/');
  await page.getByTestId('add-type').click();
  await page.getByTestId('name-input').fill('<img src=x onerror=alert(1)>');
  await page.getByTestId('weekday-toggle-thu').click();
  await page.getByTestId('icon-tab-emoji').click();
  await page.getByTestId('icon-emoji-tree').click();
  await page.getByTestId('type-editor-save').click();
  await expect(column(page, 'thu')).toContainText('<img src=x onerror=alert(1)>'.slice(0, 20));
  await column(page, 'thu').getByRole('button', { name: /img/ }).click();
  await page.getByTestId('editor-delete').click();
  await page.getByTestId('confirm-ok').click();

  const violations = await page.evaluate(() => (window as unknown as { __cspViolations: string[] }).__cspViolations);
  expect(violations).toEqual([]);
  expect(external).toEqual([]);
});
