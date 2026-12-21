// 選ぶ部品（radiogroup）の矢印キーの動き（frontend-components.md 4）。
// 矢印キーで選ぶものを移し、選んだものだけを Tab で止まる場所にする。端では反対の端へ回る。
import { useRef } from 'react';

export function useRovingRadio<T extends string>(items: readonly T[], value: T, onChange: (value: T) => void) {
  const refs = useRef(new Map<T, HTMLButtonElement>());

  function register(item: T) {
    return (element: HTMLButtonElement | null) => {
      if (element === null) refs.current.delete(item);
      else refs.current.set(item, element);
    };
  }

  function onKeyDown(event: React.KeyboardEvent, item: T) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const index = items.indexOf(item);
    const next = items[(index + step + items.length) % items.length];
    if (next === undefined) return;
    onChange(next);
    refs.current.get(next)?.focus();
  }

  const focusTarget = items.includes(value) ? value : items[0];
  return { register, onKeyDown, tabIndexFor: (item: T) => (item === focusTarget ? 0 : -1) };
}
