// @vitest-environment node
// ESLint の決まり（NFR3.5）が効いていることを、違反の例を検査して確かめる。
// 既存の禁止（通信・dangerouslySetInnerHTML）が消えていないことも同じ設定で確かめる。
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const eslint = new ESLint();

async function messagesFor(code: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath: 'src/lint/__example__.tsx' });
  return (result?.messages ?? []).map((message) => message.message);
}

const ICON_RULE = /@tabler\/icons-react は使う絵を名前で取り込んでください/;

describe('アイコンの取り込みの決まり（eslint.config.js）', () => {
  it('import * as は違反', async () => {
    const messages = await messagesFor("import * as Icons from '@tabler/icons-react';\nexport const a = Icons;\n");
    expect(messages.some((m) => ICON_RULE.test(m))).toBe(true);
  });

  it("文字列で書いた import('@tabler/icons-react') は違反", async () => {
    const messages = await messagesFor("export const load = () => import('@tabler/icons-react');\n");
    expect(messages.some((m) => ICON_RULE.test(m))).toBe(true);
  });

  it("export * from '@tabler/icons-react' は違反", async () => {
    const messages = await messagesFor("export * from '@tabler/icons-react';\n");
    expect(messages.some((m) => ICON_RULE.test(m))).toBe(true);
  });

  it('名前での取り込みは通る', async () => {
    const messages = await messagesFor(
      "import { IconTrash } from '@tabler/icons-react';\nexport const a = IconTrash;\n",
    );
    expect(messages).toEqual([]);
  });

  it('U1 の禁止（dangerouslySetInnerHTML・fetch）も同じ設定で効いたまま', async () => {
    const messages = await messagesFor(
      "export const A = () => <div dangerouslySetInnerHTML={{ __html: '' }} />;\nexport const f = () => fetch('/');\n",
    );
    expect(messages.some((m) => m.includes('NFR6.1'))).toBe(true);
    expect(messages.some((m) => m.includes('NFR5.1'))).toBe(true);
  });
});
