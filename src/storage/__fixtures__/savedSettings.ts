// テスト用の保存データの例（C2、schemaVersion 1）。テストごとに新しく作る。
import { defaultTypesForTest } from '../../domain/model/__fixtures__/garbageTypes';

export const SECRET_NAME = 'SECRET-NAME-123';
export const SECRET_TITLE = 'SECRET-TITLE-456';

export function validSaved(): Record<string, unknown> {
  const garbageTypes = defaultTypesForTest();
  const first = garbageTypes[0];
  if (first !== undefined) first.name = SECRET_NAME;
  return {
    schemaVersion: 1,
    garbageTypes,
    language: null,
    printTitle: SECRET_TITLE,
    notices: [{ noticeId: 'sample-schedule', dismissed: false }],
  };
}

/** 新しい版が足した（この版の知らない）区分と項目つき。 */
export function savedWithUnknownFields(): Record<string, unknown> {
  const saved = validSaved();
  saved.futureSection = { enabled: true };
  const types = saved.garbageTypes as Record<string, unknown>[];
  const first = types[0];
  if (first !== undefined) first.memo = 'future-field';
  const notices = saved.notices as Record<string, unknown>[];
  const notice = notices[0];
  if (notice !== undefined) notice.shownAt = 3;
  return saved;
}

export function savedWithVersion(version: unknown): Record<string, unknown> {
  return { ...validSaved(), schemaVersion: version };
}

export function asJson(value: unknown): string {
  return JSON.stringify(value);
}
