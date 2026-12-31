// 種類を追加するボタン（GOM-1 の FR1・FR3.1）。曜日カレンダーと印刷の間に1つだけ置く。
// 記号「＋」は読み上げで隠し、読み上げの名前は文字だけにする。押せないときは理由を見える文字で添えてつなぐ。
import { messageText, type Language } from '../i18n/messages';

interface AddTypeButtonProps {
  language: Language;
  /** 種類が20のとき true（曜日のいっぱいは保存のときに確かめる）。 */
  disabled: boolean;
  onAdd: () => void;
}

const REASON_ID = 'add-type-reason';

export function AddTypeButton({ language, disabled, onAdd }: AddTypeButtonProps) {
  return (
    <div className="add-type">
      <button
        type="button"
        className="button add-type__button"
        disabled={disabled}
        {...(disabled ? { 'aria-describedby': REASON_ID } : {})}
        data-testid="add-type"
        onClick={onAdd}
      >
        <span className="add-type__mark" aria-hidden="true">
          ＋
        </span>
        <span>{messageText(language, 'calendar.add')}</span>
      </button>
      {disabled && (
        <span id={REASON_ID} className="add-type__reason" data-testid="add-type-reason">
          {messageText(language, 'calendar.addLimit')}
        </span>
      )}
    </div>
  );
}
