// GOM-2 曜日カレンダーのゴミの表示をそろえる通しのテスト（Chromium・WebKit、幅 1024px）。
// 位置と高さは jsdom では測れないので、実ブラウザで測る。毎回、空の保存領域（新しいブラウザの文脈）から始める。
import { expect, test, type Locator, type Page } from '@playwright/test';

const STORAGE_KEY = 'gominohi-calendar:settings';
/** 位置と高さの差として許す幅（px）。 */
const TOLERANCE_PX = 1;

/**
 * 月：かん（毎週）・びん（第1・3週）・かみ（毎週）の3つ。火：かん の1つ。木：びん（第1・3週）・ふく（毎週）の2つ。
 * 名前はどれも短く、1行に収まる。
 */
function mixedTypes() {
  return [
    { id: 'can', name: 'かん', icon: 'trash', color: 'gray', rule: { weekdays: ['mon', 'tue'], frequency: 'every' } },
    {
      id: 'bottle',
      name: 'びん',
      icon: 'glass',
      color: 'green',
      rule: { weekdays: ['mon', 'thu'], frequency: 'nth', weeks: [1, 3] },
    },
    { id: 'paper', name: 'かみ', icon: 'paper', color: 'brown', rule: { weekdays: ['mon'], frequency: 'every' } },
    { id: 'clothes', name: 'ふく', icon: 'clothes', color: 'blue', rule: { weekdays: ['thu'], frequency: 'every' } },
  ].map((type, addedOrder) => ({ ...type, addedOrder }));
}

/**
 * 行をそろえる確かめ用（FR2.3（変更））。火曜の1番目の名前は長く、幅 1024px では2行以上に折り返す。
 * 月：かん の1つ。火：資源ゴミ（長い名前）・てすと（第3・5週）・びん の3つ。
 * 金：燃えないゴミ（第2・4週）・てすと2・てすと3 の3つ。
 */
function longNameTypes() {
  return [
    { id: 'can', name: 'かん', icon: 'trash', color: 'gray', rule: { weekdays: ['mon'], frequency: 'every' } },
    {
      id: 'recyclable',
      name: '資源ゴミ（びん・缶・ペットボトル）',
      icon: 'recyclable',
      color: 'teal',
      rule: { weekdays: ['tue'], frequency: 'every' },
    },
    {
      id: 'non-burnable',
      name: '燃えないゴミ',
      icon: 'non-burnable',
      color: 'gray',
      rule: { weekdays: ['fri'], frequency: 'nth', weeks: [2, 4] },
    },
    {
      id: 'test',
      name: 'てすと',
      icon: 'trash',
      color: 'red',
      rule: { weekdays: ['tue'], frequency: 'nth', weeks: [3, 5] },
    },
    { id: 'test2', name: 'てすと2', icon: 'trash', color: 'blue', rule: { weekdays: ['fri'], frequency: 'every' } },
    { id: 'bottle', name: 'びん', icon: 'glass', color: 'green', rule: { weekdays: ['tue'], frequency: 'every' } },
    { id: 'test3', name: 'てすと3', icon: 'trash', color: 'brown', rule: { weekdays: ['fri'], frequency: 'every' } },
  ].map((type, addedOrder) => ({ ...type, addedOrder }));
}

async function openWith(page: Page, garbageTypes: unknown[]) {
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.goto('/');
  await page.evaluate(({ key, json }) => window.localStorage.setItem(key, json), {
    key: STORAGE_KEY,
    json: JSON.stringify({ schemaVersion: 1, language: null, notices: [], garbageTypes }),
  });
  await page.reload();
}

async function openWithMixedTypes(page: Page) {
  await openWith(page, mixedTypes());
}

async function box(locator: Locator) {
  const result = await locator.boundingBox();
  if (result === null) throw new Error('要素が画面に出ていない');
  return result;
}

function badge(page: Page, weekday: string, typeId: string) {
  return page.getByTestId(`calendar-column-${weekday}`).getByTestId(`type-badge-${typeId}`);
}

/** 印のあるバッジで、印の上端と名前の下端を測る。 */
async function markBelowName(badgeLocator: Locator) {
  const name = await box(badgeLocator.locator('.type-badge__name'));
  const mark = await box(badgeLocator.locator('.week-mark:not(.week-mark--empty)'));
  return { nameBottom: name.y + name.height, markTop: mark.y };
}

test.beforeEach(async ({ page }) => {
  await openWithMixedTypes(page);
});

test('縦：ゴミの数が違う曜日でも、最初のゴミの上端がそろう（FR1.1）', async ({ page }) => {
  const mon = await box(badge(page, 'mon', 'can'));
  const tue = await box(badge(page, 'tue', 'can'));
  const thu = await box(badge(page, 'thu', 'bottle'));
  expect(Math.abs(tue.y - mon.y)).toBeLessThanOrEqual(TOLERANCE_PX);
  expect(Math.abs(thu.y - mon.y)).toBeLessThanOrEqual(TOLERANCE_PX);
});

test('高さ：名前が1行なら、印のあるゴミとないゴミの高さが同じで、2番目のゴミの上端もそろう（FR2.1）', async ({
  page,
}) => {
  const unmarked = await box(badge(page, 'mon', 'can'));
  const marked = await box(badge(page, 'thu', 'bottle'));
  expect(Math.abs(marked.height - unmarked.height)).toBeLessThanOrEqual(TOLERANCE_PX);

  const monSecond = await box(badge(page, 'mon', 'bottle'));
  const thuSecond = await box(badge(page, 'thu', 'clothes'));
  expect(Math.abs(thuSecond.y - monSecond.y)).toBeLessThanOrEqual(TOLERANCE_PX);
});

test('場所：印のあるゴミでは、週の印が名前の下にある（FR2.2）', async ({ page }) => {
  const { nameBottom, markTop } = await markBelowName(badge(page, 'thu', 'bottle'));
  expect(markTop).toBeGreaterThanOrEqual(nameBottom - 0.5);
});

test('印刷：一覧表でも、印のあるゴミとないゴミの高さが同じで、印が名前の下にある（FR3.1）', async ({ page }) => {
  await page.emulateMedia({ media: 'print' });
  const sheet = page.getByTestId('print-sheet');
  await expect(sheet).toBeVisible();
  // 列の順は月〜日。月の最初は「かん」（印なし）、木の最初は「びん」（印あり）。
  const cells = sheet.locator('tbody td');
  const unmarked = cells.nth(0).locator('.type-badge').first();
  const marked = cells.nth(3).locator('.type-badge').first();
  await expect(unmarked).toContainText('かん');
  await expect(marked).toContainText('びん');

  const unmarkedBox = await box(unmarked);
  const markedBox = await box(marked);
  expect(Math.abs(markedBox.height - unmarkedBox.height)).toBeLessThanOrEqual(TOLERANCE_PX);
  const { nameBottom, markTop } = await markBelowName(marked);
  expect(markTop).toBeGreaterThanOrEqual(nameBottom - 0.5);
});

test.describe('行：各曜日の n 番目のゴミは、曜日をまたいで同じ行に並ぶ（FR2.3（変更））', () => {
  test.beforeEach(async ({ page }) => {
    await openWith(page, longNameTypes());
  });

  test('画面：1番目の名前が折り返しても、2番目・3番目のゴミの上端が曜日をまたいでそろう', async ({ page }) => {
    const longName = await box(badge(page, 'tue', 'recyclable'));
    const shortName = await box(badge(page, 'fri', 'non-burnable'));
    // 前提：火曜の1番目は名前が折り返して、金曜の1番目より高い
    expect(longName.height).toBeGreaterThan(shortName.height + TOLERANCE_PX);

    const tueSecond = await box(badge(page, 'tue', 'test'));
    const friSecond = await box(badge(page, 'fri', 'test2'));
    expect(Math.abs(friSecond.y - tueSecond.y)).toBeLessThanOrEqual(TOLERANCE_PX);

    const tueThird = await box(badge(page, 'tue', 'bottle'));
    const friThird = await box(badge(page, 'fri', 'test3'));
    expect(Math.abs(friThird.y - tueThird.y)).toBeLessThanOrEqual(TOLERANCE_PX);
  });

  test('印刷：一覧表でも、2番目・3番目のゴミの上端が曜日をまたいでそろう（FR3.1）', async ({ page }) => {
    await page.emulateMedia({ media: 'print' });
    const sheet = page.getByTestId('print-sheet');
    await expect(sheet).toBeVisible();
    const printBadge = (name: string) =>
      sheet.locator('.type-badge').filter({ has: page.getByText(name, { exact: true }) });

    const longName = await box(printBadge('資源ゴミ（びん・缶・ペットボトル）'));
    const shortName = await box(printBadge('燃えないゴミ'));
    expect(longName.height).toBeGreaterThan(shortName.height + TOLERANCE_PX);

    const tueSecond = await box(printBadge('てすと'));
    const friSecond = await box(printBadge('てすと2'));
    expect(Math.abs(friSecond.y - tueSecond.y)).toBeLessThanOrEqual(TOLERANCE_PX);

    const tueThird = await box(printBadge('びん'));
    const friThird = await box(printBadge('てすと3'));
    expect(Math.abs(friThird.y - tueThird.y)).toBeLessThanOrEqual(TOLERANCE_PX);
  });
});
