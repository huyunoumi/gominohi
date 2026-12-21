// 編集画面（frontend-components.md、functional-spec 流れ A〜E）。種類の追加（add）と編集（edit）。
// 並び：名前 → アイコン → 色 → 収集日 → 理由 →（edit だけ）削除。幅 768px 未満は画面全体、以上は小窓。
import { useEffect, useRef, useState } from 'react';
import {
  createAddDraft,
  createEditDraft,
  isDraftDirty,
  setFrequency,
  toGarbageTypeDraft,
  toggleWeek,
  toggleWeekday,
  type EditorDraft,
} from '../domain/editorDraft';
import {
  fail,
  type Failure,
  type GarbageType,
  type GarbageTypeDraft,
  type ReasonCode,
  type Result,
  type Weekday,
} from '../domain/model/types';
import { messageText, type Language } from '../i18n/messages';
import { ColorPicker } from './ColorPicker';
import { ConfirmDialog } from './ConfirmDialog';
import { IconPicker } from './IconPicker';
import { ModalFrame } from './ModalFrame';
import { NameInput } from './NameInput';
import { ScheduleInput } from './ScheduleInput';

type EditorProps =
  { mode: 'add'; weekday: Weekday; type?: undefined } | { mode: 'edit'; type: GarbageType; weekday?: Weekday };

type TypeEditorProps = EditorProps & {
  language: Language;
  /** 確かめて保存を頼む。成功なら呼んだ側が閉じる。 */
  onSave: (draft: GarbageTypeDraft) => Result | Promise<Result>;
  /** 削除を頼む（edit のときだけ）。成功なら呼んだ側が閉じる。 */
  onDelete?: (id: string) => Result;
  messageFor: (failure: Failure) => string;
  onClose: () => void;
};

type Field = 'name' | 'week' | 'weekday' | 'general';

const FIELD_OF: Partial<Record<ReasonCode, Field>> = {
  NAME_EMPTY: 'name',
  NAME_TOO_LONG: 'name',
  WEEK_NONE: 'week',
  WEEK_OUT_OF_RANGE: 'week',
  RULE_MIXED: 'week',
  WEEKDAY_NONE: 'weekday',
  WEEKDAY_FULL: 'weekday',
};
/** 画面の並びの順（保存で不正があったら、この順で最初の欄を指す）。 */
const FIELD_ORDER: readonly Field[] = ['name', 'general', 'week', 'weekday'];

type Errors = Partial<Record<Field, string>>;
type Confirm = 'discard' | 'delete' | null;

function errorsFrom(failure: Failure, messageFor: (failure: Failure) => string): Errors {
  const errors: Errors = {};
  for (const code of failure.codes ?? [failure.code]) {
    const field = FIELD_OF[code] ?? 'general';
    if (errors[field] !== undefined) continue;
    errors[field] = messageFor(fail(code, code === failure.code && failure.params ? { params: failure.params } : {}));
  }
  return errors;
}

export function TypeEditor(props: TypeEditorProps) {
  const { language, onSave, onDelete, messageFor, onClose } = props;
  const [initial] = useState<EditorDraft>(() =>
    props.mode === 'add' ? createAddDraft(props.weekday) : createEditDraft(props.type),
  );
  const [draft, setDraft] = useState<EditorDraft>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [confirm, setConfirm] = useState<Confirm>(null);
  const savingRef = useRef(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const firstWeekRef = useRef<HTMLButtonElement>(null);
  const firstWeekdayRef = useRef<HTMLButtonElement>(null);
  const saveRef = useRef<HTMLButtonElement>(null);
  /** 保存で不正があったとき、次に描いたあとで指す欄。 */
  const pendingFocus = useRef<Field | null>(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  useEffect(() => {
    const field = pendingFocus.current;
    if (field === null) return;
    pendingFocus.current = null;
    const target = { name: nameRef, week: firstWeekRef, weekday: firstWeekdayRef, general: saveRef }[field];
    target.current?.focus();
  });

  function showFailure(failure: Failure) {
    const next = errorsFrom(failure, messageFor);
    setErrors(next);
    pendingFocus.current = FIELD_ORDER.find((field) => next[field] !== undefined) ?? null;
  }

  async function save() {
    if (savingRef.current) return;
    savingRef.current = true;
    try {
      const result = await onSave(toGarbageTypeDraft(draft));
      if (!result.ok) showFailure(result);
    } catch {
      showFailure(fail('WRITE_FAILED'));
    } finally {
      savingRef.current = false;
    }
  }

  function requestClose() {
    if (isDraftDirty(initial, draft)) setConfirm('discard');
    else onClose();
  }

  function confirmDelete() {
    if (props.mode !== 'edit' || onDelete === undefined) return;
    setConfirm(null);
    const result = onDelete(props.type.id);
    if (!result.ok) showFailure(result);
  }

  const titleId = 'type-editor-title';
  const title =
    props.mode === 'add'
      ? messageText(language, 'editor.addTitle')
      : messageText(language, 'editor.title', { name: props.type.name });

  return (
    <>
      <ModalFrame
        role="dialog"
        labelledBy={titleId}
        onEscape={requestClose}
        className="editor"
        backdropClassName="modal-backdrop editor-backdrop"
        testId="type-editor"
        backdropTestId="type-editor-backdrop"
      >
        <div className="editor__topbar">
          <button type="button" className="editor__back" data-testid="type-editor-back" onClick={requestClose}>
            {messageText(language, 'editor.back')}
          </button>
          <h2 id={titleId} className="editor__title">
            {title}
          </h2>
          <button
            type="button"
            className="editor__close"
            aria-label={messageText(language, 'editor.close')}
            data-testid="type-editor-close"
            onClick={requestClose}
          >
            ×
          </button>
        </div>
        <div className="editor__body">
          <NameInput
            value={draft.name}
            onChange={(name) => setDraft((current) => ({ ...current, name }))}
            label={messageText(language, 'editor.nameLabel')}
            errorMessage={errors.name ?? null}
            inputRef={nameRef}
          />
          <IconPicker value={draft.icon} onChange={(icon) => setDraft((c) => ({ ...c, icon }))} language={language} />
          <ColorPicker
            value={draft.color}
            onChange={(color) => setDraft((c) => ({ ...c, color }))}
            language={language}
          />
          <ScheduleInput
            draft={draft}
            language={language}
            weekError={errors.week ?? null}
            weekdayError={errors.weekday ?? null}
            onFrequency={(frequency) => setDraft((c) => setFrequency(c, frequency))}
            onToggleWeek={(week) => setDraft((c) => toggleWeek(c, week))}
            onToggleWeekday={(weekday) => setDraft((c) => toggleWeekday(c, weekday))}
            firstWeekRef={firstWeekRef}
            firstWeekdayRef={firstWeekdayRef}
          />
          {errors.general !== undefined && (
            <p className="field-error editor__error" role="alert" data-testid="editor-error">
              <span aria-hidden="true">⚠ </span>
              {errors.general}
            </p>
          )}
        </div>
        <div className="editor__actions">
          {props.mode === 'edit' && onDelete !== undefined && (
            <button
              type="button"
              className="button button--danger-text editor__delete"
              data-testid="editor-delete"
              onClick={() => setConfirm('delete')}
            >
              {messageText(language, 'editor.delete')}
            </button>
          )}
          <button
            type="button"
            className="button editor__cancel"
            data-testid="type-editor-cancel"
            onClick={requestClose}
          >
            {messageText(language, 'editor.cancel')}
          </button>
          <button
            ref={saveRef}
            type="button"
            className="button button--primary"
            data-testid="type-editor-save"
            onClick={() => void save()}
          >
            {messageText(language, 'editor.save')}
          </button>
        </div>
      </ModalFrame>
      {confirm === 'discard' && (
        <ConfirmDialog
          message={messageText(language, 'confirm.discardMessage')}
          okLabel={messageText(language, 'confirm.discardOk')}
          cancelLabel={messageText(language, 'confirm.cancel')}
          onConfirm={() => {
            setConfirm(null);
            onClose();
          }}
          onCancel={() => setConfirm(null)}
        />
      )}
      {confirm === 'delete' && props.mode === 'edit' && (
        <ConfirmDialog
          message={messageText(language, 'confirm.deleteMessage', { name: props.type.name })}
          okLabel={messageText(language, 'confirm.deleteOk')}
          cancelLabel={messageText(language, 'confirm.cancel')}
          danger
          onConfirm={confirmDelete}
          onCancel={() => setConfirm(null)}
        />
      )}
    </>
  );
}
