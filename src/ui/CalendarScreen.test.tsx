import { act, fireEvent, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEY } from '../storage/SettingsStorage';
import { SECRET_NAME, SECRET_TITLE, asJson, savedWithVersion, validSaved } from '../storage/__fixtures__/savedSettings';
import { createFailingStore, createMemoryStore } from '../storage/__fixtures__/stores';
import { badgeIn, calendarRegion, column, renderScreen } from './__fixtures__/screen';

const WEEKDAY_HEADINGS = ['月', '火', '水', '木', '金', '土', '日'];
/** 印刷の領域の名前（見出し。タイトル欄の名前も兼ねる、GOM-4）。 */
const PRINT_REGION = 'タイトル（任意・30文字まで）';

let warn: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

describe('CalendarScreen（起動の流れ）', () => {
  it('保存データがなければ、初期の5種類を7曜日に並べる', () => {
    renderScreen(createMemoryStore());
    const headings = within(calendarRegion()).getAllByRole('heading', { level: 2 });
    expect(headings.map((h) => h.textContent)).toEqual(WEEKDAY_HEADINGS);
    expect(badgeIn('mon', 'burnable')).toBeInTheDocument();
    expect(badgeIn('thu', 'burnable')).toBeInTheDocument();
    expect(badgeIn('fri', 'non-burnable')).toHaveTextContent('[第2・4週]');
    expect(within(column('sun')).getByText('なし')).toBeInTheDocument();
  });

  it('保存データがあれば、その曜日で表示する', () => {
    const saved = validSaved();
    const types = saved.garbageTypes as { id: string; rule: { weekdays: string[] } }[];
    const burnable = types.find((t) => t.id === 'burnable');
    if (burnable) burnable.rule.weekdays = ['sun'];
    renderScreen(createMemoryStore({ [STORAGE_KEY]: asJson(saved) }));
    expect(badgeIn('sun', 'burnable')).toHaveTextContent(SECRET_NAME);
    expect(within(column('mon')).getByText('なし')).toBeInTheDocument();
  });

  it('読めないデータでも初期値で開き、止まらない（理由の記号は記録に出す）', () => {
    renderScreen(createMemoryStore({ [STORAGE_KEY]: '{broken' }));
    expect(badgeIn('mon', 'burnable')).toHaveTextContent('燃えるゴミ');
    expect(JSON.stringify(warn.mock.calls)).toContain('DATA_UNPARSABLE');
  });

  it('区分の中身が決まりに合わなければ、全区分を初期値で始める', () => {
    const saved = validSaved();
    const types = saved.garbageTypes as { rule: unknown }[];
    if (types[0]) types[0].rule = { weekdays: ['mon'], frequency: 'nth', weeks: [6] };
    renderScreen(createMemoryStore({ [STORAGE_KEY]: asJson(saved) }));
    expect(badgeIn('mon', 'burnable')).toHaveTextContent('燃えるゴミ');
    expect(screen.getByTestId('print-sheet')).not.toHaveTextContent(SECRET_TITLE);
    expect(JSON.stringify(warn.mock.calls)).toContain('CONTENT_INVALID');
    expect(JSON.stringify(warn.mock.calls)).not.toContain(SECRET_NAME);
  });

  it('保存領域が使えなくても開く', () => {
    renderScreen(createFailingStore({ read: true }));
    expect(badgeIn('wed', 'plastic')).toBeInTheDocument();
  });

  it('見出しとページのタイトルにサービス名を出す', () => {
    renderScreen(createMemoryStore());
    expect(screen.getByRole('heading', { level: 1, name: 'ゴミの日カレンダー' })).toBeInTheDocument();
    expect(document.title).toBe('ゴミの日カレンダー');
  });

  it('見出しの階層が飛ばず、曜日カレンダーと印刷が別の領域になる（NFR4.2・BR6.3）', () => {
    renderScreen(createMemoryStore());
    const levels = screen.getAllByRole('heading').map((h) => Number(h.tagName.slice(1)));
    expect(levels[0]).toBe(1);
    let deepest = 0;
    for (const level of levels) {
      expect(level).toBeLessThanOrEqual(deepest + 1);
      deepest = Math.max(deepest, level);
    }
    // 曜日カレンダーは見えない名前（aria-label）、印刷は見出し（aria-labelledby）で名前を付ける（GOM-4 NFR1）。
    const regions = screen
      .getAllByRole('region')
      .map((r) => r.getAttribute('aria-labelledby') ?? r.getAttribute('aria-label'));
    expect(regions).not.toContain(null);
    expect(screen.getByRole('region', { name: '曜日カレンダー' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: PRINT_REGION })).toBeInTheDocument();
    expect(new Set(regions).size).toBe(regions.length);
  });

  it('文字を打ち込む欄は一覧表のタイトルと種類の名前だけで、住所・名前・メールアドレスを入力させない（AC6.6.2・NFR5.3・NFR5.7）', async () => {
    renderScreen(createMemoryStore());
    // U3 の言語の切り替え（select）は、決まった2つの選択肢だけで文字を打ち込めないので、別に確かめる。
    const languageSwitch = screen.getByTestId('language-switch');
    expect([...languageSwitch.querySelectorAll('option')].map((option) => option.value)).toEqual(['ja', 'en']);
    const textFields = () => [
      ...document.querySelectorAll(
        'textarea, select:not([data-testid="language-switch"]), [contenteditable], input:not([type="radio"])',
      ),
    ];
    expect(textFields().map((el) => el.getAttribute('data-testid'))).toEqual(['title-input']);
    expect(textFields()[0]).toHaveAttribute('autocomplete', 'off');
    await userEvent.setup().click(badgeIn('mon', 'burnable'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(textFields().map((el) => el.getAttribute('data-testid'))).toEqual(['title-input', 'name-input']);
    for (const field of textFields()) expect(field).not.toHaveAttribute('autocomplete', 'on');
  });

  it('開いただけでは保存しない（BR2.2）', () => {
    const store = createMemoryStore();
    renderScreen(store);
    expect(store.writes).toHaveLength(0);
  });
});

describe('CalendarScreen — U2 の追加・削除・知らせ', () => {
  function savedWith(types: unknown[]) {
    return createMemoryStore({ [STORAGE_KEY]: asJson({ ...validSaved(), garbageTypes: types }) });
  }

  /** count 個の種類。最初の fullFriday 個は金曜、残りは月〜木に順に置く。 */
  function typesOf(count: number, fullFriday = 0) {
    const weekdays = ['mon', 'tue', 'wed', 'thu'];
    return Array.from({ length: count }, (_, i) => ({
      id: `t${i}`,
      name: `t${i}`,
      icon: 'trash',
      color: 'gray',
      rule: { weekdays: [i < fullFriday ? 'fri' : weekdays[i % 4]], frequency: 'every' },
      addedOrder: i,
    }));
  }

  it('追加のボタンは画面に1つだけで、曜日カレンダーと印刷の間にある（FR1.1・FR1.2）', () => {
    renderScreen(createMemoryStore());
    const buttons = screen.getAllByRole('button', { name: 'ゴミの種類を追加' });
    expect(buttons).toHaveLength(1);
    const add = screen.getByTestId('add-type');
    expect(buttons[0]).toBe(add);
    const calendar = calendarRegion();
    const print = screen.getByRole('region', { name: PRINT_REGION });
    expect(calendar.contains(add)).toBe(false);
    expect(print.contains(add)).toBe(false);
    expect(calendar.compareDocumentPosition(add) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(add.compareDocumentPosition(print) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('追加のボタンを押すと追加の画面が曜日を選ばずに開き、曜日を選んで保存すると、その曜日の最後に増えて保存される（FR2.1）', async () => {
    const store = createMemoryStore();
    const { user } = renderScreen(store);
    await user.click(screen.getByTestId('add-type'));
    const dialog = screen.getByRole('dialog', { name: '種類を追加' });
    for (const weekday of ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']) {
      expect(within(dialog).getByTestId(`weekday-toggle-${weekday}`)).toHaveAttribute('aria-pressed', 'false');
    }
    await user.type(screen.getByTestId('name-input'), 'びん');
    await user.click(screen.getByTestId('icon-glass'));
    await user.click(screen.getByTestId('weekday-toggle-sun'));
    await user.click(screen.getByTestId('type-editor-save'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(within(column('sun')).getByText('びん')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('保存しました');
    expect(store.writes).toHaveLength(1);
  });

  it('削除するとカレンダーから消える', async () => {
    const { user } = renderScreen(createMemoryStore());
    await user.click(badgeIn('sat', 'paper'));
    await user.click(screen.getByTestId('editor-delete'));
    await user.click(screen.getByTestId('confirm-ok'));
    expect(within(column('sat')).getByText('なし')).toBeInTheDocument();
  });

  it('種類が0件なら、新しいボタンを指す案内を出す（FR4.2）', () => {
    renderScreen(savedWith([]));
    expect(screen.getByTestId('empty-notice')).toHaveTextContent(
      'ゴミの種類がありません。「ゴミの種類を追加」から追加してください',
    );
    expect(screen.getByTestId('add-type')).toBeEnabled();
  });

  it('20種類あれば知らせを出し、追加のボタンは押せず、理由をつなぐ（FR3.1）', () => {
    renderScreen(savedWith(typesOf(20)));
    expect(screen.getByTestId('limit-notice')).toHaveTextContent('種類は20までです');
    const add = screen.getByTestId('add-type');
    expect(add).toBeDisabled();
    expect(add).toHaveAccessibleDescription('種類は20までです');
  });

  it('5種類ある曜日があっても、19種類以下なら追加のボタンは押せる（FR3.1）', () => {
    renderScreen(savedWith(typesOf(19, 5)));
    expect(within(column('fri')).getAllByTestId(/^type-badge-/)).toHaveLength(5);
    expect(screen.getByTestId('add-type')).toBeEnabled();
    expect(screen.queryByTestId('limit-notice')).toBeNull();
  });

  it('5種類ある曜日を選んで保存すると、種類は増えず「金曜日はすでに5種類あります」を出す（FR3.2）', async () => {
    const store = savedWith(typesOf(5, 5));
    const { user } = renderScreen(store);
    await user.click(screen.getByTestId('add-type'));
    await user.type(screen.getByTestId('name-input'), 'びん');
    await user.click(screen.getByTestId('weekday-toggle-fri'));
    await user.click(screen.getByTestId('type-editor-save'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByTestId('weekday-error')).toHaveTextContent('金曜日はすでに5種類あります');
    expect(store.writes).toHaveLength(0);
    expect(within(column('fri')).getAllByTestId(/^type-badge-/)).toHaveLength(5);
  });

  it('追加の画面でやめると、追加のボタンにフォーカスが戻る（FR4.1）', async () => {
    const { user } = renderScreen(createMemoryStore());
    await user.click(screen.getByTestId('add-type'));
    await user.click(screen.getByTestId('type-editor-cancel'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByTestId('add-type')).toHaveFocus();
  });

  it('種類をすべて削除すると、直した案内が出て、フォーカスは追加のボタンに移る（FR4.1・FR4.2）', async () => {
    const { user } = renderScreen(savedWith(typesOf(1)));
    await user.click(badgeIn('mon', 't0'));
    await user.click(screen.getByTestId('editor-delete'));
    await user.click(screen.getByTestId('confirm-ok'));
    expect(screen.getByTestId('empty-notice')).toHaveTextContent('「ゴミの種類を追加」から追加してください');
    expect(screen.getByTestId('add-type')).toHaveFocus();
  });
});

describe('CalendarScreen — U4 のタイトルの読み込み（起動の流れ）', () => {
  function savedWithTitle(title: unknown): string {
    return asJson({ ...validSaved(), printTitle: title });
  }

  it('31文字のタイトルなら全区分を初期値で開き、理由を記録に出し、止まらない（NFR7.8・U1 の BR4.3）', () => {
    const title = `${SECRET_TITLE}${'あ'.repeat(31)}`;
    renderScreen(createMemoryStore({ [STORAGE_KEY]: savedWithTitle(title) }));
    expect(badgeIn('mon', 'burnable')).toHaveTextContent('燃えるゴミ');
    expect(screen.getByTestId('print-title')).toHaveTextContent(/^ゴミの日カレンダー$/);
    const logged = JSON.stringify(warn.mock.calls);
    expect(logged).toContain('TITLE_TOO_LONG');
    expect(logged).not.toContain(SECRET_TITLE);
    expect(logged).not.toContain(SECRET_NAME);
  });

  it('数値のタイトルでも全区分を初期値で開く（保存の層の形の確かめで弾く）', () => {
    renderScreen(createMemoryStore({ [STORAGE_KEY]: savedWithTitle(42) }));
    expect(badgeIn('mon', 'burnable')).toHaveTextContent('燃えるゴミ');
    expect(screen.getByTestId('print-title')).toHaveTextContent(/^ゴミの日カレンダー$/);
    expect(JSON.stringify(warn.mock.calls)).toContain('SHAPE_INVALID');
  });

  it('前後に空白のある30文字のタイトルは読めて、見出しは整えた値になる', () => {
    const thirty = 'あ'.repeat(30);
    renderScreen(createMemoryStore({ [STORAGE_KEY]: savedWithTitle(`  ${thirty}\u3000`) }));
    expect(screen.getByTestId('print-title').textContent).toBe(thirty);
    expect(badgeIn('mon', 'burnable')).toHaveTextContent(SECRET_NAME);
  });

  it('改行を含むタイトルは、改行を除いた値で見出しに出る', () => {
    renderScreen(createMemoryStore({ [STORAGE_KEY]: savedWithTitle('〇〇町\nのゴミの日') }));
    expect(screen.getByTestId('print-title').textContent).toBe('〇〇町のゴミの日');
  });
});

describe('CalendarScreen — U4 のタイトルの保存と印刷', () => {
  const MARK = '秘密のタイトルXYZ';

  function savedTitle(store: { peek(key: string): string | null }): unknown {
    const raw = store.peek(STORAGE_KEY);
    return raw === null ? undefined : (JSON.parse(raw) as { printTitle?: unknown }).printTitle;
  }

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('入力して0.5秒たつと保存され、開き直すと欄と見出しに出る', () => {
    const store = createMemoryStore();
    const first = renderScreen(store);
    fireEvent.change(screen.getByTestId('title-input'), { target: { value: '〇〇町のゴミの日' } });
    act(() => vi.advanceTimersByTime(500));
    expect(savedTitle(store)).toBe('〇〇町のゴミの日');
    first.unmount();
    renderScreen(store);
    expect(screen.getByTestId('title-input')).toHaveValue('〇〇町のゴミの日');
    expect(screen.getByTestId('print-title').textContent).toBe('〇〇町のゴミの日');
  });

  it('印刷を押すと、印刷の時点で見出しが新しいタイトルになっていて、印刷は1回（NFR3.9）', () => {
    const seen: (string | null)[] = [];
    const print = vi.spyOn(window, 'print').mockImplementation(() => {
      seen.push(screen.getByTestId('print-title').textContent);
    });
    renderScreen(createMemoryStore());
    fireEvent.change(screen.getByTestId('title-input'), { target: { value: '〇〇町' } });
    fireEvent.click(screen.getByTestId('print-button'));
    expect(print).toHaveBeenCalledTimes(1);
    expect(seen).toEqual(['〇〇町']);
  });

  it('書き込みに失敗しても、保存できない警告のカードが出て、欄の文字が残り、印刷でき、次のきっかけで書き直す（NFR7.9・U3 の BR3.4）', () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const store = createFailingStore({ write: true });
    const setItem = vi.spyOn(store, 'setItem');
    renderScreen(store);
    const input = screen.getByTestId('title-input');
    fireEvent.change(input, { target: { value: '〇〇町' } });
    fireEvent.blur(input);
    expect(screen.getByTestId('notice-warning-storage')).toBeVisible();
    expect(screen.queryByTestId('save-failed-toast')).toBeNull();
    expect(input).toHaveValue('〇〇町');
    expect(screen.getByTestId('print-title').textContent).toBe('〇〇町');
    const writesAfterFirst = setItem.mock.calls.length;
    expect(writesAfterFirst).toBeGreaterThan(0);
    fireEvent.click(screen.getByTestId('print-button'));
    expect(print).toHaveBeenCalledTimes(1);
    expect(setItem.mock.calls.length).toBeGreaterThan(writesAfterFirst);
  });

  it('保存の失敗でも読み込みの失敗でも、記録にタイトルの文字を出さない（NFR5.9）', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    renderScreen(createFailingStore({ write: true }));
    fireEvent.change(screen.getByTestId('title-input'), { target: { value: MARK } });
    fireEvent.blur(screen.getByTestId('title-input'));
    const logged = JSON.stringify([warn.mock.calls, error.mock.calls]);
    expect(logged).not.toContain(MARK);
  });
});

// ---- U3 言語と設定の守り ----

const EN_REGION = 'Weekly calendar';

function written(store: { peek(key: string): string | null }): Record<string, unknown> {
  const raw = store.peek(STORAGE_KEY);
  if (raw === null) throw new Error('nothing was written');
  return JSON.parse(raw) as Record<string, unknown>;
}

function storeWithRaw(raw: string) {
  return createMemoryStore({ [STORAGE_KEY]: raw });
}

function savedWithInvalidTypes(change: Record<string, unknown> = {}): string {
  const saved = { ...validSaved(), ...change };
  const types = saved.garbageTypes as { rule: unknown }[];
  if (types[0]) types[0].rule = { weekdays: ['mon'], frequency: 'nth', weeks: [6] };
  return asJson(saved);
}

/** 「燃えるゴミ」（月曜日）の曜日に日曜日を足して保存する。 */
async function saveBurnable(user: ReturnType<typeof userEvent.setup>, regionName?: string) {
  await user.click(badgeIn('mon', 'burnable', regionName));
  await user.click(screen.getByTestId('weekday-toggle-sun'));
  await user.click(screen.getByTestId('type-editor-save'));
}

afterEach(() => {
  document.documentElement.lang = '';
  document.title = '';
});

describe('CalendarScreen — U3 の起動の流れ（performance-design の「この手順のテスト」）', () => {
  it('保存なし・en-US → 英語の表示と英語の初期名、案内。言語の区分の写しは null（BR1.1・ADR-006）', async () => {
    const store = createMemoryStore();
    const { user } = renderScreen(store, '', ['en-US']);
    expect(screen.getByRole('heading', { level: 1, name: 'Garbage Day Calendar' })).toBeInTheDocument();
    expect(badgeIn('mon', 'burnable', EN_REGION)).toHaveTextContent('Burnable');
    expect(screen.getByTestId('notice-info')).toBeVisible();
    expect(screen.getByTestId('notice-info')).toHaveTextContent('Collection days are just examples.');
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('Garbage Day Calendar');
    expect(store.writes).toHaveLength(0);
    await user.click(screen.getByTestId('notice-dismiss-info'));
    expect(written(store).language).toBeNull();
  });

  it('言語 en・種類が不正・ja-JP → 英語の表示（言語は残る）、英語の初期名、読み込めなかった警告、区分は en', async () => {
    const store = storeWithRaw(savedWithInvalidTypes({ language: 'en' }));
    const { user } = renderScreen(store, '', ['ja-JP']);
    expect(screen.getByRole('heading', { level: 1, name: 'Garbage Day Calendar' })).toBeInTheDocument();
    expect(badgeIn('mon', 'burnable', EN_REGION)).toHaveTextContent('Burnable');
    expect(screen.getByTestId('notice-warning-load')).toBeVisible();
    expect(store.writes).toHaveLength(0);
    await user.click(screen.getByTestId('notice-dismiss-info'));
    expect(written(store).language).toBe('en');
  });

  it('言語 fr・ja-JP → 日本語の表示、日本語の初期名（区分の不正なので初期値）、警告、区分は null', async () => {
    const store = storeWithRaw(asJson({ ...validSaved(), language: 'fr' }));
    const { user } = renderScreen(store, '', ['ja-JP']);
    expect(screen.getByRole('heading', { level: 1, name: 'ゴミの日カレンダー' })).toBeInTheDocument();
    expect(badgeIn('mon', 'burnable')).toHaveTextContent('燃えるゴミ');
    expect(badgeIn('mon', 'burnable')).not.toHaveTextContent(SECRET_NAME);
    expect(screen.getByTestId('notice-warning-load')).toBeVisible();
    expect(JSON.stringify(warn.mock.calls)).toContain('LANGUAGE_UNKNOWN');
    await user.click(screen.getByTestId('notice-dismiss-info'));
    expect(written(store).language).toBeNull();
  });

  it.each([
    ['1000文字の文字列', 'x'.repeat(1000)],
    ['数値', 1],
    ['配列', []],
  ])('言語の値が%sでも画面が出て、警告が出て、区分は null（NFR7.13）', async (_label, language) => {
    const store = storeWithRaw(asJson({ ...validSaved(), language }));
    const { user } = renderScreen(store, '', ['ja-JP']);
    expect(badgeIn('mon', 'burnable')).toHaveTextContent('燃えるゴミ');
    expect(screen.getByTestId('notice-warning-load')).toBeVisible();
    await user.click(screen.getByTestId('notice-dismiss-info'));
    expect(written(store).language).toBeNull();
  });

  it('壊れた JSON・en-US → 英語の表示、英語の初期名、読み込めなかった警告', () => {
    renderScreen(storeWithRaw('{not json'), '', ['en-US']);
    expect(screen.getByRole('heading', { level: 1, name: 'Garbage Day Calendar' })).toBeInTheDocument();
    expect(badgeIn('mon', 'burnable', EN_REGION)).toHaveTextContent('Burnable');
    expect(screen.getByTestId('notice-warning-load')).toBeVisible();
    expect(screen.getByTestId('notice-warning-load')).toHaveTextContent("Your saved settings couldn't be read");
  });

  it('版 2・en-US → 英語の表示、英語の初期名、新しい版の警告', () => {
    renderScreen(storeWithRaw(asJson(savedWithVersion(2))), '', ['en-US']);
    expect(badgeIn('mon', 'burnable', EN_REGION)).toHaveTextContent('Burnable');
    expect(screen.getByTestId('notice-warning-newer')).toBeVisible();
    expect(screen.getByTestId('notice-warning-load')).not.toBeVisible();
  });

  it('保存領域が使えない・ja-JP → 日本語の表示、日本語の初期名、保存できない警告、案内', () => {
    renderScreen(createFailingStore({ read: true }), '', ['ja-JP']);
    expect(screen.getByRole('heading', { level: 1, name: 'ゴミの日カレンダー' })).toBeInTheDocument();
    expect(badgeIn('mon', 'burnable')).toHaveTextContent('燃えるゴミ');
    expect(screen.getByTestId('notice-warning-storage')).toBeVisible();
    expect(screen.getByTestId('notice-info')).toBeVisible();
  });

  it('正しい保存データで案内を閉じていれば、カードは1枚も出ない', () => {
    const saved = { ...validSaved(), notices: [{ noticeId: 'sample-schedule', dismissed: true }] };
    renderScreen(storeWithRaw(asJson(saved)));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByTestId('notice-info')).not.toBeVisible();
  });
});

describe('CalendarScreen — U3 の言語の切り替え（BR1.3・BR1.4・NFR3.11）', () => {
  it('選んだ直後に見出し・週の印・一覧表の空の見出し・lang・タブの名前が変わり、種類の名前とタイトルは変わらない。区分に書かれ、知らせが出る', async () => {
    const saved = validSaved();
    saved.printTitle = '';
    const store = storeWithRaw(asJson(saved));
    const { user } = renderScreen(store);
    expect(document.documentElement.lang).toBe('ja');
    await user.selectOptions(screen.getByLabelText('表示の言語'), 'en');

    expect(screen.getByRole('heading', { level: 1, name: 'Garbage Day Calendar' })).toBeInTheDocument();
    const headings = within(calendarRegion(EN_REGION)).getAllByRole('heading', { level: 2 });
    expect(headings.map((h) => h.textContent)).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    expect(badgeIn('fri', 'non-burnable', EN_REGION)).toHaveTextContent('[2nd & 4th]');
    expect(screen.getByTestId('print-title').textContent).toBe('Garbage Day Calendar');
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('Garbage Day Calendar');
    expect(badgeIn('mon', 'burnable', EN_REGION)).toHaveTextContent(SECRET_NAME);
    expect(screen.getByLabelText('Language')).toHaveValue('en');

    expect(store.writes).toHaveLength(1);
    expect(written(store).language).toBe('en');
    expect(screen.getByTestId('saved-toast')).toHaveTextContent('Saved');
  });

  it('タイトルは言語を切り替えても変わらない（FR9.4a）', async () => {
    const { user } = renderScreen(storeWithRaw(asJson(validSaved())));
    await user.selectOptions(screen.getByTestId('language-switch'), 'en');
    expect(screen.getByTestId('print-title').textContent).toBe(SECRET_TITLE);
    expect(screen.getByTestId('title-input')).toHaveValue(SECRET_TITLE);
  });

  it('ブラウザの言語で en のとき、区分が null なら「English」を選んでも保存する。区分も同じになったら何もしない', async () => {
    const store = createMemoryStore();
    const { user } = renderScreen(store, '', ['en-US']);
    await user.selectOptions(screen.getByTestId('language-switch'), 'en');
    expect(store.writes).toHaveLength(1);
    expect(written(store).language).toBe('en');
    await user.selectOptions(screen.getByTestId('language-switch'), 'en');
    expect(store.writes).toHaveLength(1);
  });

  it('書き込みに失敗しても表示は新しい言語のまま、保存できない警告が出る', async () => {
    const { user } = renderScreen(createFailingStore({ write: true }));
    await user.selectOptions(screen.getByTestId('language-switch'), 'en');
    expect(screen.getByRole('heading', { level: 1, name: 'Garbage Day Calendar' })).toBeInTheDocument();
    expect(screen.getByTestId('notice-warning-storage')).toBeVisible();
    expect(screen.queryByTestId('saved-toast')).toBeNull();
  });
});

describe('CalendarScreen — U3 の「収集日は例です」の案内（BR3.2）', () => {
  it('× で案内が消え、dismissed: true が書かれる（「保存しました」は出ない）', async () => {
    const store = createMemoryStore();
    const { user } = renderScreen(store);
    await user.click(screen.getByRole('button', { name: 'お知らせを閉じる' }));
    expect(screen.getByTestId('notice-info')).not.toBeVisible();
    expect(store.writes).toHaveLength(1);
    expect(written(store).notices).toEqual([{ noticeId: 'sample-schedule', dismissed: true }]);
    expect(screen.queryByTestId('saved-toast')).toBeNull();
  });

  it('種類の保存で案内が消え、種類と案内の区分が1回で書かれる', async () => {
    const store = createMemoryStore();
    const { user } = renderScreen(store);
    await saveBurnable(user);
    expect(screen.getByTestId('notice-info')).not.toBeVisible();
    expect(store.writes).toHaveLength(1);
    const result = written(store);
    expect(result.notices).toEqual([{ noticeId: 'sample-schedule', dismissed: true }]);
    expect((result.garbageTypes as { id: string; rule: { weekdays: string[] } }[])[0]?.rule.weekdays).toContain('sun');
    expect(screen.getByTestId('saved-toast')).toHaveTextContent('保存しました');
  });

  it('削除では案内は消えない', async () => {
    const store = createMemoryStore();
    const { user } = renderScreen(store);
    await user.click(badgeIn('sat', 'paper'));
    await user.click(screen.getByTestId('editor-delete'));
    await user.click(screen.getByTestId('confirm-ok'));
    expect(screen.getByTestId('notice-info')).toBeVisible();
    expect(written(store).notices).toEqual([{ noticeId: 'sample-schedule', dismissed: false }]);
  });
});

describe('CalendarScreen — U3 の壊れた内容の守り・新しい版・保存できないとき（BR2・BR3.3・BR3.4）', () => {
  it('壊れた内容で起動 → 警告のカードを閉じる → 書き込み0回・保存内容は元の文字列のまま。種類を保存 → 1回書き、警告が消える（NFR7.11）', async () => {
    const store = storeWithRaw('{not json');
    const { user } = renderScreen(store);
    await user.click(screen.getByTestId('notice-dismiss-warning-load'));
    expect(screen.getByTestId('notice-warning-load')).not.toBeVisible();
    expect(store.writes).toHaveLength(0);
    expect(store.peek(STORAGE_KEY)).toBe('{not json');

    await saveBurnable(user);
    expect(store.writes).toHaveLength(1);
    expect(written(store).schemaVersion).toBe(1);
  });

  it('壊れた内容で起動して種類を保存すると、読み込めなかった警告（閉じていない）が消える', async () => {
    const store = storeWithRaw('{not json');
    const { user } = renderScreen(store);
    expect(screen.getByTestId('notice-warning-load')).toBeVisible();
    await saveBurnable(user);
    expect(screen.getByTestId('notice-warning-load')).not.toBeVisible();
  });

  it('版 2 で起動 → 種類の保存・言語の切り替え・最初の状態に戻す → 保存内容は変わらず、新しい版の警告を出し直す（NFR7.12）', async () => {
    const raw = asJson(savedWithVersion(2));
    const store = storeWithRaw(raw);
    const { user } = renderScreen(store);
    await user.click(screen.getByTestId('notice-dismiss-warning-newer'));
    expect(screen.getByTestId('notice-warning-newer')).not.toBeVisible();

    await saveBurnable(user);
    expect(screen.getByTestId('notice-warning-newer')).toBeVisible();
    await user.click(screen.getByTestId('notice-dismiss-warning-newer'));

    await user.selectOptions(screen.getByTestId('language-switch'), 'en');
    expect(screen.getByTestId('notice-warning-newer')).toBeVisible();
    await user.click(screen.getByTestId('notice-dismiss-warning-newer'));

    await user.click(screen.getByTestId('reset-button'));
    await user.click(screen.getByTestId('confirm-ok'));
    expect(screen.getByTestId('notice-warning-newer')).toBeVisible();

    expect(store.writes).toHaveLength(0);
    expect(store.peek(STORAGE_KEY)).toBe(raw);
    expect(screen.queryByTestId('save-failed-toast')).toBeNull();
  });

  it('書き込みが失敗する保存領域 → 保存できない警告（閉じていても出し直す）。短い失敗の知らせは出ない。表示は変えたとおり', async () => {
    const failure = { write: true };
    const { user } = renderScreen(createFailingStore(failure));
    expect(screen.getByTestId('notice-warning-storage')).not.toBeVisible();
    await saveBurnable(user);
    expect(screen.getByTestId('notice-warning-storage')).toBeVisible();
    expect(screen.queryByTestId('save-failed-toast')).toBeNull();
    expect(badgeIn('sun', 'burnable')).toBeInTheDocument();

    await user.click(screen.getByTestId('notice-dismiss-warning-storage'));
    expect(screen.getByTestId('notice-warning-storage')).not.toBeVisible();
    await user.click(screen.getByTestId('notice-dismiss-info'));
    expect(screen.getByTestId('notice-warning-storage')).toBeVisible();

    // 後の保存で書けたら、保存できない警告を消す
    failure.write = false;
    await user.selectOptions(screen.getByTestId('language-switch'), 'en');
    expect(screen.getByTestId('notice-warning-storage')).not.toBeVisible();
  });
});

describe('CalendarScreen — U3 の最初の状態に戻す（BR4.1・BR4.2・NFR7.14）', () => {
  function customizedStore() {
    const saved = { ...validSaved(), language: 'en', notices: [{ noticeId: 'sample-schedule', dismissed: true }] };
    return storeWithRaw(asJson(saved));
  }

  it('押すと確認が出る。やめるで書き込み0回・何も変わらず、フォーカスはボタンに戻る', async () => {
    const store = customizedStore();
    const { user } = renderScreen(store);
    const button = screen.getByRole('button', { name: 'Reset to defaults' });
    await user.click(button);
    const dialog = screen.getByRole('alertdialog');
    expect(dialog).toHaveTextContent('Reset to defaults? Garbage types, collection days, and the title will be reset.');
    expect(within(dialog).getByTestId('confirm-ok')).toHaveTextContent('Reset');
    await user.click(within(dialog).getByTestId('confirm-cancel'));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(store.writes).toHaveLength(0);
    expect(badgeIn('mon', 'burnable', EN_REGION)).toHaveTextContent(SECRET_NAME);
    expect(document.activeElement).toBe(screen.getByTestId('reset-button'));
  });

  it('Escape でもやめる（書き込み0回）', async () => {
    const store = customizedStore();
    const { user } = renderScreen(store);
    await user.click(screen.getByTestId('reset-button'));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(store.writes).toHaveLength(0);
    expect(screen.getByTestId('print-title').textContent).toBe(SECRET_TITLE);
  });

  it('戻すで初期の5種類（今の言語の名前）・空のタイトル・案内が出て、言語はそのまま。1回書き、「保存しました」', async () => {
    const store = customizedStore();
    const { user } = renderScreen(store);
    await user.click(screen.getByTestId('reset-button'));
    await user.click(screen.getByTestId('confirm-ok'));

    expect(badgeIn('mon', 'burnable', EN_REGION)).toHaveTextContent('Burnable');
    expect(badgeIn('sat', 'paper', EN_REGION)).toHaveTextContent('Paper');
    expect(screen.getByTestId('print-title').textContent).toBe('Garbage Day Calendar');
    expect(screen.getByTestId('title-input')).toHaveValue('');
    expect(screen.getByTestId('notice-info')).toBeVisible();
    expect(document.documentElement.lang).toBe('en');

    expect(store.writes).toHaveLength(1);
    const result = written(store);
    expect(result.language).toBe('en');
    expect(result.printTitle).toBe('');
    expect(result.notices).toEqual([{ noticeId: 'sample-schedule', dismissed: false }]);
    expect((result.garbageTypes as { name: string }[]).map((type) => type.name)).toEqual([
      'Burnable',
      'Non-burnable',
      'Plastic',
      'Recyclables',
      'Paper',
    ]);
    expect(screen.getByTestId('saved-toast')).toHaveTextContent('Saved');
  });

  it('壊れた内容のまま戻すと、守りが解けて読み込めなかった警告が消える', async () => {
    const store = storeWithRaw('{not json');
    const { user } = renderScreen(store);
    await user.click(screen.getByTestId('reset-button'));
    await user.click(screen.getByTestId('confirm-ok'));
    expect(store.writes).toHaveLength(1);
    expect(screen.getByTestId('notice-warning-load')).not.toBeVisible();
  });

  it('書けなくても画面の中は初期値になり、保存できない警告が出る', async () => {
    const { user } = renderScreen(createFailingStore({ write: true, initial: asJson(validSaved()) }));
    await user.click(screen.getByTestId('reset-button'));
    await user.click(screen.getByTestId('confirm-ok'));
    expect(badgeIn('mon', 'burnable')).toHaveTextContent('燃えるゴミ');
    expect(screen.getByTestId('notice-warning-storage')).toBeVisible();
    expect(screen.queryByTestId('saved-toast')).toBeNull();
  });
});

/** 最初の種類の名前とタイトルに目印の文字を入れた保存データ。 */
function markedSaved(typeMark: string, titleMark: string): Record<string, unknown> {
  const saved = validSaved();
  const first = (saved.garbageTypes as { name: string }[])[0];
  if (first !== undefined) first.name = typeMark;
  saved.printTitle = titleMark;
  return saved;
}

describe('CalendarScreen — U3 の記録（NFR5.11）', () => {
  const TYPE_MARK = '秘密の種類XYZ';
  const TITLE_MARK = '秘密のタイトルXYZ';

  it('壊れた保存内容・不正な区分・書き込みの失敗のどれでも、記録に種類の名前とタイトルが出ない', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const broken = `{"schemaVersion":1,"printTitle":"${TITLE_MARK}","garbageTypes":[{"name":"${TYPE_MARK}"`;
    const first = renderScreen(storeWithRaw(broken));
    first.unmount();

    const invalid = markedSaved(TYPE_MARK, TITLE_MARK);
    invalid.language = TYPE_MARK;
    const second = renderScreen(storeWithRaw(asJson(invalid)));
    second.unmount();

    const valid = markedSaved(TYPE_MARK, TITLE_MARK);
    const { user } = renderScreen(createFailingStore({ write: true, initial: asJson(valid) }));
    await user.selectOptions(screen.getByTestId('language-switch'), 'en');
    await user.click(screen.getByTestId('reset-button'));
    await user.click(screen.getByTestId('confirm-ok'));

    const logged = JSON.stringify([warn.mock.calls, error.mock.calls]);
    expect(logged).toContain('DATA_UNPARSABLE');
    expect(logged).toContain('LANGUAGE_UNKNOWN');
    expect(logged).toContain('WRITE_FAILED');
    expect(logged).not.toContain(TYPE_MARK);
    expect(logged).not.toContain(TITLE_MARK);
  });
});
