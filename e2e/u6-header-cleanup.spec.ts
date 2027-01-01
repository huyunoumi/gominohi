// GOM-4 見出しの整理の通しのテスト（Chromium・WebKit）。毎回、空の保存領域（新しいブラウザの文脈）から始める。
// 画面の撮影（幅 375px・1280px）は test-results/ に残す。見た目（NFR4）は目で確かめる。
import { expect, test } from '@playwright/test';

const STORAGE_KEY = 'gominohi-calendar:settings';
const JA_TITLE = 'タイトル（任意・30文字まで）';
const CALENDAR_NAME = '曜日カレンダー';

test('流れ1：「曜日カレンダー」の文字を出さず、印刷のカードの見出しがタイトル欄の名前になる → 打ち込んで開き直しても残る（FR1.1・FR2.1・FR3.1〜FR3.3）', async ({
  page,
}) => {
  await page.goto('/');

  // FR1.1：曜日カレンダーの見出しの文字は画面に出さず、領域には見えない名前で残す（NFR1）
  const calendar = page.getByRole('region', { name: CALENDAR_NAME });
  await expect(calendar).toBeVisible();
  await expect(page.locator('body')).not.toContainText(CALENDAR_NAME, { useInnerText: true });
  await expect(page.locator('#calendar-heading')).toHaveCount(0);

  // FR2.1・FR3.1：印刷のカードの見出しが新しい文字で、カードの中でその文字は1回だけ
  const print = page.getByRole('region', { name: JA_TITLE });
  await expect(print.getByRole('heading', { level: 2 })).toHaveText(JA_TITLE);
  await expect(print.getByText(JA_TITLE)).toHaveCount(1);
  await expect(print.locator('label')).toHaveCount(0);

  // FR3.2：タイトル欄は見出しと同じ名前で見つかる
  const input = print.getByRole('textbox', { name: JA_TITLE });
  await expect(input).toBeVisible();
  await expect(input).toHaveAttribute('aria-labelledby', 'print-heading');

  // FR3.3：文字数の表示と保存はそのまま
  await input.fill('〇〇町のゴミの日');
  await expect(page.getByTestId('title-count')).toHaveText('8/30');
  await expect
    .poll(async () => page.evaluate((key) => window.localStorage.getItem(key), STORAGE_KEY), { timeout: 3_000 })
    .toContain('〇〇町のゴミの日');
  await page.reload();
  await expect(page.getByRole('textbox', { name: JA_TITLE })).toHaveValue('〇〇町のゴミの日');
});

for (const width of [375, 1280]) {
  test(`画面の撮影：幅 ${width}px（NFR4。カードの上の余白と、見出しとタイトル欄の間を目で確かめる）`, async ({
    page,
    browserName,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('region', { name: JA_TITLE })).toBeVisible();
    await page.screenshot({ path: `test-results/u6-header-cleanup-${browserName}-${width}.png`, fullPage: true });
    // 撮影だけにしない：見出しと欄の間が空きすぎず、重ならないこと（0〜32px）
    const heading = await page.locator('#print-heading').boundingBox();
    const field = await page.getByTestId('title-input').boundingBox();
    expect(heading).not.toBeNull();
    expect(field).not.toBeNull();
    if (heading && field) {
      const gap = field.y - (heading.y + heading.height);
      expect(gap).toBeGreaterThanOrEqual(0);
      expect(gap).toBeLessThanOrEqual(32);
    }
  });
}
