// 画面全体（C1 の CalendarScreen）。起動の流れ（functional-spec 流れ1・3）と、曜日の保存（流れ2）、印刷（流れ4）。
// U3：表示の言語と切り替え、お知らせのカード、壊れた内容の守り、最初の状態に戻す（U3 の functional-spec 流れ A〜F）。
import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { createGarbageCatalog, type GarbageCatalog } from '../domain/GarbageCatalog';
import { createPrintSheet, type PrintSheetModel } from '../domain/PrintSheetModel';
import { arrange } from '../domain/WeeklyArrangement';
import {
  fail,
  ok,
  type Failure,
  type GarbageType,
  type GarbageTypeDraft,
  type Result,
  type Weekday,
} from '../domain/model/types';
import { logProblem } from '../diagnostics/log';
import { detectLanguage } from '../i18n/detectLanguage';
import { createLocalization, type Localization } from '../i18n/Localization';
import { messageText, type Language } from '../i18n/messages';
import type { KeyValueStore } from '../storage/browserStore';
import { createSettingsStorage, type SectionName, type SettingsStorage } from '../storage/SettingsStorage';
import { readBrowserLanguages } from './browserLanguages';
import { LanguageSwitch } from './LanguageSwitch';
import type { NoticeKind } from './NoticeCard';
import { NoticeList, type NoticeVisibility } from './NoticeList';
import { PrintPanel, type SaveTitleOutcome } from './PrintPanel';
import { PrintSheet } from './PrintSheet';
import { ResetButton } from './ResetButton';
import { SavedToast, type ToastState } from './SavedToast';
import { TypeEditor } from './TypeEditor';
import { WeekdayCalendar, type AddState } from './WeekdayCalendar';

export interface NoticeState {
  noticeId: 'sample-schedule';
  dismissed: boolean;
}

const KNOWN_NOTICE_IDS = ['sample-schedule'] as const;

function defaultNotices(): NoticeState[] {
  return [{ noticeId: 'sample-schedule', dismissed: false }];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** CalendarScreen の区分（notices）の読み取り。知らない noticeId は読み飛ばす。 */
export function loadNoticesSection(value: unknown): { result: Result; notices: NoticeState[] } {
  if (value === undefined) return { result: ok(), notices: defaultNotices() };
  if (!Array.isArray(value)) return { result: fail('SHAPE_INVALID'), notices: defaultNotices() };
  const items: unknown[] = value;
  const shapeOk = items.every(
    (item) => isRecord(item) && typeof item.noticeId === 'string' && typeof item.dismissed === 'boolean',
  );
  if (!shapeOk) return { result: fail('SHAPE_INVALID'), notices: defaultNotices() };
  const known = (items as NoticeState[]).filter((item) =>
    (KNOWN_NOTICE_IDS as readonly string[]).includes(item.noticeId),
  );
  const notices = defaultNotices().map(
    (fallback) => known.find((item) => item.noticeId === fallback.noticeId) ?? fallback,
  );
  return { result: ok(), notices: notices.map((notice) => ({ ...notice })) };
}

/** 警告のカードの状態（entities.md の NoticeCards）。dismissed は画面の中だけで、書かない（BR3.3）。 */
export type WarningCardState = 'hidden' | 'shown' | 'dismissed';
type WarningKind = Exclude<NoticeKind, 'info'>;
type WarningCards = Record<WarningKind, WarningCardState>;

interface Services {
  storage: SettingsStorage;
  localization: Localization;
  catalog: GarbageCatalog;
  printSheet: PrintSheetModel;
  notices: NoticeState[];
  warnings: WarningCards;
}

function reportSectionFailures(storage: SettingsStorage, checks: [SectionName, Result][]): boolean {
  const failures = checks.filter((check): check is [SectionName, Failure] => !check[1].ok);
  for (const [section, failure] of failures) {
    if (failure.detail !== undefined) {
      logProblem({ event: 'section', section, code: failure.code, detail: failure.detail });
    }
    storage.reportUnreadable(section, failure.code);
  }
  return failures.length > 0;
}

/**
 * 起動（performance-design.md 1 の「起動の流れの新しい手順」1〜7、BR1.2・BR2.1・BR3.1）。
 * 読み込み → 言語を決める → その言語で種類の部品を作る → ほかの区分を持ち主へ →
 * 1つでも合わなければ種類・タイトル・案内を初期値（有効な言語は残す）→ register（書かない）。
 */
function startUp(store: KeyValueStore | null, browserLanguages: readonly string[]): Services {
  // 1. 読み込み
  const storage = createSettingsStorage({ store });
  const loaded = storage.load();
  // 2. 区分がないときの言語は、ブラウザの言語で決める（区分には入れない：ADR-006）
  const localization = createLocalization({ fallback: detectLanguage(browserLanguages) });
  // 3. ok なら言語の区分を先に読む。ok 以外は言語の区分なしとする
  const sections = loaded.status === 'ok' ? (loaded.sections ?? {}) : undefined;
  const languageResult = sections === undefined ? ok() : localization.loadSection(sections.language);
  // 4. 決まった表示の言語で種類の部品を作る（初期値の名前が表示の言語になる：BR1.4）
  const catalog = createGarbageCatalog({
    namesFor: (language) => localization.defaultTypeNames(language),
    language: () => localization.current(),
  });
  const printSheet = createPrintSheet(() => window.print());
  let notices = defaultNotices();

  if (sections !== undefined) {
    // 5. 種類・タイトル・案内の区分を読む
    const noticeSection = loadNoticesSection(sections.notices);
    // 6. 失敗の一覧（言語を含む）。1つでもあれば種類・タイトル・案内を初期値にする。
    //    有効な言語の区分は残す（BR1.2 の例外）。言語が不正なら 3. ですでに区分は null。
    const anyFailed = reportSectionFailures(storage, [
      ['garbageTypes', catalog.loadSection(sections.garbageTypes)],
      ['language', languageResult],
      ['printTitle', printSheet.loadSection(sections.printTitle)],
      ['notices', noticeSection.result],
    ]);
    if (anyFailed) {
      catalog.resetToDefaults(localization.current());
      printSheet.loadSection(undefined);
    } else {
      notices = noticeSection.notices;
    }
  }

  // 7. 各区分を register する（書き込みはしない。保護中の守り：BR2.1）
  storage.register('garbageTypes', catalog.list());
  storage.register('language', localization.sectionValue());
  storage.register('printTitle', printSheet.title());
  storage.register('notices', notices);

  const status = storage.status();
  const warnings: WarningCards = {
    'warning-storage': loaded.status === 'unavailable' ? 'shown' : 'hidden',
    'warning-load': status.unreadable ? 'shown' : 'hidden',
    'warning-newer': status.readOnly ? 'shown' : 'hidden',
  };
  return { storage, localization, catalog, printSheet, notices, warnings };
}

/** 保存の結果で警告のカードを決め直す（BR2.2・BR3.4）。閉じていても同じ失敗なら出し直す。 */
function warningsAfterSave(current: WarningCards, result: Result): WarningCards {
  if (result.ok) {
    // 書けたら、保存できない警告と読み込めなかった警告（守りが解けた）を消す
    return { ...current, 'warning-storage': 'hidden', 'warning-load': 'hidden' };
  }
  if (result.code === 'NEWER_VERSION_READ_ONLY') return { ...current, 'warning-newer': 'shown' };
  if (result.code === 'STORAGE_UNAVAILABLE' || result.code === 'WRITE_FAILED') {
    return { ...current, 'warning-storage': 'shown' };
  }
  return current;
}

function withSampleDismissed(notices: NoticeState[]): NoticeState[] {
  return notices.map((notice) => (notice.noticeId === 'sample-schedule' ? { ...notice, dismissed: true } : notice));
}

type EditTarget = { mode: 'edit'; typeId: string; weekday: Weekday } | { mode: 'add'; weekday: Weekday };

/** 編集画面を閉じたあとに指す場所：押したゴミか、その曜日の［＋］。 */
type FocusTarget = { kind: 'badge'; typeId: string; weekday: Weekday } | { kind: 'add'; weekday: Weekday };

function findFocusTarget(container: HTMLElement | null, target: FocusTarget): HTMLElement | null {
  if (container === null) return null;
  const add = container.querySelector<HTMLElement>(`[data-testid="add-${target.weekday}"]`);
  if (target.kind === 'add') return add;
  const badges = [...container.querySelectorAll<HTMLElement>('[data-type-id]')].filter(
    (badge) => badge.dataset.typeId === target.typeId,
  );
  const sameDay = badges.find((badge) => badge.closest(`[data-testid="calendar-column-${target.weekday}"]`));
  return sameDay ?? badges[0] ?? add;
}

interface CalendarScreenProps {
  store: KeyValueStore | null;
  /** 印刷の下の行に出す本番のアドレス（公開の設定値。空なら出さない）。 */
  siteUrl: string;
  /** ブラウザの好みの言語の並び。テストで差し替えるための引数（既定は navigator から読む）。 */
  browserLanguages?: readonly string[];
}

export function CalendarScreen({ store, siteUrl, browserLanguages }: CalendarScreenProps) {
  const [services] = useState(() => startUp(store, browserLanguages ?? readBrowserLanguages()));
  const { storage, localization, catalog, printSheet } = services;
  /** 表示の言語の写し。持ち主は localization で、切り替えたら描き直すための写し（NFR3.11）。 */
  const [language, setLanguage] = useState<Language>(() => localization.current());
  const [types, setTypes] = useState<GarbageType[]>(() => catalog.list());
  const [notices, setNotices] = useState<NoticeState[]>(() => services.notices);
  const [warnings, setWarnings] = useState<WarningCards>(() => services.warnings);
  const [editing, setEditing] = useState<EditTarget | null>(null);
  const [toast, setToast] = useState<ToastState>(null);
  /** 表示用のタイトルの写し。持ち主は printSheet で、ここは描くための写し（BR1.6）。 */
  const [printView, setPrintView] = useState(() => ({ title: printSheet.title(), revision: printSheet.revision() }));
  const toastId = useRef(0);
  const calendarRef = useRef<HTMLDivElement>(null);
  /** 編集画面を閉じたあとにフォーカスを戻す場所。 */
  const focusBackRef = useRef<FocusTarget | null>(null);

  // ページの言語とタブの名前を表示の言語に合わせる（BR1.3）。外の世界（document）に合わせるだけで、状態は変えない。
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = messageText(language, 'app.title');
  }, [language]);

  useEffect(() => {
    if (editing !== null || focusBackRef.current === null) return;
    const target = findFocusTarget(calendarRef.current, focusBackRef.current);
    if (target !== null && !target.hasAttribute('disabled')) target.focus();
    focusBackRef.current = null;
  }, [editing]);

  function closeEditor(target?: FocusTarget) {
    if (editing === null) return;
    focusBackRef.current =
      target ??
      (editing.mode === 'edit'
        ? { kind: 'badge', typeId: editing.typeId, weekday: editing.weekday }
        : { kind: 'add', weekday: editing.weekday });
    setEditing(null);
  }

  const dismissToast = useCallback(() => setToast(null), []);

  /**
   * 保存の結果を画面に返す。失敗は警告のカードで知らせ、短い失敗の知らせ（save-failed）は出さない（U3 の BR3.4）。
   * 成功したら、savedToast のときだけ「保存しました」を出す。
   */
  function afterSave(result: Result, savedToast: boolean): void {
    setWarnings((current) => warningsAfterSave(current, result));
    if (result.ok && savedToast) {
      toastId.current += 1;
      setToast({ kind: 'saved', id: toastId.current });
    }
  }

  function readPrintView() {
    return { title: printSheet.title(), revision: printSheet.revision() };
  }

  /** タイトルの保存（BR1.3）。同期。保存領域への書き込みが失敗しても、見出しは新しい値にする（NFR7.9）。 */
  function saveTitle(text: string): SaveTitleOutcome {
    const set = printSheet.setTitle(text);
    if (!set.ok) return { result: set, revision: printSheet.revision() };
    const saved = storage.save('printTitle', printSheet.title());
    setPrintView(readPrintView());
    afterSave(saved, false);
    return { result: saved, revision: printSheet.revision() };
  }

  /** 言語の切り替え（BR1.3）。表示をすぐ変えて、選んだ言語を区分に書く。区分も同じなら何もしない。 */
  function changeLanguage(next: Language): void {
    if (next === localization.current() && localization.sectionValue() === next) return;
    if (!localization.setLanguage(next).ok) return;
    setLanguage(localization.current());
    afterSave(storage.save('language', localization.sectionValue()), true);
  }

  /** 案内の ×（BR3.2）：消して、閉じたことを書く。「保存しました」は出さない。 */
  function dismissSample(): void {
    const next = withSampleDismissed(notices);
    setNotices(next);
    afterSave(storage.save('notices', next), false);
  }

  /** カードの ×。警告は画面の中で消すだけで書かない（BR3.3）。 */
  function dismissNotice(kind: NoticeKind): void {
    if (kind === 'info') {
      dismissSample();
      return;
    }
    setWarnings((current) => ({ ...current, [kind]: 'dismissed' }));
  }

  /** 最初の状態に戻す（BR4.2、reset_flow）。言語は戻さず、全区分を1回で書く。 */
  function resetToDefaults(): void {
    catalog.resetToDefaults(localization.current());
    printSheet.clearTitle();
    const nextNotices = defaultNotices();
    storage.register('garbageTypes', catalog.list());
    storage.register('printTitle', printSheet.title());
    storage.register('notices', nextNotices);
    storage.register('language', localization.sectionValue());
    const saved = storage.saveAll();
    setTypes(catalog.list());
    setPrintView(readPrintView());
    setNotices(nextNotices);
    afterSave(saved, true);
  }

  /** 印刷（BR2.5）。押した操作の中で、見出しを同期に描き直してから印刷画面を開く。 */
  function printNow(): void {
    flushSync(() => setPrintView(readPrintView()));
    printSheet.print();
  }

  /**
   * 種類の保存。追加・変更（dismissSampleNotice）では案内も消し、種類と案内の区分を1回で書く（BR3.2）。
   * 削除では案内を消さない。
   */
  function persist(dismissSampleNotice: boolean): void {
    const list = catalog.list();
    setTypes(list);
    if (dismissSampleNotice) {
      const next = withSampleDismissed(notices);
      setNotices(next);
      storage.register('notices', next);
    }
    afterSave(storage.save('garbageTypes', list), true);
  }

  function saveDraft(draft: GarbageTypeDraft): Result {
    if (editing === null) return fail('TYPE_NOT_FOUND');
    if (editing.mode === 'add') {
      const added = catalog.add(draft);
      if (!added.ok) return added;
      persist(true);
      closeEditor({ kind: 'badge', typeId: added.value, weekday: editing.weekday });
      return ok();
    }
    const updated = catalog.update(editing.typeId, draft);
    if (!updated.ok) return updated;
    persist(true);
    closeEditor();
    return ok();
  }

  function deleteType(id: string): Result {
    if (editing === null) return fail('TYPE_NOT_FOUND');
    const removed = catalog.remove(id);
    if (!removed.ok) return removed;
    persist(false);
    closeEditor({ kind: 'add', weekday: editing.weekday });
    return ok();
  }

  function openAdd(weekday: Weekday) {
    if (catalog.canAddTo(weekday).ok) setEditing({ mode: 'add', weekday });
  }

  function addState(weekday: Weekday): AddState {
    const checked = catalog.canAddTo(weekday);
    if (checked.ok) return 'ok';
    return checked.code === 'TYPE_LIMIT' ? 'limit' : 'full';
  }

  const columns = arrange(types, language);
  const editingType = editing?.mode === 'edit' ? types.find((type) => type.id === editing.typeId) : undefined;
  const messageFor = (failure: Failure) => localization.messageFor(failure.code, failure.params);
  const atLimit = types.length >= catalog.limits().maxTypes;
  const noticeVisibility: NoticeVisibility = {
    'warning-storage': warnings['warning-storage'] === 'shown',
    'warning-load': warnings['warning-load'] === 'shown',
    'warning-newer': warnings['warning-newer'] === 'shown',
    info: notices.some((notice) => notice.noticeId === 'sample-schedule' && !notice.dismissed),
  };

  return (
    <div className="app">
      <div className="screen-only">
        <header className="app__header">
          <h1>{messageText(language, 'app.title')}</h1>
          <LanguageSwitch language={language} onChange={changeLanguage} />
        </header>
        <NoticeList visible={noticeVisibility} language={language} onDismiss={dismissNotice} />
        <main className="app__main" ref={calendarRef}>
          {types.length === 0 && (
            <p className="notice" data-testid="empty-notice">
              {localization.text('calendar.empty')}
            </p>
          )}
          {atLimit && (
            <p className="notice" data-testid="limit-notice">
              {localization.text('calendar.limitNotice')}
            </p>
          )}
          <WeekdayCalendar
            columns={columns}
            language={language}
            types={types}
            onEdit={(typeId, weekday) => setEditing({ mode: 'edit', typeId, weekday })}
            onAdd={openAdd}
            addState={addState}
          />
          <PrintPanel
            language={language}
            title={printView.title}
            titleRevision={printView.revision}
            onSaveTitle={saveTitle}
            onPrint={printNow}
          />
          <ResetButton language={language} onReset={resetToDefaults} />
        </main>
        {editing?.mode === 'add' && (
          <TypeEditor
            key={`add-${editing.weekday}`}
            mode="add"
            weekday={editing.weekday}
            language={language}
            onSave={saveDraft}
            messageFor={messageFor}
            onClose={() => closeEditor()}
          />
        )}
        {editingType !== undefined && (
          <TypeEditor
            key={editingType.id}
            mode="edit"
            type={editingType}
            language={language}
            onSave={saveDraft}
            onDelete={deleteType}
            messageFor={messageFor}
            onClose={() => closeEditor()}
          />
        )}
        <SavedToast toast={toast} language={language} onDismiss={dismissToast} />
      </div>
      <div className="print-only">
        <PrintSheet columns={columns} title={printView.title} siteUrl={siteUrl} language={language} />
      </div>
    </div>
  );
}
