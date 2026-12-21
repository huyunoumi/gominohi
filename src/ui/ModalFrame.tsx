// 小窓の土台（performance-design.md、frontend-components.md 4）。
// document.body の直下に描き、開いている間は後ろ（#root と下の小窓）を inert にする。
// Tab の移動を中に閉じ込め、Escape は一番上の小窓だけが受け取る。
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface ModalFrameProps {
  role: 'dialog' | 'alertdialog';
  labelledBy: string;
  onEscape: () => void;
  /** 外側（背景）を押したとき。渡さなければ何もしない。 */
  onBackdrop?: () => void;
  /** 閉じたとき、開く前に指していた場所に戻すか。 */
  restoreFocus?: boolean;
  className?: string;
  backdropClassName?: string;
  testId?: string;
  backdropTestId?: string;
  children: ReactNode;
}

/** 開いている小窓の重なり（下から上の順）。子の effect は親より先に動くため、描いた順の番号で並べる。 */
const stack: { element: HTMLElement; order: number }[] = [];
let renderSequence = 0;

function syncInert(): void {
  const root = document.getElementById('root');
  if (root !== null) {
    if (stack.length > 0) root.setAttribute('inert', '');
    else root.removeAttribute('inert');
  }
  stack.forEach(({ element }, index) => {
    if (index < stack.length - 1) element.setAttribute('inert', '');
    else element.removeAttribute('inert');
  });
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function focusables(container: HTMLElement): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (element) => !(element instanceof HTMLInputElement && element.type === 'radio' && !element.checked),
  );
}

export function ModalFrame({
  role,
  labelledBy,
  onEscape,
  onBackdrop,
  restoreFocus = false,
  className = 'modal',
  backdropClassName = 'modal-backdrop',
  testId,
  backdropTestId,
  children,
}: ModalFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [order] = useState(() => {
    renderSequence += 1;
    return renderSequence;
  });
  const escapeRef = useRef(onEscape);
  useEffect(() => {
    escapeRef.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    const element = ref.current;
    if (element === null) return undefined;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    stack.push({ element, order });
    stack.sort((a, b) => a.order - b.order);
    syncInert();
    return () => {
      const index = stack.findIndex((entry) => entry.element === element);
      if (index >= 0) stack.splice(index, 1);
      syncInert();
      if (restoreFocus && previous !== null && previous.isConnected) previous.focus();
    };
  }, [order, restoreFocus]);

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (stack.at(-1)?.element !== ref.current) return;
    if (event.key === 'Escape') {
      // 日本語の変換を Escape で取り消すときは、小窓を閉じる操作にしない。
      if (event.nativeEvent.isComposing) return;
      event.preventDefault();
      event.stopPropagation();
      escapeRef.current();
      return;
    }
    if (event.key !== 'Tab' || ref.current === null) return;
    const items = focusables(ref.current);
    const first = items[0];
    const last = items.at(-1);
    if (first === undefined || last === undefined) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return createPortal(
    <div
      className={backdropClassName}
      data-testid={backdropTestId}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onBackdrop?.();
      }}
    >
      <div
        ref={ref}
        className={className}
        role={role}
        aria-modal="true"
        aria-labelledby={labelledBy}
        data-testid={testId}
        onKeyDown={onKeyDown}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
