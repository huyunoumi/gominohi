// ブラウザの保存領域（localStorage）へのつなぎ。保存領域に触るのはここと SettingsStorage だけ。
// プライベートモードや設定で使えないとき、localStorage に触るだけで例外が出ることがあるため受け止める。

/** SettingsStorage が使う、保存領域の小さな窓口。 */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** 使える localStorage を返す。使えなければ null。 */
export function getBrowserStore(): KeyValueStore | null {
  try {
    const store = window.localStorage;
    return store ?? null;
  } catch {
    // 使えないことは SettingsStorage.load が STORAGE_UNAVAILABLE として記録に出す。
    return null;
  }
}
