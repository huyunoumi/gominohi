import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createFailingStore } from '../storage/__fixtures__/stores';
import { SavedToast } from './SavedToast';
import { badgeIn, renderScreen } from './__fixtures__/screen';

describe('SavedToast（単体）', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('「保存しました」は status として出し、2秒で消える', () => {
    const onDismiss = vi.fn();
    render(<SavedToast toast={{ kind: 'saved', id: 1 }} language="ja" onDismiss={onDismiss} />);
    expect(screen.getByRole('status')).toHaveTextContent('保存しました');
    act(() => vi.advanceTimersByTime(1999));
    expect(onDismiss).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('書けなかったときの知らせは alert として出し、自動では消えない', () => {
    const onDismiss = vi.fn();
    render(<SavedToast toast={{ kind: 'failed', id: 2 }} language="ja" onDismiss={onDismiss} />);
    expect(screen.getByRole('alert')).toHaveTextContent('保存できませんでした。このブラウザでは設定が残りません');
    act(() => vi.advanceTimersByTime(60_000));
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('× で閉じる', () => {
    const onDismiss = vi.fn();
    render(<SavedToast toast={{ kind: 'failed', id: 3 }} language="ja" onDismiss={onDismiss} />);
    fireEvent.click(screen.getByRole('button', { name: '知らせを閉じる' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('知らせがなければ何も出さない', () => {
    const { container } = render(<SavedToast toast={null} language="ja" onDismiss={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('SavedToast（画面の流れ）', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  it('書けなかったら保存できない警告のカードを出し（U3 の BR3.4。短い失敗の知らせは出さない）、画面の中は変えた内容のまま。次に書けたら「保存しました」に変わる', async () => {
    const failure = { write: true };
    const { user } = renderScreen(createFailingStore(failure));
    await user.click(badgeIn('wed', 'plastic'));
    await user.click(screen.getByTestId('weekday-toggle-sun'));
    await user.click(screen.getByTestId('type-editor-save'));
    expect(screen.getByRole('alert')).toHaveTextContent('この端末のブラウザには設定を保存できません');
    expect(screen.queryByTestId('save-failed-toast')).toBeNull();
    expect(badgeIn('sun', 'plastic')).toBeInTheDocument();

    failure.write = false;
    await user.click(badgeIn('sun', 'plastic'));
    await user.click(screen.getByTestId('type-editor-save'));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('保存しました');
  });
});
