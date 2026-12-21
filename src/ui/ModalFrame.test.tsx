import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ModalFrame } from './ModalFrame';

let root: HTMLDivElement;

beforeEach(() => {
  root = document.createElement('div');
  root.id = 'root';
  document.body.appendChild(root);
});

afterEach(() => {
  root.remove();
});

function Frame({ onEscape = () => undefined, label = '小窓' }: { onEscape?: () => void; label?: string }) {
  return (
    <ModalFrame role="dialog" labelledBy="frame-title" onEscape={onEscape} testId={`frame-${label}`}>
      <h2 id="frame-title">{label}</h2>
      <button type="button">最初</button>
      <button type="button">まんなか</button>
      <button type="button">最後</button>
    </ModalFrame>
  );
}

function renderInRoot(ui: React.ReactElement) {
  return render(ui, { container: root });
}

describe('ModalFrame（小窓の土台）', () => {
  it('document.body の直下に描き、役割と aria-modal と見出しの名前を持つ', () => {
    renderInRoot(<Frame />);
    const dialog = screen.getByRole('dialog', { name: '小窓' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(root.contains(dialog)).toBe(false);
    expect(document.body.contains(dialog)).toBe(true);
  });

  it('開いている間は #root を inert にし、閉じたら外す', () => {
    const view = renderInRoot(<Frame />);
    expect(root).toHaveAttribute('inert');
    view.unmount();
    expect(root).not.toHaveAttribute('inert');
  });

  it('Tab を中に閉じ込める：最後から Tab で最初へ、最初から Shift+Tab で最後へ', async () => {
    const user = userEvent.setup();
    renderInRoot(<Frame />);
    screen.getByRole('button', { name: '最後' }).focus();
    await user.tab();
    expect(screen.getByRole('button', { name: '最初' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: '最後' })).toHaveFocus();
  });

  it('変換中（isComposing）の Escape では onEscape を呼ばない', () => {
    const onEscape = vi.fn();
    renderInRoot(<Frame onEscape={onEscape} />);
    const dialog = screen.getByTestId('frame-小窓');
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, isComposing: true }));
    expect(onEscape).not.toHaveBeenCalled();
  });

  it('Escape で onEscape を呼ぶ', async () => {
    const onEscape = vi.fn();
    const user = userEvent.setup();
    renderInRoot(<Frame onEscape={onEscape} />);
    screen.getByRole('button', { name: '最初' }).focus();
    await user.keyboard('{Escape}');
    expect(onEscape).toHaveBeenCalledTimes(1);
  });

  it('小窓を重ねると下の小窓も inert にし、上を閉じると後ろから順に外す', async () => {
    const user = userEvent.setup();
    const outerEscape = vi.fn();
    function Nested() {
      const [inner, setInner] = useState(true);
      return (
        <ModalFrame role="dialog" labelledBy="outer-title" onEscape={outerEscape} testId="outer">
          <h2 id="outer-title">外</h2>
          <button type="button">外のボタン</button>
          {inner && (
            <ModalFrame role="alertdialog" labelledBy="inner-title" onEscape={() => setInner(false)} testId="inner">
              <h2 id="inner-title">内</h2>
              <button type="button">内のボタン</button>
            </ModalFrame>
          )}
        </ModalFrame>
      );
    }
    renderInRoot(<Nested />);
    expect(screen.getByTestId('outer')).toHaveAttribute('inert');
    screen.getByRole('button', { name: '内のボタン' }).focus();
    await user.keyboard('{Escape}');
    expect(outerEscape).not.toHaveBeenCalled();
    expect(screen.queryByTestId('inner')).toBeNull();
    expect(screen.getByTestId('outer')).not.toHaveAttribute('inert');
    expect(root).toHaveAttribute('inert');
  });
});
