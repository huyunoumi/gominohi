import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fail, ok, type GarbageType, type GarbageTypeDraft, type Result } from '../domain/model/types';
import { STORAGE_KEY } from '../storage/SettingsStorage';
import { asJson, validSaved } from '../storage/__fixtures__/savedSettings';
import { createMemoryStore } from '../storage/__fixtures__/stores';
import { badgeIn, column, renderScreen } from './__fixtures__/screen';
import { TypeEditor } from './TypeEditor';

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

function savedWithFullFriday() {
  const saved = validSaved();
  const extra = Array.from({ length: 4 }, (_, i) => ({
    id: `fri-${i}`,
    name: `金曜 ${i}`,
    icon: 'paper',
    color: 'gray',
    rule: { weekdays: ['fri'], frequency: 'every' },
    addedOrder: 10 + i,
  }));
  saved.garbageTypes = [...(saved.garbageTypes as unknown[]), ...extra];
  return createMemoryStore({ [STORAGE_KEY]: asJson(saved) });
}

function savedTypes(store: { peek(key: string): string | null }) {
  return (JSON.parse(store.peek(STORAGE_KEY) ?? '{}') as { garbageTypes: GarbageType[] }).garbageTypes;
}

describe('TypeEditor（編集）', () => {
  it('ゴミを押すと「<名前>の編集」の小窓が開き、名前の欄を指す', async () => {
    const { user } = renderScreen(createMemoryStore());
    await user.click(badgeIn('mon', 'burnable'));
    const dialog = screen.getByRole('dialog', { name: '燃えるゴミの編集' });
    expect(within(dialog).getByTestId('name-input')).toHaveFocus();
    expect(within(dialog).getByTestId('name-input')).toHaveValue('燃えるゴミ');
  });

  it('名前・アイコン・色・曜日を変えて保存すると、カレンダーが変わり、1回だけ書く', async () => {
    const store = createMemoryStore();
    const { user } = renderScreen(store);
    await user.click(badgeIn('mon', 'burnable'));
    const name = screen.getByTestId('name-input');
    await user.clear(name);
    await user.type(name, '可燃ごみ');
    await user.click(screen.getByTestId('icon-tab-emoji'));
    await user.click(screen.getByTestId('icon-emoji-fire'));
    await user.click(screen.getByTestId('color-teal'));
    await user.click(screen.getByTestId('weekday-toggle-mon'));
    await user.click(screen.getByTestId('weekday-toggle-tue'));
    expect(screen.getByTestId('rule-preview')).toHaveTextContent('確認：毎週 火・木曜日');
    await user.click(screen.getByTestId('type-editor-save'));

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(badgeIn('tue', 'burnable')).toHaveTextContent('可燃ごみ');
    expect(within(column('mon')).getByText('なし')).toBeInTheDocument();
    expect(store.writes).toHaveLength(1);
    expect(savedTypes(store).find((t) => t.id === 'burnable')).toMatchObject({
      name: '可燃ごみ',
      icon: 'emoji-fire',
      color: 'teal',
      rule: { weekdays: ['tue', 'thu'], frequency: 'every' },
    });
  });

  it('毎週を第N週に変え、週を選んで保存すると週の印が付く', async () => {
    const { user } = renderScreen(createMemoryStore());
    await user.click(badgeIn('wed', 'plastic'));
    await user.click(screen.getByTestId('frequency-nth'));
    await user.click(screen.getByTestId('week-1'));
    await user.click(screen.getByTestId('week-3'));
    await user.click(screen.getByTestId('type-editor-save'));
    expect(badgeIn('wed', 'plastic')).toHaveTextContent('[第1・3週]');
  });

  it('曜日を0にして保存すると、曜日の欄の下に理由の文を出し、その欄を指して、保存しない', async () => {
    const store = createMemoryStore();
    const { user } = renderScreen(store);
    await user.click(badgeIn('mon', 'burnable'));
    await user.click(screen.getByTestId('weekday-toggle-mon'));
    await user.click(screen.getByTestId('weekday-toggle-thu'));
    await user.click(screen.getByTestId('type-editor-save'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByTestId('weekday-error')).toHaveTextContent('曜日を選んでください');
    expect(screen.getByTestId('weekday-toggle-mon')).toHaveFocus();
    expect(store.writes).toHaveLength(0);
  });

  it('名前を空にすると名前の欄に理由を出して指す（不正が重なっても並びで最初の欄）', async () => {
    const { user } = renderScreen(createMemoryStore());
    await user.click(badgeIn('mon', 'burnable'));
    await user.clear(screen.getByTestId('name-input'));
    await user.click(screen.getByTestId('weekday-toggle-mon'));
    await user.click(screen.getByTestId('weekday-toggle-thu'));
    await user.click(screen.getByTestId('type-editor-save'));
    expect(screen.getByTestId('name-error')).toHaveTextContent('名前を入力してください');
    expect(screen.getByTestId('name-input')).toHaveFocus();
  });

  it('5種類ある曜日を選ぶと理由の文を出す。自分がいる曜日では自分を数えない', async () => {
    const { user } = renderScreen(savedWithFullFriday());
    await user.click(badgeIn('mon', 'burnable'));
    await user.click(screen.getByTestId('weekday-toggle-fri'));
    await user.click(screen.getByTestId('type-editor-save'));
    expect(screen.getByTestId('weekday-error')).toHaveTextContent('金曜日はすでに5種類あります');
    await user.click(screen.getByTestId('type-editor-cancel'));
    await user.click(screen.getByTestId('confirm-ok'));

    await user.click(badgeIn('fri', 'non-burnable'));
    await user.click(screen.getByTestId('type-editor-save'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('変更がなければそのまま閉じ、押したゴミにフォーカスが戻る', async () => {
    const store = createMemoryStore();
    const { user } = renderScreen(store);
    await user.click(badgeIn('thu', 'burnable'));
    await user.click(screen.getByTestId('type-editor-close'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(badgeIn('thu', 'burnable')).toHaveFocus();
    expect(store.writes).toHaveLength(0);
  });

  it('変更があれば閉じる前に確認し、「やめる」なら編集に戻り、「保存せずに閉じる」なら何も変えない', async () => {
    const store = createMemoryStore();
    const { user } = renderScreen(store);
    await user.click(badgeIn('thu', 'burnable'));
    await user.click(screen.getByTestId('weekday-toggle-sat'));
    await user.keyboard('{Escape}');
    expect(screen.getByRole('alertdialog', { name: '変更を保存せずに閉じますか？' })).toBeInTheDocument();
    await user.click(screen.getByTestId('confirm-cancel'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByTestId('type-editor-back'));
    await user.click(screen.getByTestId('confirm-ok'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(within(column('sat')).queryByTestId('type-badge-burnable')).toBeNull();
    expect(store.writes).toHaveLength(0);
  });

  it('削除は確認してから行い、「ゴミの種類を追加」のボタンを指す（FR4.1）', async () => {
    const store = createMemoryStore();
    const { user } = renderScreen(store);
    await user.click(badgeIn('wed', 'plastic'));
    await user.click(screen.getByTestId('editor-delete'));
    expect(screen.getByRole('alertdialog', { name: '「プラスチック」を削除しますか？' })).toBeInTheDocument();
    await user.click(screen.getByTestId('confirm-ok'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(within(column('wed')).queryByTestId('type-badge-plastic')).toBeNull();
    expect(screen.getByTestId('add-type')).toHaveFocus();
    expect(savedTypes(store).some((t) => t.id === 'plastic')).toBe(false);
  });

  it('追加の画面は曜日がすべて外れた状態で開き、そのまま保存すると「曜日を選んでください」を出して保存しない（FR2.1・FR2.2）', async () => {
    const store = createMemoryStore();
    const { user } = renderScreen(store);
    await user.click(screen.getByTestId('add-type'));
    const dialog = screen.getByRole('dialog', { name: '種類を追加' });
    for (const weekday of ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']) {
      expect(within(dialog).getByTestId(`weekday-toggle-${weekday}`)).toHaveAttribute('aria-pressed', 'false');
    }
    await user.type(screen.getByTestId('name-input'), '燃えるゴミ2');
    await user.click(screen.getByTestId('type-editor-save'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByTestId('weekday-error')).toHaveTextContent('曜日を選んでください');
    expect(screen.getByTestId('weekday-toggle-mon')).toHaveFocus();
    expect(store.writes).toHaveLength(0);
  });

  it('外側を押しても閉じない', async () => {
    const { user } = renderScreen(createMemoryStore());
    await user.click(badgeIn('wed', 'plastic'));
    await user.click(screen.getByTestId('type-editor-backdrop'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

describe('TypeEditor（追加と二度押し）', () => {
  const messageFor = (failure: Extract<Result, { ok: false }>) => failure.code;

  it('追加の見出しは「種類を追加」で、どの曜日も選ばれていない（FR2.1）', () => {
    render(<TypeEditor mode="add" language="ja" onSave={() => ok()} messageFor={messageFor} onClose={vi.fn()} />);
    expect(screen.getByRole('dialog', { name: '種類を追加' })).toBeInTheDocument();
    for (const weekday of ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']) {
      expect(screen.getByTestId(`weekday-toggle-${weekday}`)).toHaveAttribute('aria-pressed', 'false');
    }
    expect(screen.queryByTestId('editor-delete')).toBeNull();
  });

  it('TYPE_LIMIT・ICON_UNKNOWN は保存のボタンの上に出す', async () => {
    const user = userEvent.setup();
    render(
      <TypeEditor
        mode="add"
        language="ja"
        onSave={() => fail('TYPE_LIMIT', { codes: ['TYPE_LIMIT', 'ICON_UNKNOWN'] })}
        messageFor={(failure) => (failure.code === 'TYPE_LIMIT' ? '種類は20までです' : 'アイコンを選んでください')}
        onClose={vi.fn()}
      />,
    );
    await user.type(screen.getByTestId('name-input'), 'x');
    await user.click(screen.getByTestId('type-editor-save'));
    expect(screen.getByTestId('editor-error')).toHaveTextContent('種類は20までです');
  });

  it('二度押しでも1回だけ保存を頼み、保存に失敗しても次は押せる', async () => {
    const user = userEvent.setup();
    let reject: (reason: unknown) => void = () => undefined;
    const onSave = vi
      .fn<(draft: GarbageTypeDraft) => Promise<Result>>()
      .mockImplementationOnce(
        () =>
          new Promise<Result>((_, r) => {
            reject = r;
          }),
      )
      .mockImplementation(() => Promise.resolve(ok()));
    render(<TypeEditor mode="add" language="ja" onSave={onSave} messageFor={messageFor} onClose={vi.fn()} />);
    await user.type(screen.getByTestId('name-input'), 'びん');
    await user.dblClick(screen.getByTestId('type-editor-save'));
    expect(onSave).toHaveBeenCalledTimes(1);
    reject(new Error('boom'));
    await vi.waitFor(() => expect(screen.getByTestId('editor-error')).toBeInTheDocument());
    await user.click(screen.getByTestId('type-editor-save'));
    expect(onSave).toHaveBeenCalledTimes(2);
  });
});
